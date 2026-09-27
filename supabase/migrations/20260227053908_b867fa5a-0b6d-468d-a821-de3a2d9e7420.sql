
-- Create lms_students table
CREATE TABLE public.lms_students (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE,
  full_name text NOT NULL,
  whatsapp text,
  is_approved boolean NOT NULL DEFAULT true,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.lms_students ENABLE ROW LEVEL SECURITY;

-- RLS policies
CREATE POLICY "Admins can do everything on lms_students"
ON public.lms_students FOR ALL
USING (is_admin(auth.uid()));

CREATE POLICY "Users can view own lms_student profile"
ON public.lms_students FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own lms_student profile"
ON public.lms_students FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own lms_student profile"
ON public.lms_students FOR UPDATE
USING (auth.uid() = user_id);

-- Trigger for updated_at
CREATE TRIGGER update_lms_students_updated_at
BEFORE UPDATE ON public.lms_students
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Update RLS on lms_courses: replace "auth.uid() IS NOT NULL" with lms_students check
DROP POLICY IF EXISTS "Members can view active courses" ON public.lms_courses;
CREATE POLICY "LMS students can view active courses"
ON public.lms_courses FOR SELECT
USING (
  (is_active = true) AND EXISTS (
    SELECT 1 FROM public.lms_students
    WHERE lms_students.user_id = auth.uid() AND lms_students.is_approved = true
  )
);

-- Update RLS on lms_lessons: replace existing member policy
DROP POLICY IF EXISTS "Members can view active lessons" ON public.lms_lessons;
CREATE POLICY "LMS students can view active lessons"
ON public.lms_lessons FOR SELECT
USING (
  (is_active = true) AND EXISTS (
    SELECT 1 FROM public.lms_students
    WHERE lms_students.user_id = auth.uid() AND lms_students.is_approved = true
  ) AND EXISTS (
    SELECT 1 FROM public.lms_courses c
    WHERE c.id = lms_lessons.course_id AND c.is_active = true
  )
);


-- Added automatic grants as per Supabase October 30 Data API changes
GRANT SELECT ON public.lms_students TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.lms_students TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.lms_students TO service_role;

