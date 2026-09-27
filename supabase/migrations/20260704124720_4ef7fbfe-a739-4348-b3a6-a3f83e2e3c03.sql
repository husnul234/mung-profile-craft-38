
-- Table for admin-configurable tier limits for HTML pages
CREATE TABLE public.html_page_tier_limits (
  tier member_tier PRIMARY KEY,
  max_pages integer,  -- NULL = unlimited
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.html_page_tier_limits TO authenticated, anon;
GRANT ALL ON public.html_page_tier_limits TO service_role;

ALTER TABLE public.html_page_tier_limits ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read tier limits"
  ON public.html_page_tier_limits FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage tier limits"
  ON public.html_page_tier_limits FOR ALL
  TO authenticated
  USING (public.is_admin(auth.uid()))
  WITH CHECK (public.is_admin(auth.uid()));

-- Seed defaults
INSERT INTO public.html_page_tier_limits (tier, max_pages) VALUES
  ('free', 1),
  ('premium', 5),
  ('vip', NULL)
ON CONFLICT (tier) DO NOTHING;

-- Update trigger to use dynamic limits
CREATE OR REPLACE FUNCTION public.enforce_html_page_limit()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  user_tier member_tier;
  current_count integer;
  max_allowed integer;
BEGIN
  SELECT tier INTO user_tier FROM public.member_profiles
    WHERE user_id = NEW.user_id AND is_approved = true LIMIT 1;

  IF user_tier IS NULL THEN
    RAISE EXCEPTION 'Member profile not found or not approved';
  END IF;

  SELECT max_pages INTO max_allowed FROM public.html_page_tier_limits WHERE tier = user_tier;

  -- NULL = unlimited
  IF max_allowed IS NULL THEN
    RETURN NEW;
  END IF;

  SELECT COUNT(*) INTO current_count FROM public.member_html_pages WHERE user_id = NEW.user_id;

  IF current_count >= max_allowed THEN
    RAISE EXCEPTION 'Page limit reached for your tier (%). Upgrade to create more pages.', user_tier;
  END IF;

  RETURN NEW;
END;
$function$;


-- Added automatic grants as per Supabase October 30 Data API changes
GRANT SELECT ON public.html_page_tier_limits TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.html_page_tier_limits TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.html_page_tier_limits TO service_role;

