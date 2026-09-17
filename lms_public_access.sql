-- ============================================================================
-- SQL SCRIPT: AKTIFKAN AKSES PUBLIK & SILABUS LMS BIOPAGE ALA BUILDWITHANGGA
-- Jalankan skrip ini di SQL Editor Dashboard Supabase Anda
-- Project Ref Biopage: tllqjlxuzdrmgxrjaxnq
-- ============================================================================

-- 1. Buat tabel lms_courses jika belum ada (Safe Guard)
CREATE TABLE IF NOT EXISTS public.lms_courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  sale_url TEXT,
  order_index INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  level TEXT DEFAULT 'Semua Level',
  estimated_duration TEXT DEFAULT NULL,
  category TEXT DEFAULT 'Umum',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Kolom tambahan untuk BWA Course Detail & Pricing
ALTER TABLE public.lms_courses
  ADD COLUMN IF NOT EXISTS price NUMERIC DEFAULT 0,
  ADD COLUMN IF NOT EXISTS original_price NUMERIC DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS trailer_video_url TEXT DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS key_points JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS target_audience JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS tools_used JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS badge_tag TEXT DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS slug TEXT DEFAULT NULL;

-- 2. Buat tabel lms_modules jika belum ada
CREATE TABLE IF NOT EXISTS public.lms_modules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID NOT NULL REFERENCES public.lms_courses(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  order_index INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. Buat tabel lms_lessons jika belum ada
CREATE TABLE IF NOT EXISTS public.lms_lessons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID NOT NULL REFERENCES public.lms_courses(id) ON DELETE CASCADE,
  module_id UUID REFERENCES public.lms_modules(id) ON DELETE CASCADE,
  parent_lesson_id UUID REFERENCES public.lms_lessons(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  content_type TEXT NOT NULL DEFAULT 'text',
  content TEXT,
  video_url TEXT,
  duration_minutes INT DEFAULT NULL,
  attachments JSONB DEFAULT '[]'::jsonb,
  is_free_preview BOOLEAN DEFAULT false,
  order_index INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. Aktifkan Row Level Security (RLS)
ALTER TABLE public.lms_courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lms_modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lms_lessons ENABLE ROW LEVEL SECURITY;

-- 5. Berikan Hak Akses (GRANT) ke publik dan authenticated
GRANT SELECT ON public.lms_courses TO anon, authenticated;
GRANT SELECT ON public.lms_modules TO anon, authenticated;
GRANT SELECT ON public.lms_lessons TO anon, authenticated;

-- 6. Kebijakan RLS untuk lms_courses (Publik dapat melihat kursus yang is_active = true)
DROP POLICY IF EXISTS "Approved members view active courses" ON public.lms_courses;
DROP POLICY IF EXISTS "Members can view active courses" ON public.lms_courses;
DROP POLICY IF EXISTS "Public and members view active courses" ON public.lms_courses;

CREATE POLICY "Public and members view active courses"
ON public.lms_courses
FOR SELECT
TO anon, authenticated
USING (is_active = true);

-- 7. Kebijakan RLS untuk lms_modules (Publik dapat melihat silabus modul dari kursus aktif)
DROP POLICY IF EXISTS "Approved members view active modules" ON public.lms_modules;
DROP POLICY IF EXISTS "Members view enrolled modules" ON public.lms_modules;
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

-- 8. Kebijakan RLS untuk lms_lessons (Publik dapat melihat judul silabus & materi preview)
DROP POLICY IF EXISTS "Members view enrolled lessons" ON public.lms_lessons;
DROP POLICY IF EXISTS "Members can view active lessons" ON public.lms_lessons;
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
