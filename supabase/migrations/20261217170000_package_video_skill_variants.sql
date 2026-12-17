-- ============================================================================
-- MIGRATION: Video YouTube per materi + Varian Skill per AI (Paket Tools AI)
-- Jalankan di SQL Editor Supabase. Idempoten: aman dijalankan ulang.
-- - package_items.youtube_url: video pendamping tiap materi (opsional).
-- - package_item_skill_variants: satu materi AI Skill bisa punya varian
--   berlabel AI (Gemini/Claude/ChatGPT/dll). Isi/link varian hanya terbaca
--   admin dan member pemilik paket; publik tidak bisa membacanya.
-- ============================================================================

ALTER TABLE public.package_items
  ADD COLUMN IF NOT EXISTS youtube_url text;

CREATE TABLE IF NOT EXISTS public.package_item_skill_variants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  item_id uuid NOT NULL REFERENCES public.package_items(id) ON DELETE CASCADE,
  ai_label text NOT NULL,
  skill_id uuid REFERENCES public.ai_skills(id) ON DELETE SET NULL,
  content text,
  download_url text,
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_package_item_skill_variants_item
  ON public.package_item_skill_variants(item_id, sort_order, created_at);

DROP TRIGGER IF EXISTS trg_package_item_skill_variants_updated_at
  ON public.package_item_skill_variants;
CREATE TRIGGER trg_package_item_skill_variants_updated_at
  BEFORE UPDATE ON public.package_item_skill_variants
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

ALTER TABLE public.package_item_skill_variants ENABLE ROW LEVEL SECURITY;

-- Admin: akses penuh (CRUD dari editor isi paket).
DROP POLICY IF EXISTS "Admins can do everything on package_item_skill_variants"
  ON public.package_item_skill_variants;
CREATE POLICY "Admins can do everything on package_item_skill_variants"
  ON public.package_item_skill_variants FOR ALL TO authenticated
  USING (public.is_admin(auth.uid()))
  WITH CHECK (public.is_admin(auth.uid()));

-- Member pemilik paket: hanya varian AKTIF dari item AI Skill pada paket
-- aktif yang entitlement-nya masih berlaku. Bukan pemilik / publik: tidak
-- ada policy SELECT untuk mereka, jadi isi dan link varian tidak terbaca.
DROP POLICY IF EXISTS "Owners can view active package skill variants"
  ON public.package_item_skill_variants;
CREATE POLICY "Owners can view active package skill variants"
  ON public.package_item_skill_variants FOR SELECT TO authenticated
  USING (
    is_active = true
    AND EXISTS (
      SELECT 1
      FROM public.package_items pi
      JOIN public.package_members pm ON pm.package_id = pi.package_id
      JOIN public.packages p ON p.id = pi.package_id
      WHERE pi.id = package_item_skill_variants.item_id
        AND pi.item_type = 'ai_skill'
        AND pm.user_id = auth.uid()
        AND p.is_active = true
        AND (pm.expires_at IS NULL OR pm.expires_at > now())
    )
  );

GRANT SELECT, INSERT, UPDATE, DELETE
  ON public.package_item_skill_variants TO authenticated;
GRANT ALL ON public.package_item_skill_variants TO service_role;
-- Sengaja TIDAK ada GRANT untuk anon.

-- RPC isi skill katalog untuk satu varian (hanya admin / pemilik paket).
-- Policy ai_skills tidak dilonggarkan; isi diambil lewat fungsi ini saja.
CREATE OR REPLACE FUNCTION public.get_package_variant_skill_content(p_variant_id uuid)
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
    FROM public.package_item_skill_variants v
    JOIN public.package_items pi ON pi.id = v.item_id
    JOIN public.package_members pm ON pm.package_id = pi.package_id
    JOIN public.packages p ON p.id = pi.package_id
    WHERE v.id = p_variant_id
      AND v.is_active = true
      AND v.skill_id IS NOT NULL
      AND pi.item_type = 'ai_skill'
      AND pm.user_id = auth.uid()
      AND p.is_active = true
      AND (pm.expires_at IS NULL OR pm.expires_at > now())
  );

  IF NOT v_allowed THEN
    RAISE EXCEPTION 'FORBIDDEN';
  END IF;

  SELECT s.title, s.skill_content INTO v_title, v_content
  FROM public.package_item_skill_variants v
  JOIN public.ai_skills s ON s.id = v.skill_id
  WHERE v.id = p_variant_id;

  IF v_title IS NULL THEN
    RAISE EXCEPTION 'SKILL_NOT_FOUND';
  END IF;

  RETURN jsonb_build_object('title', v_title, 'skill_content', COALESCE(v_content, ''));
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_package_variant_skill_content(uuid) TO authenticated;

-- Cek akhir: kolom video ada, tabel varian ada.
SELECT
  EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'package_items'
      AND column_name = 'youtube_url'
  ) AS kolom_youtube_url,
  to_regclass('public.package_item_skill_variants') IS NOT NULL AS tabel_varian_skill;
