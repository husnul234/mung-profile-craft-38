-- Reset LMS access: all access via member area (auth.uid()), drop lms_students entirely.

-- 1. Drop dependent policies that reference lms_students
DROP POLICY IF EXISTS "LMS students view enrolled courses" ON public.lms_courses;
DROP POLICY IF EXISTS "LMS students view enrolled lessons" ON public.lms_lessons;
DROP POLICY IF EXISTS "Admins manage enrollments" ON public.lms_enrollments;
DROP POLICY IF EXISTS "Students view own enrollments" ON public.lms_enrollments;

-- 2. Reset lms_enrollments to new schema (user_id-based)
TRUNCATE TABLE public.lms_enrollments;
ALTER TABLE public.lms_enrollments DROP COLUMN IF EXISTS student_id;
ALTER TABLE public.lms_enrollments ADD COLUMN user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE;
CREATE UNIQUE INDEX lms_enrollments_user_course_uniq ON public.lms_enrollments(user_id, course_id);
CREATE INDEX lms_enrollments_user_idx ON public.lms_enrollments(user_id);

-- 3. New policies on lms_enrollments
CREATE POLICY "Admins manage enrollments" ON public.lms_enrollments
  FOR ALL USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));

CREATE POLICY "Users view own enrollments" ON public.lms_enrollments
  FOR SELECT USING (auth.uid() = user_id);

-- 4. New view policies on courses/lessons (enrollment via auth.uid() with approved member)
CREATE POLICY "Members view enrolled courses" ON public.lms_courses
  FOR SELECT USING (
    is_active = true AND EXISTS (
      SELECT 1 FROM public.lms_enrollments e
      JOIN public.member_profiles mp ON mp.user_id = e.user_id
      WHERE e.course_id = lms_courses.id
        AND e.user_id = auth.uid()
        AND mp.is_approved = true
    )
  );

CREATE POLICY "Members view enrolled lessons" ON public.lms_lessons
  FOR SELECT USING (
    is_active = true AND EXISTS (
      SELECT 1 FROM public.lms_enrollments e
      JOIN public.member_profiles mp ON mp.user_id = e.user_id
      WHERE e.course_id = lms_lessons.course_id
        AND e.user_id = auth.uid()
        AND mp.is_approved = true
    )
  );

-- 5. Drop lms_students table entirely
DROP TABLE IF EXISTS public.lms_students CASCADE;
