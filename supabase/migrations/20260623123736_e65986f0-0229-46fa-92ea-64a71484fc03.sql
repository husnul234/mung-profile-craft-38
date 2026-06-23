
ALTER TABLE public.lms_courses ADD COLUMN IF NOT EXISTS sale_url text;

DROP POLICY IF EXISTS "Members view enrolled courses" ON public.lms_courses;

CREATE POLICY "Approved members view active courses"
ON public.lms_courses
FOR SELECT
TO authenticated
USING (
  is_active = true AND EXISTS (
    SELECT 1 FROM public.member_profiles mp
    WHERE mp.user_id = auth.uid() AND mp.is_approved = true
  )
);
