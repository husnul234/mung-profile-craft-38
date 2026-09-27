-- 1. access_mode
ALTER TABLE public.member_profiles
  ADD COLUMN IF NOT EXISTS access_mode text NOT NULL DEFAULT 'subscription';

ALTER TABLE public.member_profiles
  DROP CONSTRAINT IF EXISTS member_profiles_access_mode_check;
ALTER TABLE public.member_profiles
  ADD CONSTRAINT member_profiles_access_mode_check
  CHECK (access_mode IN ('subscription','permanent'));

ALTER TABLE public.member_profiles
  DROP CONSTRAINT IF EXISTS member_profiles_permanent_requires_active_paid;
ALTER TABLE public.member_profiles
  ADD CONSTRAINT member_profiles_permanent_requires_active_paid
  CHECK (
    access_mode <> 'permanent'
    OR (tier IN ('premium','vip') AND subscription_status = 'active')
  ) NOT VALID;

-- 2. legacy grace audit
CREATE TABLE IF NOT EXISTS public.subscription_legacy_grants (
  member_id uuid PRIMARY KEY REFERENCES public.member_profiles(id) ON DELETE CASCADE,
  tier public.member_tier NOT NULL,
  granted_expires_at timestamptz NOT NULL,
  note text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.subscription_legacy_grants TO service_role;
ALTER TABLE public.subscription_legacy_grants ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admins manage legacy grants" ON public.subscription_legacy_grants;
CREATE POLICY "Admins manage legacy grants" ON public.subscription_legacy_grants
  FOR SELECT TO authenticated USING (public.is_admin(auth.uid()));

INSERT INTO public.subscription_legacy_grants (member_id, tier, granted_expires_at, note)
SELECT id, tier, '2026-11-08 23:59:59+07'::timestamptz,
       'Legacy paid account without expiry; single fixed grace deadline'
FROM public.member_profiles
WHERE tier IN ('premium','vip') AND subscription_expires_at IS NULL
ON CONFLICT (member_id) DO NOTHING;

UPDATE public.member_profiles p
SET subscription_expires_at = g.granted_expires_at,
    subscription_status = 'active',
    access_mode = 'subscription'
FROM public.subscription_legacy_grants g
WHERE g.member_id = p.id AND p.subscription_expires_at IS NULL;

-- 3. effective tier helper (server-side, instant expiry)
CREATE OR REPLACE FUNCTION public.effective_member_tier(_user_id uuid)
RETURNS public.member_tier
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
  SELECT CASE
    WHEN p.tier = 'free' THEN 'free'::public.member_tier
    WHEN p.subscription_status = 'revoked' THEN 'free'::public.member_tier
    WHEN p.access_mode = 'permanent' AND p.subscription_status = 'active' THEN p.tier
    WHEN p.subscription_status IN ('active','cancelled')
         AND p.subscription_expires_at IS NOT NULL
         AND p.subscription_expires_at > now() THEN p.tier
    ELSE 'free'::public.member_tier
  END
  FROM public.member_profiles p
  WHERE p.user_id = _user_id
  LIMIT 1
$$;

CREATE OR REPLACE FUNCTION public.evaluate_resource_access(p_required_tier public.prompt_access_tier)
RETURNS TABLE(granted boolean, reason text, effective_level text)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_level public.member_tier;
BEGIN
  IF p_required_tier = 'public' THEN
    RETURN QUERY SELECT true, 'granted', 'public';
    RETURN;
  END IF;

  IF v_uid IS NULL THEN
    RETURN QUERY SELECT false, 'need_login', 'public';
    RETURN;
  END IF;

  IF public.is_admin(v_uid) THEN
    RETURN QUERY SELECT true, 'granted', 'vip';
    RETURN;
  END IF;

  v_level := public.effective_member_tier(v_uid);
  IF v_level IS NULL THEN
    RETURN QUERY SELECT false, 'profile_missing', 'public';
    RETURN;
  END IF;

  IF public.tier_gte(v_level, p_required_tier::text::public.member_tier) THEN
    RETURN QUERY SELECT true, 'granted', v_level::text;
  ELSE
    RETURN QUERY SELECT false, 'need_upgrade', v_level::text;
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.effective_member_tier(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.effective_member_tier(uuid) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.evaluate_resource_access(public.prompt_access_tier) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.evaluate_resource_access(public.prompt_access_tier) TO anon, authenticated, service_role;

-- 4. self-service profile RPC
CREATE OR REPLACE FUNCTION public.update_my_profile(p_full_name text, p_whatsapp text)
RETURNS TABLE(full_name text, whatsapp text)
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_name text;
  v_wa text;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'UNAUTHENTICATED';
  END IF;

  v_name := btrim(coalesce(p_full_name, ''));
  IF v_name = '' THEN
    RAISE EXCEPTION 'INVALID_FULL_NAME: nama tidak boleh kosong';
  END IF;
  IF length(v_name) > 100 THEN
    RAISE EXCEPTION 'INVALID_FULL_NAME: maksimal 100 karakter';
  END IF;

  v_wa := nullif(regexp_replace(coalesce(p_whatsapp, ''), '[^0-9]', '', 'g'), '');
  IF v_wa IS NOT NULL AND (length(v_wa) < 8 OR length(v_wa) > 20) THEN
    RAISE EXCEPTION 'INVALID_WHATSAPP: panjang nomor tidak valid';
  END IF;

  RETURN QUERY
  UPDATE public.member_profiles p
     SET full_name = v_name,
         whatsapp = v_wa
   WHERE p.user_id = v_uid
  RETURNING p.full_name, p.whatsapp;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'PROFILE_NOT_FOUND';
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.update_my_profile(text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.update_my_profile(text, text) TO authenticated;

-- 5. admin RPCs
CREATE OR REPLACE FUNCTION public.admin_set_member_subscription(
  p_member_id uuid,
  p_tier public.member_tier,
  p_expires_at timestamptz
)
RETURNS void
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
BEGIN
  IF NOT public.is_admin(auth.uid()) THEN
    RAISE EXCEPTION 'FORBIDDEN';
  END IF;

  IF p_tier = 'free' THEN
    UPDATE public.member_profiles
       SET previous_tier = tier,
           tier = 'free',
           access_mode = 'subscription',
           subscription_status = 'cancelled',
           subscription_expires_at = now()
     WHERE id = p_member_id;
  ELSE
    IF p_expires_at IS NULL OR p_expires_at <= now() THEN
      RAISE EXCEPTION 'INVALID_EXPIRY';
    END IF;
    UPDATE public.member_profiles
       SET tier = p_tier,
           access_mode = 'subscription',
           subscription_status = 'active',
           subscription_started_at = coalesce(subscription_started_at, now()),
           subscription_expires_at = p_expires_at
     WHERE id = p_member_id;
  END IF;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'MEMBER_NOT_FOUND';
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_set_member_permanent(
  p_member_id uuid,
  p_tier public.member_tier
)
RETURNS void
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
BEGIN
  IF NOT public.is_admin(auth.uid()) THEN
    RAISE EXCEPTION 'FORBIDDEN';
  END IF;
  IF p_tier NOT IN ('premium','vip') THEN
    RAISE EXCEPTION 'INVALID_TIER';
  END IF;

  UPDATE public.member_profiles
     SET tier = p_tier,
         access_mode = 'permanent',
         subscription_status = 'active',
         subscription_started_at = coalesce(subscription_started_at, now())
   WHERE id = p_member_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'MEMBER_NOT_FOUND';
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_revoke_member_subscription(p_member_id uuid)
RETURNS void
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
BEGIN
  IF NOT public.is_admin(auth.uid()) THEN
    RAISE EXCEPTION 'FORBIDDEN';
  END IF;

  UPDATE public.member_profiles
     SET previous_tier = tier,
         tier = 'free',
         access_mode = 'subscription',
         subscription_status = 'revoked',
         subscription_expires_at = now()
   WHERE id = p_member_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'MEMBER_NOT_FOUND';
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_update_member_contact(
  p_member_id uuid,
  p_full_name text,
  p_whatsapp text
)
RETURNS void
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
DECLARE
  v_name text;
  v_wa text;
BEGIN
  IF NOT public.is_admin(auth.uid()) THEN
    RAISE EXCEPTION 'FORBIDDEN';
  END IF;

  v_name := btrim(coalesce(p_full_name, ''));
  IF v_name = '' OR length(v_name) > 100 THEN
    RAISE EXCEPTION 'INVALID_FULL_NAME';
  END IF;
  v_wa := nullif(regexp_replace(coalesce(p_whatsapp, ''), '[^0-9]', '', 'g'), '');

  UPDATE public.member_profiles
     SET full_name = v_name, whatsapp = v_wa
   WHERE id = p_member_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'MEMBER_NOT_FOUND';
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_set_member_approved(
  p_member_id uuid,
  p_is_approved boolean
)
RETURNS void
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
BEGIN
  IF NOT public.is_admin(auth.uid()) THEN
    RAISE EXCEPTION 'FORBIDDEN';
  END IF;
  UPDATE public.member_profiles SET is_approved = p_is_approved WHERE id = p_member_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'MEMBER_NOT_FOUND';
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_set_member_subscription(uuid, public.member_tier, timestamptz) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.admin_set_member_permanent(uuid, public.member_tier) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.admin_revoke_member_subscription(uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.admin_update_member_contact(uuid, text, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.admin_set_member_approved(uuid, boolean) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.admin_set_member_subscription(uuid, public.member_tier, timestamptz) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_set_member_permanent(uuid, public.member_tier) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_revoke_member_subscription(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_update_member_contact(uuid, text, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_set_member_approved(uuid, boolean) TO authenticated;

-- 6. signup trigger keeps creating a Free profile, now with whatsapp
CREATE OR REPLACE FUNCTION public.handle_new_member()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.member_profiles (user_id, full_name, whatsapp)
  VALUES (
    NEW.id,
    COALESCE(NULLIF(btrim(NEW.raw_user_meta_data->>'full_name'), ''), NEW.email),
    NULLIF(regexp_replace(COALESCE(NEW.raw_user_meta_data->>'whatsapp',''), '[^0-9]', '', 'g'), '')
  )
  ON CONFLICT (user_id) DO NOTHING;
  RETURN NEW;
END;
$$;

-- 7. paid transactions always land on subscription mode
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

  IF current_tier = NEW.tier AND current_expires IS NOT NULL AND current_expires > now() THEN
    base_start := current_expires;
  ELSE
    base_start := COALESCE(NEW.starts_at, now());
  END IF;

  new_expires := base_start + (NEW.duration_months || ' months')::interval;

  UPDATE public.member_profiles
    SET tier = NEW.tier,
        access_mode = 'subscription',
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

-- 8. cron never downgrades permanent accounts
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
        AND access_mode = 'subscription'
        AND subscription_expires_at IS NOT NULL
        AND subscription_expires_at < now()
        AND subscription_status = 'active'
      RETURNING 1
  )
  SELECT count(*) INTO affected FROM updated;
  RETURN affected;
END;
$$;

-- Added automatic grants as per Supabase October 30 Data API changes
GRANT SELECT ON public.subscription_legacy_grants TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.subscription_legacy_grants TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.subscription_legacy_grants TO service_role;

