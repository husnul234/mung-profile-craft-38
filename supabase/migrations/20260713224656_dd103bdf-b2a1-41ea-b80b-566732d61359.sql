
-- 1) Kolom langganan di member_profiles
ALTER TABLE public.member_profiles
  ADD COLUMN IF NOT EXISTS subscription_started_at timestamptz,
  ADD COLUMN IF NOT EXISTS subscription_expires_at timestamptz,
  ADD COLUMN IF NOT EXISTS subscription_status text NOT NULL DEFAULT 'active',
  ADD COLUMN IF NOT EXISTS auto_downgraded_at timestamptz,
  ADD COLUMN IF NOT EXISTS previous_tier member_tier;

-- 2) subscription_plans
CREATE TABLE IF NOT EXISTS public.subscription_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tier member_tier NOT NULL CHECK (tier IN ('premium','vip')),
  duration_months integer NOT NULL CHECK (duration_months > 0),
  price numeric(12,2) NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  display_order integer NOT NULL DEFAULT 0,
  label text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tier, duration_months)
);

GRANT SELECT ON public.subscription_plans TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.subscription_plans TO authenticated;
GRANT ALL ON public.subscription_plans TO service_role;

ALTER TABLE public.subscription_plans ENABLE ROW LEVEL SECURITY;

CREATE POLICY "plans public read active"
  ON public.subscription_plans FOR SELECT
  USING (is_active = true OR public.is_admin(auth.uid()));

CREATE POLICY "plans admin manage"
  ON public.subscription_plans FOR ALL
  USING (public.is_admin(auth.uid()))
  WITH CHECK (public.is_admin(auth.uid()));

CREATE TRIGGER trg_subscription_plans_updated
  BEFORE UPDATE ON public.subscription_plans
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 3) subscription_transactions
CREATE TABLE IF NOT EXISTS public.subscription_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id uuid NOT NULL REFERENCES public.member_profiles(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  tier member_tier NOT NULL CHECK (tier IN ('premium','vip')),
  duration_months integer NOT NULL CHECK (duration_months > 0),
  amount numeric(12,2) NOT NULL DEFAULT 0,
  currency text NOT NULL DEFAULT 'IDR',
  payment_method text NOT NULL DEFAULT 'manual_transfer',
  payment_reference text,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','paid','rejected','refunded')),
  starts_at timestamptz,
  expires_at timestamptz,
  notes text,
  created_by uuid,
  paid_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.subscription_transactions TO authenticated;
GRANT ALL ON public.subscription_transactions TO service_role;

ALTER TABLE public.subscription_transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "tx member read own"
  ON public.subscription_transactions FOR SELECT
  USING (auth.uid() = user_id OR public.is_admin(auth.uid()));

CREATE POLICY "tx admin manage"
  ON public.subscription_transactions FOR ALL
  USING (public.is_admin(auth.uid()))
  WITH CHECK (public.is_admin(auth.uid()));

CREATE TRIGGER trg_subscription_tx_updated
  BEFORE UPDATE ON public.subscription_transactions
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 4) Trigger: saat status jadi 'paid', extend membership member
CREATE OR REPLACE FUNCTION public.apply_paid_subscription()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  base_start timestamptz;
  new_expires timestamptz;
  current_expires timestamptz;
  current_tier member_tier;
BEGIN
  IF NEW.status <> 'paid' THEN
    RETURN NEW;
  END IF;
  IF TG_OP = 'UPDATE' AND OLD.status = 'paid' THEN
    RETURN NEW;
  END IF;

  SELECT tier, subscription_expires_at
    INTO current_tier, current_expires
    FROM public.member_profiles WHERE id = NEW.member_id;

  -- Kalau tier sama dan masih aktif, extend dari expires lama; kalau tidak, mulai dari now/starts_at
  IF current_tier = NEW.tier AND current_expires IS NOT NULL AND current_expires > now() THEN
    base_start := current_expires;
  ELSE
    base_start := COALESCE(NEW.starts_at, now());
  END IF;

  new_expires := base_start + (NEW.duration_months || ' months')::interval;

  UPDATE public.member_profiles
    SET tier = NEW.tier,
        subscription_started_at = COALESCE(subscription_started_at, base_start),
        subscription_expires_at = new_expires,
        subscription_status = 'active',
        is_approved = true
    WHERE id = NEW.member_id;

  NEW.starts_at := base_start;
  NEW.expires_at := new_expires;
  NEW.paid_at := COALESCE(NEW.paid_at, now());
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_apply_paid_subscription
  BEFORE INSERT OR UPDATE ON public.subscription_transactions
  FOR EACH ROW EXECUTE FUNCTION public.apply_paid_subscription();

-- 5) Function: expire subscriptions
CREATE OR REPLACE FUNCTION public.expire_subscriptions()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  affected integer;
BEGIN
  WITH updated AS (
    UPDATE public.member_profiles
      SET previous_tier = tier,
          tier = 'free',
          subscription_status = 'expired',
          auto_downgraded_at = now()
      WHERE tier IN ('premium','vip')
        AND subscription_expires_at IS NOT NULL
        AND subscription_expires_at < now()
        AND subscription_status = 'active'
      RETURNING 1
  )
  SELECT count(*) INTO affected FROM updated;
  RETURN affected;
END;
$$;

-- 6) Cron per jam
CREATE EXTENSION IF NOT EXISTS pg_cron;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'expire-subscriptions-hourly') THEN
    PERFORM cron.schedule('expire-subscriptions-hourly', '0 * * * *', $cron$SELECT public.expire_subscriptions();$cron$);
  END IF;
END $$;

-- 7) Seed default plans
INSERT INTO public.subscription_plans (tier, duration_months, price, display_order, label) VALUES
  ('premium', 1, 0, 1, '1 Bulan'),
  ('premium', 3, 0, 2, '3 Bulan'),
  ('premium', 6, 0, 3, '6 Bulan'),
  ('premium', 12, 0, 4, '1 Tahun'),
  ('vip', 1, 0, 1, '1 Bulan'),
  ('vip', 3, 0, 2, '3 Bulan'),
  ('vip', 6, 0, 3, '6 Bulan'),
  ('vip', 12, 0, 4, '1 Tahun')
ON CONFLICT (tier, duration_months) DO NOTHING;


-- Added automatic grants as per Supabase October 30 Data API changes
GRANT SELECT ON public.subscription_transactions TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.subscription_transactions TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.subscription_transactions TO service_role;

