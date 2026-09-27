
-- 1. Create lms_modules
CREATE TABLE public.lms_modules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id uuid NOT NULL REFERENCES public.lms_courses(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  order_index integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.lms_modules TO authenticated;
GRANT ALL ON public.lms_modules TO service_role;

ALTER TABLE public.lms_modules ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can do everything on lms_modules"
  ON public.lms_modules FOR ALL
  USING (is_admin(auth.uid()))
  WITH CHECK (is_admin(auth.uid()));

CREATE POLICY "Members view enrolled modules"
  ON public.lms_modules FOR SELECT
  USING (
    is_active = true AND EXISTS (
      SELECT 1 FROM lms_enrollments e
      JOIN member_profiles mp ON mp.user_id = e.user_id
      WHERE e.course_id = lms_modules.course_id
        AND e.user_id = auth.uid()
        AND mp.is_approved = true
    )
  );

CREATE TRIGGER lms_modules_updated_at
  BEFORE UPDATE ON public.lms_modules
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 2. Alter lms_lessons
ALTER TABLE public.lms_lessons
  ADD COLUMN module_id uuid REFERENCES public.lms_modules(id) ON DELETE CASCADE,
  ADD COLUMN parent_lesson_id uuid REFERENCES public.lms_lessons(id) ON DELETE CASCADE;

CREATE INDEX idx_lms_lessons_module ON public.lms_lessons(module_id);
CREATE INDEX idx_lms_lessons_parent ON public.lms_lessons(parent_lesson_id);
CREATE INDEX idx_lms_modules_course ON public.lms_modules(course_id);

-- 3. Backfill: create default "Modul 1" for each course that has lessons
DO $$
DECLARE
  c RECORD;
  new_module_id uuid;
BEGIN
  FOR c IN
    SELECT DISTINCT course_id
    FROM public.lms_lessons
    WHERE module_id IS NULL
  LOOP
    INSERT INTO public.lms_modules (course_id, title, order_index, is_active)
    VALUES (c.course_id, 'Modul 1', 0, true)
    RETURNING id INTO new_module_id;

    UPDATE public.lms_lessons
    SET module_id = new_module_id
    WHERE course_id = c.course_id AND module_id IS NULL;
  END LOOP;
END $$;


-- Added automatic grants as per Supabase October 30 Data API changes
GRANT SELECT ON public.lms_modules TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.lms_modules TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.lms_modules TO service_role;

