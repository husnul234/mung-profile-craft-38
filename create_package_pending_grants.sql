-- ============================================================================
-- MIGRATION: Akses pending paket via email
-- Admin dapat menambahkan email pembeli (mis. dari Lynk) sebelum orangnya
-- menjadi member. Saat email tersebut daftar/login dan membuka Paket Saya,
-- RPC claim_my_paid_packages() membuka aksesnya + kunci lisensi terbit
-- lewat trigger entitlement yang sudah ada.
-- Jalankan skrip ini di SQL Editor Supabase Anda (atau lewat supabase db push).
-- Prasyarat: migrasi create_packages sudah dijalankan.
-- ============================================================================

-- 1. Tabel akses pending ------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.package_pending_grants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  package_id uuid NOT NULL REFERENCES public.packages(id) ON DELETE CASCADE,
  email text NOT NULL
    CHECK (email = lower(trim(email)))
    CHECK (email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  source text NOT NULL DEFAULT 'manual' CHECK (source IN ('manual', 'order')),
  order_id uuid REFERENCES public.orders(id) ON DELETE SET NULL,
  note text,
  claimed_at timestamptz,
  claimed_user_id uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (package_id, email)
);

CREATE INDEX IF NOT EXISTS idx_package_pending_grants_email
  ON public.package_pending_grants(email);
CREATE INDEX IF NOT EXISTS idx_package_pending_grants_package
  ON public.package_pending_grants(package_id, created_at DESC);

-- 2. RLS: hanya admin. Member biasa tidak bisa membaca/menulis tabel ini;
--    klaim berjalan lewat RPC SECURITY DEFINER di bawah.
ALTER TABLE public.package_pending_grants ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins can do everything on package_pending_grants"
  ON public.package_pending_grants;
CREATE POLICY "Admins can do everything on package_pending_grants"
  ON public.package_pending_grants FOR ALL TO authenticated
  USING (public.is_admin(auth.uid()))
  WITH CHECK (public.is_admin(auth.uid()));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.package_pending_grants TO authenticated;
GRANT ALL ON public.package_pending_grants TO service_role;

-- 3. Order bundle lunas -> entitlement, atau pending grant bila pembeli
--    belum punya akun (perluasan fungsi trigger yang sudah ada) --------------
CREATE OR REPLACE FUNCTION public.handle_order_package_grant()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid;
  v_member_profile_id uuid;
  v_email text := lower(trim(COALESCE(NEW.buyer_email, '')));
BEGIN
  IF NEW.status = 'paid' AND NEW.item_type = 'bundle' AND NEW.item_id IS NOT NULL THEN
    IF NEW.user_id IS NOT NULL THEN
      v_user_id := NEW.user_id;
    ELSIF v_email <> '' THEN
      SELECT id INTO v_user_id
      FROM auth.users
      WHERE lower(trim(email)) = v_email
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
    ELSIF v_email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' THEN
      -- Pembeli belum punya akun: simpan akses pending menempel pada emailnya.
      -- Terbuka otomatis saat ia daftar/login dengan email yang sama.
      INSERT INTO public.package_pending_grants (package_id, email, source, order_id)
      VALUES (NEW.item_id, v_email, 'order', NEW.id)
      ON CONFLICT (package_id, email) DO NOTHING;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_order_package_grant ON public.orders;
CREATE TRIGGER trg_order_package_grant
  AFTER INSERT OR UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.handle_order_package_grant();

-- 4. RPC klaim untuk member yang sedang login (perluasan fungsi yang ada):
--    klaim order bundle lunas + klaim akses pending dengan email yang sama ---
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
  v_inserted integer;
BEGIN
  IF v_user_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Not authenticated');
  END IF;

  SELECT lower(trim(email)) INTO v_email FROM auth.users WHERE id = v_user_id;
  SELECT id INTO v_member_profile_id FROM public.member_profiles WHERE user_id = v_user_id LIMIT 1;

  -- Perilaku lama: klaim order bundle lunas milik user/email ini
  FOR r IN
    SELECT id, item_id FROM public.orders
    WHERE (user_id = v_user_id
           OR (v_email IS NOT NULL AND lower(trim(buyer_email)) = v_email))
      AND status = 'paid'
      AND item_type = 'bundle'
      AND item_id IS NOT NULL
  LOOP
    INSERT INTO public.package_members (package_id, user_id, member_profile_id, source, order_id)
    VALUES (r.item_id, v_user_id, v_member_profile_id, 'order', r.id)
    ON CONFLICT (package_id, user_id) DO NOTHING;
    GET DIAGNOSTICS v_inserted = ROW_COUNT;
    v_count := v_count + v_inserted;

    UPDATE public.orders SET user_id = v_user_id WHERE id = r.id AND user_id IS NULL;
  END LOOP;

  -- Baru: klaim akses pending yang emailnya sama dengan email login ini
  IF v_email IS NOT NULL AND v_email <> '' THEN
    FOR r IN
      SELECT id, package_id, source, order_id
      FROM public.package_pending_grants
      WHERE email = v_email
        AND claimed_at IS NULL
    LOOP
      INSERT INTO public.package_members (package_id, user_id, member_profile_id, source, order_id)
      VALUES (r.package_id, v_user_id, v_member_profile_id, r.source, r.order_id)
      ON CONFLICT (package_id, user_id) DO NOTHING;
      GET DIAGNOSTICS v_inserted = ROW_COUNT;
      v_count := v_count + v_inserted;

      UPDATE public.package_pending_grants
      SET claimed_at = now(), claimed_user_id = v_user_id
      WHERE id = r.id AND claimed_at IS NULL;
    END LOOP;
  END IF;

  RETURN jsonb_build_object('success', true, 'granted_count', v_count);
END;
$$;

GRANT EXECUTE ON FUNCTION public.claim_my_paid_packages() TO authenticated;

-- 5. Backfill: order bundle lunas lama yang pembelinya belum punya akun
--    langsung menjadi akses pending, tanpa menunggu order diubah lagi -------
INSERT INTO public.package_pending_grants (package_id, email, source, order_id)
SELECT o.item_id, lower(trim(o.buyer_email)), 'order', o.id
FROM public.orders o
WHERE o.status = 'paid'
  AND o.item_type = 'bundle'
  AND o.item_id IS NOT NULL
  AND lower(trim(COALESCE(o.buyer_email, ''))) ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'
  AND NOT EXISTS (
    SELECT 1 FROM auth.users u
    WHERE lower(trim(u.email)) = lower(trim(o.buyer_email))
  )
ON CONFLICT (package_id, email) DO NOTHING;
