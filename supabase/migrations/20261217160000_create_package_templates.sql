-- ============================================================================
-- MIGRATION: Bonus Template & Source Code untuk Paket Produk
-- Jalankan skrip ini di SQL Editor Supabase Anda (atau lewat supabase db push).
-- Idempoten: aman dijalankan ulang.
-- Template adalah bonus di luar progres langkah utama paket. Daftar template
-- dan URL unduhnya hanya bisa dibaca admin dan member pemilik paket;
-- publik/etalase terkunci tidak bisa membacanya.
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.package_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  package_id uuid NOT NULL REFERENCES public.packages(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  category text,
  download_url text NOT NULL,
  preview_url text,
  version text,
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_package_templates_package
  ON public.package_templates(package_id, sort_order, created_at);

DROP TRIGGER IF EXISTS trg_package_templates_updated_at ON public.package_templates;
CREATE TRIGGER trg_package_templates_updated_at
  BEFORE UPDATE ON public.package_templates
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

ALTER TABLE public.package_templates ENABLE ROW LEVEL SECURITY;

-- Admin: akses penuh (CRUD dari menu Paket Produk).
DROP POLICY IF EXISTS "Admins can do everything on package_templates" ON public.package_templates;
CREATE POLICY "Admins can do everything on package_templates"
  ON public.package_templates FOR ALL TO authenticated
  USING (public.is_admin(auth.uid()))
  WITH CHECK (public.is_admin(auth.uid()));

-- Member pemilik paket: hanya template AKTIF dari paket aktif yang
-- entitlement-nya masih berlaku. Bukan pemilik / publik: tidak ada policy
-- SELECT untuk mereka, jadi daftar template dan URL unduh tidak terbaca.
DROP POLICY IF EXISTS "Owners can view active package templates" ON public.package_templates;
CREATE POLICY "Owners can view active package templates"
  ON public.package_templates FOR SELECT TO authenticated
  USING (
    is_active = true
    AND EXISTS (
      SELECT 1
      FROM public.package_members pm
      JOIN public.packages p ON p.id = pm.package_id
      WHERE pm.package_id = package_templates.package_id
        AND pm.user_id = auth.uid()
        AND p.is_active = true
        AND (pm.expires_at IS NULL OR pm.expires_at > now())
    )
  );

GRANT SELECT, INSERT, UPDATE, DELETE ON public.package_templates TO authenticated;
GRANT ALL ON public.package_templates TO service_role;
-- Sengaja TIDAK ada GRANT untuk anon: template bonus bukan etalase publik.
