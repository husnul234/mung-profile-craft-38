-- ========================================================
-- FASE 1: TABEL LMS_PROGRESS & ENHANCEMENT KOLOM LMS
-- ========================================================

-- 1. Buat Tabel lms_progress untuk Pelacak Kemajuan Belajar Siswa
CREATE TABLE IF NOT EXISTS public.lms_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  course_id UUID NOT NULL REFERENCES public.lms_courses(id) ON DELETE CASCADE,
  lesson_id UUID NOT NULL REFERENCES public.lms_lessons(id) ON DELETE CASCADE,
  is_completed BOOLEAN NOT NULL DEFAULT true,
  completed_at TIMESTAMPTZ DEFAULT now(),
  last_accessed_at TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, lesson_id)
);

-- Index untuk performa query cepat
CREATE INDEX IF NOT EXISTS idx_lms_progress_user_course ON public.lms_progress(user_id, course_id);
CREATE INDEX IF NOT EXISTS idx_lms_progress_lesson ON public.lms_progress(lesson_id);

-- 2. Aktifkan Row Level Security (RLS)
ALTER TABLE public.lms_progress ENABLE ROW LEVEL SECURITY;

-- 3. Kebijakan Keamanan (RLS Policies)
DROP POLICY IF EXISTS "Users can view own lms progress" ON public.lms_progress;
CREATE POLICY "Users can view own lms progress"
  ON public.lms_progress
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own lms progress" ON public.lms_progress;
CREATE POLICY "Users can insert own lms progress"
  ON public.lms_progress
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own lms progress" ON public.lms_progress;
CREATE POLICY "Users can update own lms progress"
  ON public.lms_progress
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Admins can view all lms progress" ON public.lms_progress;
CREATE POLICY "Admins can view all lms progress"
  ON public.lms_progress
  FOR SELECT
  TO authenticated
  USING (public.is_admin(auth.uid()));

-- Grant Permissions
GRANT ALL ON public.lms_progress TO authenticated;
GRANT ALL ON public.lms_progress TO service_role;

-- 4. Tambahkan Kolom Pendukung Baru di lms_lessons
ALTER TABLE public.lms_lessons
  ADD COLUMN IF NOT EXISTS duration_minutes INT DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS attachments JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS is_free_preview BOOLEAN DEFAULT false;

-- 5. Tambahkan Kolom Pendukung Baru di lms_courses
ALTER TABLE public.lms_courses
  ADD COLUMN IF NOT EXISTS level TEXT DEFAULT 'Semua Level',
  ADD COLUMN IF NOT EXISTS estimated_duration TEXT DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS category TEXT DEFAULT 'Umum';


-- Added automatic grants as per Supabase October 30 Data API changes
GRANT SELECT ON public.lms_progress TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.lms_progress TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.lms_progress TO service_role;

