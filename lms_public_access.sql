-- ============================================================================
-- SQL SCRIPT: AKTIFKAN AKSES PUBLIK & SILABUS LMS BIOPAGE ALA BUILDWITHANGGA
-- Jalankan skrip ini di SQL Editor Dashboard Supabase Anda
-- ============================================================================

-- 1. Kolom baru di lms_courses untuk informasi detail kelas BWA
ALTER TABLE public.lms_courses
  ADD COLUMN IF NOT EXISTS price NUMERIC DEFAULT 0,
  ADD COLUMN IF NOT EXISTS original_price NUMERIC DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS trailer_video_url TEXT DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS key_points JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS target_audience JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS tools_used JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS badge_tag TEXT DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS slug TEXT DEFAULT NULL;

-- 2. Kebijakan RLS (Row Level Security) untuk lms_courses (Publik dapat melihat kursus aktif)
DROP POLICY IF EXISTS "Approved members view active courses" ON public.lms_courses;
DROP POLICY IF EXISTS "Public and members view active courses" ON public.lms_courses;

CREATE POLICY "Public and members view active courses"
ON public.lms_courses
FOR SELECT
TO anon, authenticated
USING (is_active = true);

-- 3. Kebijakan RLS untuk lms_modules (Publik dapat melihat daftar modul kursus aktif)
DROP POLICY IF EXISTS "Approved members view active modules" ON public.lms_modules;
DROP POLICY IF EXISTS "Public and members view active modules" ON public.lms_modules;

CREATE POLICY "Public and members view active modules"
ON public.lms_modules
FOR SELECT
TO anon, authenticated
USING (
  is_active = true AND EXISTS (
    SELECT 1 FROM public.lms_courses c
    WHERE c.id = lms_modules.course_id AND c.is_active = true
  )
);

-- 4. Kebijakan RLS untuk lms_lessons (Publik dapat melihat silabus & materi preview gratis)
DROP POLICY IF EXISTS "Members view enrolled lessons" ON public.lms_lessons;
DROP POLICY IF EXISTS "Public view active lessons" ON public.lms_lessons;

CREATE POLICY "Public view active lessons"
ON public.lms_lessons
FOR SELECT
TO anon, authenticated
USING (
  is_active = true AND EXISTS (
    SELECT 1 FROM public.lms_courses c
    WHERE c.id = lms_lessons.course_id AND c.is_active = true
  )
);
