
-- 1. affiliate_settings (global config, 1 row)
CREATE TABLE public.affiliate_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  commission_percent numeric NOT NULL DEFAULT 10,
  cookie_days integer NOT NULL DEFAULT 30,
  min_payout numeric NOT NULL DEFAULT 50000,
  is_active boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.affiliate_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can do everything on affiliate_settings"
  ON public.affiliate_settings FOR ALL
  USING (is_admin(auth.uid()));

CREATE POLICY "Authenticated users can view affiliate_settings"
  ON public.affiliate_settings FOR SELECT
  USING (auth.uid() IS NOT NULL);

-- Seed default row
INSERT INTO public.affiliate_settings (commission_percent, cookie_days, min_payout, is_active)
VALUES (10, 30, 50000, true);

-- 2. affiliate_profiles (1 per member)
CREATE TABLE public.affiliate_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE,
  referral_code text NOT NULL UNIQUE,
  custom_alias text UNIQUE,
  total_clicks integer NOT NULL DEFAULT 0,
  total_conversions integer NOT NULL DEFAULT 0,
  total_earned numeric NOT NULL DEFAULT 0,
  total_paid numeric NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.affiliate_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can do everything on affiliate_profiles"
  ON public.affiliate_profiles FOR ALL
  USING (is_admin(auth.uid()));

CREATE POLICY "Users can view own affiliate_profile"
  ON public.affiliate_profiles FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update own affiliate_profile"
  ON public.affiliate_profiles FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own affiliate_profile"
  ON public.affiliate_profiles FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- 3. product_commissions (override per product)
CREATE TABLE public.product_commissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  commission_percent numeric NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(product_id)
);
ALTER TABLE public.product_commissions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can do everything on product_commissions"
  ON public.product_commissions FOR ALL
  USING (is_admin(auth.uid()));

CREATE POLICY "Authenticated users can view product_commissions"
  ON public.product_commissions FOR SELECT
  USING (auth.uid() IS NOT NULL);

-- 4. affiliate_clicks
CREATE TABLE public.affiliate_clicks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  affiliate_id uuid NOT NULL REFERENCES public.affiliate_profiles(id) ON DELETE CASCADE,
  product_id uuid REFERENCES public.products(id) ON DELETE SET NULL,
  clicked_at timestamptz NOT NULL DEFAULT now(),
  ip_address text,
  user_agent text
);
ALTER TABLE public.affiliate_clicks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can do everything on affiliate_clicks"
  ON public.affiliate_clicks FOR ALL
  USING (is_admin(auth.uid()));

CREATE POLICY "Affiliates can view own clicks"
  ON public.affiliate_clicks FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.affiliate_profiles ap
    WHERE ap.id = affiliate_clicks.affiliate_id AND ap.user_id = auth.uid()
  ));

CREATE POLICY "Anyone can insert affiliate_clicks"
  ON public.affiliate_clicks FOR INSERT
  WITH CHECK (true);

-- 5. affiliate_conversions
CREATE TABLE public.affiliate_conversions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  affiliate_id uuid NOT NULL REFERENCES public.affiliate_profiles(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  buyer_name text,
  buyer_contact text,
  sale_amount numeric NOT NULL,
  commission_percent numeric NOT NULL,
  commission_amount numeric NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  approved_at timestamptz
);
ALTER TABLE public.affiliate_conversions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can do everything on affiliate_conversions"
  ON public.affiliate_conversions FOR ALL
  USING (is_admin(auth.uid()));

CREATE POLICY "Affiliates can view own conversions"
  ON public.affiliate_conversions FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.affiliate_profiles ap
    WHERE ap.id = affiliate_conversions.affiliate_id AND ap.user_id = auth.uid()
  ));

-- 6. affiliate_payouts
CREATE TABLE public.affiliate_payouts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  affiliate_id uuid NOT NULL REFERENCES public.affiliate_profiles(id) ON DELETE CASCADE,
  amount numeric NOT NULL,
  method text,
  reference text,
  notes text,
  paid_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.affiliate_payouts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can do everything on affiliate_payouts"
  ON public.affiliate_payouts FOR ALL
  USING (is_admin(auth.uid()));

CREATE POLICY "Affiliates can view own payouts"
  ON public.affiliate_payouts FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.affiliate_profiles ap
    WHERE ap.id = affiliate_payouts.affiliate_id AND ap.user_id = auth.uid()
  ));

-- 7. Function: generate random referral code
CREATE OR REPLACE FUNCTION public.generate_referral_code()
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  code text;
  exists_already boolean;
BEGIN
  LOOP
    code := upper(substr(md5(random()::text || clock_timestamp()::text), 1, 8));
    SELECT EXISTS(SELECT 1 FROM public.affiliate_profiles WHERE referral_code = code) INTO exists_already;
    IF NOT exists_already THEN
      RETURN code;
    END IF;
  END LOOP;
END;
$$;

-- 8. Trigger: auto-create affiliate_profile when member_profiles is inserted
CREATE OR REPLACE FUNCTION public.handle_new_affiliate()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.affiliate_profiles (user_id, referral_code)
  VALUES (NEW.user_id, generate_referral_code())
  ON CONFLICT (user_id) DO NOTHING;
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_member_profile_created_create_affiliate
  AFTER INSERT ON public.member_profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_affiliate();

-- 9. Function to recalculate affiliate counters
CREATE OR REPLACE FUNCTION public.recalc_affiliate_counters(_affiliate_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.affiliate_profiles SET
    total_clicks = (SELECT count(*) FROM public.affiliate_clicks WHERE affiliate_id = _affiliate_id),
    total_conversions = (SELECT count(*) FROM public.affiliate_conversions WHERE affiliate_id = _affiliate_id AND status IN ('approved', 'paid')),
    total_earned = COALESCE((SELECT sum(commission_amount) FROM public.affiliate_conversions WHERE affiliate_id = _affiliate_id AND status IN ('approved', 'paid')), 0),
    total_paid = COALESCE((SELECT sum(amount) FROM public.affiliate_payouts WHERE affiliate_id = _affiliate_id), 0)
  WHERE id = _affiliate_id;
END;
$$;

-- 10. Trigger to update click counter
CREATE OR REPLACE FUNCTION public.on_affiliate_click_insert()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.affiliate_profiles
  SET total_clicks = total_clicks + 1
  WHERE id = NEW.affiliate_id;
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_affiliate_click_inserted
  AFTER INSERT ON public.affiliate_clicks
  FOR EACH ROW
  EXECUTE FUNCTION public.on_affiliate_click_insert();

-- 11. Trigger to update conversion counters
CREATE OR REPLACE FUNCTION public.on_affiliate_conversion_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public.recalc_affiliate_counters(COALESCE(NEW.affiliate_id, OLD.affiliate_id));
  RETURN COALESCE(NEW, OLD);
END;
$$;

CREATE TRIGGER on_affiliate_conversion_changed
  AFTER INSERT OR UPDATE ON public.affiliate_conversions
  FOR EACH ROW
  EXECUTE FUNCTION public.on_affiliate_conversion_change();

-- 12. Trigger to update payout counters
CREATE OR REPLACE FUNCTION public.on_affiliate_payout_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public.recalc_affiliate_counters(COALESCE(NEW.affiliate_id, OLD.affiliate_id));
  RETURN COALESCE(NEW, OLD);
END;
$$;

CREATE TRIGGER on_affiliate_payout_changed
  AFTER INSERT OR UPDATE ON public.affiliate_payouts
  FOR EACH ROW
  EXECUTE FUNCTION public.on_affiliate_payout_change();


-- Added automatic grants as per Supabase October 30 Data API changes
GRANT SELECT ON public.affiliate_settings TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.affiliate_settings TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.affiliate_settings TO service_role;

GRANT SELECT ON public.affiliate_profiles TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.affiliate_profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.affiliate_profiles TO service_role;

GRANT SELECT ON public.product_commissions TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.product_commissions TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.product_commissions TO service_role;

GRANT SELECT ON public.affiliate_clicks TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.affiliate_clicks TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.affiliate_clicks TO service_role;

GRANT SELECT ON public.affiliate_conversions TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.affiliate_conversions TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.affiliate_conversions TO service_role;

GRANT SELECT ON public.affiliate_payouts TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.affiliate_payouts TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.affiliate_payouts TO service_role;

