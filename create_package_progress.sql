-- ============================================================================
-- MIGRATION: Progres isi paket di Paket Saya (generik untuk semua paket)
-- Member dapat menandai isi paket sebagai selesai; progres tersimpan per
-- member per item dan tampil sebagai bar progres di daftar + detail paket.
-- Admin dapat mematikan tampilan progres per paket (show_progress) untuk
-- paket yang sifatnya murni rak unduhan.
-- Jalankan skrip ini di SQL Editor Supabase Anda (atau lewat supabase db push).
-- Prasyarat: migrasi create_packages sudah dijalankan.
-- Aman dijalankan ulang (idempoten).
-- ============================================================================

-- 1. Saklar tampil progres per paket -----------------------------------------
ALTER TABLE public.packages
  ADD COLUMN IF NOT EXISTS show_progress boolean NOT NULL DEFAULT true;

-- 2. Tabel progres per member per isi paket -----------------------------------
CREATE TABLE IF NOT EXISTS public.package_item_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  package_id uuid NOT NULL REFERENCES public.packages(id) ON DELETE CASCADE,
  package_item_id uuid NOT NULL REFERENCES public.package_items(id) ON DELETE CASCADE,
  completed_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, package_item_id)
);

CREATE INDEX IF NOT EXISTS idx_package_item_progress_user_package
  ON public.package_item_progress(user_id, package_id);
CREATE INDEX IF NOT EXISTS idx_package_item_progress_package
  ON public.package_item_progress(package_id);

-- 3. RLS -----------------------------------------------------------------------
-- Member hanya bisa membaca/menulis/menghapus progres miliknya sendiri, dan
-- hanya untuk paket yang benar-benar ia miliki (ada di package_members) serta
-- item yang memang milik paket tersebut. Admin bisa membaca semua progres
-- (untuk melihat sampai mana pembeli berjalan), tetapi tidak menulis atas
-- nama member.
ALTER TABLE public.package_item_progress ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Members can view own package progress"
  ON public.package_item_progress;
CREATE POLICY "Members can view own package progress"
  ON public.package_item_progress FOR SELECT TO authenticated
  USING (
    user_id = auth.uid()
    OR public.is_admin(auth.uid())
  );

DROP POLICY IF EXISTS "Members can insert own package progress"
  ON public.package_item_progress;
CREATE POLICY "Members can insert own package progress"
  ON public.package_item_progress FOR INSERT TO authenticated
  WITH CHECK (
    user_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.package_members pm
      WHERE pm.package_id = package_item_progress.package_id
        AND pm.user_id = auth.uid()
    )
    AND EXISTS (
      SELECT 1 FROM public.package_items pi
      WHERE pi.id = package_item_progress.package_item_id
        AND pi.package_id = package_item_progress.package_id
    )
  );

DROP POLICY IF EXISTS "Members can delete own package progress"
  ON public.package_item_progress;
CREATE POLICY "Members can delete own package progress"
  ON public.package_item_progress FOR DELETE TO authenticated
  USING (user_id = auth.uid());

GRANT SELECT, INSERT, DELETE ON public.package_item_progress TO authenticated;
GRANT ALL ON public.package_item_progress TO service_role;
