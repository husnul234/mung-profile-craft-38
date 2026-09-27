
-- LMS Courses table
CREATE TABLE public.lms_courses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  image_url text,
  order_index integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.lms_courses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can do everything on lms_courses"
  ON public.lms_courses FOR ALL
  USING (is_admin(auth.uid()));

CREATE POLICY "Members can view active courses"
  ON public.lms_courses FOR SELECT
  USING (is_active = true AND auth.uid() IS NOT NULL);

CREATE TRIGGER update_lms_courses_updated_at
  BEFORE UPDATE ON public.lms_courses
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- LMS Lessons table
CREATE TABLE public.lms_lessons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id uuid NOT NULL REFERENCES public.lms_courses(id) ON DELETE CASCADE,
  title text NOT NULL,
  content_type text NOT NULL DEFAULT 'text',
  content text,
  video_url text,
  order_index integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.lms_lessons ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can do everything on lms_lessons"
  ON public.lms_lessons FOR ALL
  USING (is_admin(auth.uid()));

CREATE POLICY "Members can view active lessons"
  ON public.lms_lessons FOR SELECT
  USING (is_active = true AND auth.uid() IS NOT NULL AND EXISTS (
    SELECT 1 FROM public.lms_courses c WHERE c.id = lms_lessons.course_id AND c.is_active = true
  ));

CREATE TRIGGER update_lms_lessons_updated_at
  BEFORE UPDATE ON public.lms_lessons
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


-- Added automatic grants as per Supabase October 30 Data API changes
GRANT SELECT ON public.lms_courses TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.lms_courses TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.lms_courses TO service_role;

GRANT SELECT ON public.lms_lessons TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.lms_lessons TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.lms_lessons TO service_role;

