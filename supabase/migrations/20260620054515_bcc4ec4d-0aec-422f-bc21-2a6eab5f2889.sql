
CREATE TABLE public.lms_enrollments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  student_id UUID NOT NULL REFERENCES public.lms_students(id) ON DELETE CASCADE,
  course_id UUID NOT NULL REFERENCES public.lms_courses(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (student_id, course_id)
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.lms_enrollments TO authenticated;
GRANT ALL ON public.lms_enrollments TO service_role;

ALTER TABLE public.lms_enrollments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage enrollments"
  ON public.lms_enrollments FOR ALL
  USING (public.is_admin(auth.uid()))
  WITH CHECK (public.is_admin(auth.uid()));

CREATE POLICY "Students view own enrollments"
  ON public.lms_enrollments FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.lms_students s
    WHERE s.id = lms_enrollments.student_id AND s.user_id = auth.uid()
  ));

-- Replace student view policy on lms_courses to require enrollment
DROP POLICY IF EXISTS "LMS students can view active courses" ON public.lms_courses;

CREATE POLICY "LMS students view enrolled courses"
  ON public.lms_courses FOR SELECT
  USING (
    is_active = true AND EXISTS (
      SELECT 1 FROM public.lms_enrollments e
      JOIN public.lms_students s ON s.id = e.student_id
      WHERE e.course_id = lms_courses.id
        AND s.user_id = auth.uid()
        AND s.is_approved = true
    )
  );

-- Update lms_lessons student view to require enrollment in parent course
DROP POLICY IF EXISTS "LMS students can view active lessons" ON public.lms_lessons;
DROP POLICY IF EXISTS "LMS students view lessons" ON public.lms_lessons;

CREATE POLICY "LMS students view enrolled lessons"
  ON public.lms_lessons FOR SELECT
  USING (
    is_active = true AND EXISTS (
      SELECT 1 FROM public.lms_enrollments e
      JOIN public.lms_students s ON s.id = e.student_id
      WHERE e.course_id = lms_lessons.course_id
        AND s.user_id = auth.uid()
        AND s.is_approved = true
    )
  );


-- Added automatic grants as per Supabase October 30 Data API changes
GRANT SELECT ON public.lms_enrollments TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.lms_enrollments TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.lms_enrollments TO service_role;

