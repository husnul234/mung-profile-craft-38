-- Add prerequisites column to lms_courses
ALTER TABLE public.lms_courses
  ADD COLUMN IF NOT EXISTS prerequisites JSONB DEFAULT '[]'::jsonb;
