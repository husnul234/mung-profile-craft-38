-- ============================================================================
-- MIGRATION: Menu "Paket Saya" — paket produk (bundle materi + lisensi)
-- Jalankan skrip ini di SQL Editor Supabase Anda (atau lewat supabase db push).
-- Isi paket heterogen: AI Skill, file, tautan, video, teks panduan, lisensi.
-- Bukan LMS: tidak ada progres/kuis, hanya hak akses per pembelian/manual.
-- ============================================================================

-- 1. Tabel paket -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.packages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  description text,
  image_url text,
  price numeric NOT NULL DEFAULT 0,
  original_price numeric,
  has_license boolean NOT NULL DEFAULT false,
  is_active boolean NOT NULL DEFAULT true,
  order_index integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 2. Isi paket ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.package_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  package_id uuid NOT NULL REFERENCES public.packages(id) ON DELETE CASCADE,
  item_type text NOT NULL CHECK (item_type IN ('ai_skill', 'file', 'link', 'video', 'text', 'license')),
  ai_skill_id uuid REFERENCES public.ai_skills(id) ON DELETE SET NULL,
  title text NOT NULL,
  description text,
  url text,
  content text,
  step_label text,
  order_index integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 3. Hak akses member atas paket (entitlement) --------------------------------
CREATE TABLE IF NOT EXISTS public.package_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  package_id uuid NOT NULL REFERENCES public.packages(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  member_profile_id uuid REFERENCES public.member_profiles(id) ON DELETE SET NULL,
  source text NOT NULL DEFAULT 'manual' CHECK (source IN ('order', 'manual', 'tier')),
  order_id uuid REFERENCES public.orders(id) ON DELETE SET NULL,
  granted_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (package_id, user_id)
);

-- 4. Kunci lisensi (mis. bonus ekstensi) --------------------------------------
CREATE TABLE IF NOT EXISTS public.license_keys (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  package_member_id uuid NOT NULL UNIQUE REFERENCES public.package_members(id) ON DELETE CASCADE,
  license_key text NOT NULL UNIQUE,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'revoked')),
  max_devices integer NOT NULL DEFAULT 2 CHECK (max_devices > 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.license_activations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  license_key_id uuid NOT NULL REFERENCES public.license_keys(id) ON DELETE CASCADE,
  device_id text NOT NULL,
  device_name text,
  activated_at timestamptz NOT NULL DEFAULT now(),
  last_seen_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (license_key_id, device_id)
);

CREATE INDEX IF NOT EXISTS idx_package_items_package ON public.package_items(package_id, order_index);
CREATE INDEX IF NOT EXISTS idx_package_members_user ON public.package_members(user_id);
CREATE INDEX IF NOT EXISTS idx_package_members_package ON public.package_members(package_id);
CREATE INDEX IF NOT EXISTS idx_license_activations_key ON public.license_activations(license_key_id);

-- 5. Updated_at triggers -------------------------------------------------------
DROP TRIGGER IF EXISTS trg_packages_updated_at ON public.packages;
CREATE TRIGGER trg_packages_updated_at
  BEFORE UPDATE ON public.packages
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS trg_package_items_updated_at ON public.package_items;
CREATE TRIGGER trg_package_items_updated_at
  BEFORE UPDATE ON public.package_items
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS trg_license_keys_updated_at ON public.license_keys;
CREATE TRIGGER trg_license_keys_updated_at
  BEFORE UPDATE ON public.license_keys
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 6. RLS -----------------------------------------------------------------------
ALTER TABLE public.packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.package_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.package_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.license_keys ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.license_activations ENABLE ROW LEVEL SECURITY;

-- Paket: admin penuh; publik/member hanya metadata paket aktif (halaman jualan)
DROP POLICY IF EXISTS "Admins can do everything on packages" ON public.packages;
CREATE POLICY "Admins can do everything on packages"
  ON public.packages FOR ALL TO authenticated
  USING (public.is_admin(auth.uid()))
  WITH CHECK (public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "Public can view active packages" ON public.packages;
CREATE POLICY "Public can view active packages"
  ON public.packages FOR SELECT TO anon, authenticated
  USING (is_active = true);

-- Isi paket: admin penuh; member pemilik entitlement aktif boleh membaca
DROP POLICY IF EXISTS "Admins can do everything on package_items" ON public.package_items;
CREATE POLICY "Admins can do everything on package_items"
  ON public.package_items FOR ALL TO authenticated
  USING (public.is_admin(auth.uid()))
  WITH CHECK (public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "Owners can view package items" ON public.package_items;
CREATE POLICY "Owners can view package items"
  ON public.package_items FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.package_members pm
      JOIN public.packages p ON p.id = pm.package_id
      WHERE pm.package_id = package_items.package_id
        AND pm.user_id = auth.uid()
        AND p.is_active = true
        AND (pm.expires_at IS NULL OR pm.expires_at > now())
    )
  );

-- Entitlement: admin penuh; member hanya melihat miliknya
DROP POLICY IF EXISTS "Admins can do everything on package_members" ON public.package_members;
CREATE POLICY "Admins can do everything on package_members"
  ON public.package_members FOR ALL TO authenticated
  USING (public.is_admin(auth.uid()))
  WITH CHECK (public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "Members can view own package memberships" ON public.package_members;
CREATE POLICY "Members can view own package memberships"
  ON public.package_members FOR SELECT TO authenticated
  USING (user_id = auth.uid());

-- Lisensi: admin penuh; member hanya melihat kunci miliknya
DROP POLICY IF EXISTS "Admins can do everything on license_keys" ON public.license_keys;
CREATE POLICY "Admins can do everything on license_keys"
  ON public.license_keys FOR ALL TO authenticated
  USING (public.is_admin(auth.uid()))
  WITH CHECK (public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "Members can view own license keys" ON public.license_keys;
CREATE POLICY "Members can view own license keys"
  ON public.license_keys FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.package_members pm
      WHERE pm.id = license_keys.package_member_id
        AND pm.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Admins can do everything on license_activations" ON public.license_activations;
CREATE POLICY "Admins can do everything on license_activations"
  ON public.license_activations FOR ALL TO authenticated
  USING (public.is_admin(auth.uid()))
  WITH CHECK (public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "Members can view own license activations" ON public.license_activations;
CREATE POLICY "Members can view own license activations"
  ON public.license_activations FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.license_keys lk
      JOIN public.package_members pm ON pm.id = lk.package_member_id
      WHERE lk.id = license_activations.license_key_id
        AND pm.user_id = auth.uid()
    )
  );

GRANT SELECT ON public.packages TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.packages TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.package_items TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.package_members TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.license_keys TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.license_activations TO authenticated;
GRANT ALL ON public.packages, public.package_items, public.package_members,
  public.license_keys, public.license_activations TO service_role;

-- 7. Pembuatan kunci lisensi otomatis saat entitlement dibuat ------------------
CREATE OR REPLACE FUNCTION public.generate_license_key()
RETURNS text
LANGUAGE plpgsql
AS $$
DECLARE
  v_raw text;
BEGIN
  v_raw := upper(substr(md5(gen_random_uuid()::text || clock_timestamp()::text), 1, 12));
  RETURN 'GSP-' || substr(v_raw, 1, 4) || '-' || substr(v_raw, 5, 4) || '-' || substr(v_raw, 9, 4);
END;
$$;

CREATE OR REPLACE FUNCTION public.handle_package_member_license()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_has_license boolean;
  v_attempt integer := 0;
BEGIN
  SELECT has_license INTO v_has_license FROM public.packages WHERE id = NEW.package_id;
  IF COALESCE(v_has_license, false) THEN
    LOOP
      v_attempt := v_attempt + 1;
      BEGIN
        INSERT INTO public.license_keys (package_member_id, license_key)
        VALUES (NEW.id, public.generate_license_key())
        ON CONFLICT (package_member_id) DO NOTHING;
        EXIT;
      EXCEPTION WHEN unique_violation THEN
        -- tabrakan license_key: coba kunci lain, maks 5 kali
        IF v_attempt >= 5 THEN RAISE; END IF;
      END;
    END LOOP;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_package_member_license ON public.package_members;
CREATE TRIGGER trg_package_member_license
  AFTER INSERT ON public.package_members
  FOR EACH ROW EXECUTE FUNCTION public.handle_package_member_license();

-- 8. Order bundle lunas -> beri entitlement (meniru auto-enroll kursus) --------
CREATE OR REPLACE FUNCTION public.handle_order_package_grant()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid;
  v_member_profile_id uuid;
BEGIN
  IF NEW.status = 'paid' AND NEW.item_type = 'bundle' AND NEW.item_id IS NOT NULL THEN
    IF NEW.user_id IS NOT NULL THEN
      v_user_id := NEW.user_id;
    ELSE
      SELECT id INTO v_user_id
      FROM auth.users
      WHERE lower(trim(email)) = lower(trim(NEW.buyer_email))
      LIMIT 1;
    END IF;

    IF v_user_id IS NOT NULL THEN
      SELECT id INTO v_member_profile_id
      FROM public.member_profiles
      WHERE user_id = v_user_id
      LIMIT 1;

      INSERT INTO public.package_members (package_id, user_id, member_profile_id, source, order_id)
      VALUES (NEW.item_id, v_user_id, v_member_profile_id, 'order', NEW.id)
      ON CONFLICT (package_id, user_id) DO NOTHING;

      IF NEW.user_id IS NULL THEN
        UPDATE public.orders SET user_id = v_user_id WHERE id = NEW.id AND user_id IS NULL;
      END IF;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_order_package_grant ON public.orders;
CREATE TRIGGER trg_order_package_grant
  AFTER INSERT OR UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.handle_order_package_grant();

-- 9. Member baru mendaftar: klaim order bundle lunas dengan email yang sama ----
CREATE OR REPLACE FUNCTION public.handle_new_member_package_grant()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_email text;
  r record;
BEGIN
  SELECT email INTO v_email FROM auth.users WHERE id = NEW.user_id LIMIT 1;
  IF v_email IS NOT NULL THEN
    FOR r IN
      SELECT id, item_id FROM public.orders
      WHERE lower(trim(buyer_email)) = lower(trim(v_email))
        AND status = 'paid'
        AND item_type = 'bundle'
        AND item_id IS NOT NULL
    LOOP
      INSERT INTO public.package_members (package_id, user_id, member_profile_id, source, order_id)
      VALUES (r.item_id, NEW.user_id, NEW.id, 'order', r.id)
      ON CONFLICT (package_id, user_id) DO NOTHING;

      UPDATE public.orders SET user_id = NEW.user_id WHERE id = r.id AND user_id IS NULL;
    END LOOP;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_new_member_package_grant ON public.member_profiles;
CREATE TRIGGER trg_new_member_package_grant
  AFTER INSERT ON public.member_profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_member_package_grant();

-- 10. RPC klaim manual paket lunas untuk member yang sedang login --------------
CREATE OR REPLACE FUNCTION public.claim_my_paid_packages()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_email text;
  v_member_profile_id uuid;
  r record;
  v_count integer := 0;
BEGIN
  IF v_user_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Not authenticated');
  END IF;

  SELECT email INTO v_email FROM auth.users WHERE id = v_user_id;
  SELECT id INTO v_member_profile_id FROM public.member_profiles WHERE user_id = v_user_id LIMIT 1;

  FOR r IN
    SELECT id, item_id FROM public.orders
    WHERE (user_id = v_user_id
           OR (v_email IS NOT NULL AND lower(trim(buyer_email)) = lower(trim(v_email))))
      AND status = 'paid'
      AND item_type = 'bundle'
      AND item_id IS NOT NULL
  LOOP
    INSERT INTO public.package_members (package_id, user_id, member_profile_id, source, order_id)
    VALUES (r.item_id, v_user_id, v_member_profile_id, 'order', r.id)
    ON CONFLICT (package_id, user_id) DO NOTHING;

    UPDATE public.orders SET user_id = v_user_id WHERE id = r.id AND user_id IS NULL;
    v_count := v_count + 1;
  END LOOP;

  RETURN jsonb_build_object('success', true, 'granted_count', v_count);
END;
$$;

GRANT EXECUTE ON FUNCTION public.claim_my_paid_packages() TO authenticated;

-- 11. RPC ambil isi skill dari paket (hanya admin / pemilik entitlement) -------
CREATE OR REPLACE FUNCTION public.get_package_skill_content(p_package_id uuid, p_skill_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_title text;
  v_content text;
  v_allowed boolean;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'FORBIDDEN';
  END IF;

  v_allowed := public.is_admin(auth.uid()) OR EXISTS (
    SELECT 1
    FROM public.package_members pm
    JOIN public.packages p ON p.id = pm.package_id
    JOIN public.package_items pi ON pi.package_id = pm.package_id
    WHERE pm.package_id = p_package_id
      AND pm.user_id = auth.uid()
      AND p.is_active = true
      AND (pm.expires_at IS NULL OR pm.expires_at > now())
      AND pi.item_type = 'ai_skill'
      AND pi.ai_skill_id = p_skill_id
  );

  IF NOT v_allowed THEN
    RAISE EXCEPTION 'FORBIDDEN';
  END IF;

  SELECT title, skill_content INTO v_title, v_content
  FROM public.ai_skills
  WHERE id = p_skill_id;

  IF v_title IS NULL THEN
    RAISE EXCEPTION 'SKILL_NOT_FOUND';
  END IF;

  RETURN jsonb_build_object('title', v_title, 'skill_content', COALESCE(v_content, ''));
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_package_skill_content(uuid, uuid) TO authenticated;

-- 12. RPC validasi lisensi untuk ekstensi (belum login) ------------------------
-- Mengembalikan hanya status + nama paket, tanpa data member.
CREATE OR REPLACE FUNCTION public.validate_license_key(
  p_key text,
  p_device_id text DEFAULT NULL,
  p_device_name text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_key_id uuid;
  v_key_status text;
  v_max_devices integer;
  v_expires_at timestamptz;
  v_package_active boolean;
  v_package_slug text;
  v_package_title text;
  v_device_count integer;
  v_device_known boolean;
BEGIN
  SELECT lk.id, lk.status, lk.max_devices, pm.expires_at, p.is_active, p.slug, p.title
    INTO v_key_id, v_key_status, v_max_devices, v_expires_at, v_package_active, v_package_slug, v_package_title
  FROM public.license_keys lk
  JOIN public.package_members pm ON pm.id = lk.package_member_id
  JOIN public.packages p ON p.id = pm.package_id
  WHERE upper(trim(lk.license_key)) = upper(trim(COALESCE(p_key, '')))
  LIMIT 1;

  IF v_key_id IS NULL THEN
    RETURN jsonb_build_object('valid', false, 'reason', 'not_found');
  END IF;

  IF v_key_status <> 'active' THEN
    RETURN jsonb_build_object('valid', false, 'reason', 'revoked',
      'package_slug', v_package_slug, 'package_title', v_package_title);
  END IF;

  IF NOT COALESCE(v_package_active, false) THEN
    RETURN jsonb_build_object('valid', false, 'reason', 'package_inactive',
      'package_slug', v_package_slug, 'package_title', v_package_title);
  END IF;

  IF v_expires_at IS NOT NULL AND v_expires_at <= now() THEN
    RETURN jsonb_build_object('valid', false, 'reason', 'expired',
      'package_slug', v_package_slug, 'package_title', v_package_title);
  END IF;

  IF p_device_id IS NOT NULL AND trim(p_device_id) <> '' THEN
    SELECT EXISTS (
      SELECT 1 FROM public.license_activations
      WHERE license_key_id = v_key_id AND device_id = trim(p_device_id)
    ) INTO v_device_known;

    IF NOT v_device_known THEN
      SELECT count(*) INTO v_device_count
      FROM public.license_activations
      WHERE license_key_id = v_key_id;

      IF v_device_count >= v_max_devices THEN
        RETURN jsonb_build_object('valid', false, 'reason', 'device_limit',
          'package_slug', v_package_slug, 'package_title', v_package_title,
          'max_devices', v_max_devices);
      END IF;
    END IF;

    INSERT INTO public.license_activations (license_key_id, device_id, device_name)
    VALUES (v_key_id, trim(p_device_id), NULLIF(trim(COALESCE(p_device_name, '')), ''))
    ON CONFLICT (license_key_id, device_id)
    DO UPDATE SET last_seen_at = now(),
                  device_name = COALESCE(EXCLUDED.device_name, public.license_activations.device_name);
  END IF;

  RETURN jsonb_build_object('valid', true, 'reason', 'ok',
    'package_slug', v_package_slug, 'package_title', v_package_title,
    'max_devices', v_max_devices);
END;
$$;

GRANT EXECUTE ON FUNCTION public.validate_license_key(text, text, text) TO anon, authenticated;
