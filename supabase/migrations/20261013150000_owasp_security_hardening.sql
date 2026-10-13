-- ============================================================================
-- MIGRATION: OWASP TOP 10 SECURITY HARDENING
-- Date: 13 Oktober 2026
-- Context: Menambal celah Broken Access Control, Injection, dan Misconfiguration
-- ============================================================================

-- 1. HARDENING FUNCTION: public.import_table_data
-- Revoke execution rights from anon and regular authenticated users
REVOKE ALL ON FUNCTION public.import_table_data(text, jsonb) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.import_table_data(text, jsonb) FROM anon;
REVOKE ALL ON FUNCTION public.import_table_data(text, jsonb) FROM authenticated;
GRANT EXECUTE ON FUNCTION public.import_table_data(text, jsonb) TO service_role;

-- Redefine function with strict administrative check as defense-in-depth
CREATE OR REPLACE FUNCTION public.import_table_data(p_table text, p_rows jsonb)
RETURNS int
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_catalog
AS $$
DECLARE
  v_count int;
BEGIN
  -- Cegah pemanggilan selain oleh service_role atau admin terverifikasi
  IF current_user <> 'service_role' AND NOT public.is_admin(auth.uid()) THEN
    RAISE EXCEPTION 'FORBIDDEN: Akses ditolak. Hanya service role atau admin yang diizinkan.';
  END IF;

  SET LOCAL session_replication_role = 'replica';
  EXECUTE format('INSERT INTO %I SELECT * FROM jsonb_populate_recordset(null::%I, $1) ON CONFLICT DO NOTHING', p_table, p_table)
  USING p_rows;
  GET DIAGNOSTICS v_count = ROW_COUNT;
  RETURN v_count;
END;
$$;

-- 2. HARDENING RLS: public.lms_lessons
-- Cegah anon/non-enrolled mengakses konten penuh & video pelajaran berbayar
DROP POLICY IF EXISTS "Public view active lessons" ON public.lms_lessons;
DROP POLICY IF EXISTS "Public and enrolled view active lessons" ON public.lms_lessons;

CREATE POLICY "Public and enrolled view active lessons"
ON public.lms_lessons
FOR SELECT
TO anon, authenticated
USING (
  is_active = true AND (
    is_free_preview = true
    OR public.is_admin(auth.uid())
    OR EXISTS (
      SELECT 1 FROM public.lms_enrollments e
      WHERE e.course_id = lms_lessons.course_id
        AND e.user_id = auth.uid()
    )
  )
);

-- 3. HARDENING RLS: public.section_passwords
-- Pastikan hanya admin yang bisa membaca dan memodifikasi password
DROP POLICY IF EXISTS "Admins can do everything on passwords" ON public.section_passwords;

CREATE POLICY "Admins can do everything on passwords"
ON public.section_passwords
FOR ALL
TO authenticated
USING (public.is_admin(auth.uid()))
WITH CHECK (public.is_admin(auth.uid()));

-- 4. HARDENING RPC: public.increment_html_page_views
-- Menggantikan direct UPDATE dari klien publik dengan parameterized procedure aman
CREATE OR REPLACE FUNCTION public.increment_html_page_views(p_page_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_catalog
AS $$
BEGIN
  UPDATE public.member_html_pages
  SET view_count = COALESCE(view_count, 0) + 1
  WHERE id = p_page_id AND is_published = true;
END;
$$;

GRANT EXECUTE ON FUNCTION public.increment_html_page_views(uuid) TO anon, authenticated;

