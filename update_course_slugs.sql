-- ============================================================================
-- SQL SCRIPT: UPDATE CUSTOM SLUG UNTUK KELAS ONLINE (LMS)
-- Jalankan skrip ini di SQL Editor Dashboard Supabase Anda:
-- https://supabase.com/dashboard/project/vcdetvaxofphwdcsecos/sql
-- ============================================================================

-- 1. Pastikan kolom slug sudah ada pada tabel lms_courses
ALTER TABLE public.lms_courses 
  ADD COLUMN IF NOT EXISTS slug TEXT DEFAULT NULL;

-- 2. Set custom slug untuk kursus "Gemini Canvas for Teacher"
UPDATE public.lms_courses 
SET slug = 'gemini-canvas-for-teacher' 
WHERE (id = '2ed7bca0-db6a-4eb7-b77f-aa450b81d483' OR title ILIKE '%Gemini Canvas%')
  AND (slug IS NULL OR slug = '');

-- 3. Auto-generate slug untuk kursus lain yang belum memiliki slug (berdasarkan judul)
UPDATE public.lms_courses
SET slug = lower(
  regexp_replace(
    regexp_replace(
      trim(title), 
      '[^a-zA-Z0-9\s-]', '', 'g'
    ), 
    '\s+', '-', 'g'
  )
)
WHERE slug IS NULL OR slug = '';

-- 4. Buat unique index untuk kolom slug agar query secepat kilat & mencegah duplikasi
CREATE UNIQUE INDEX IF NOT EXISTS lms_courses_slug_unique_idx 
  ON public.lms_courses (slug) 
  WHERE slug IS NOT NULL;

-- 5. Verifikasi hasil update
SELECT id, title, slug, is_active FROM public.lms_courses ORDER BY order_index ASC;
