-- ============================================
-- 1. PROGRAM MATERIALS (library per program)
-- ============================================
CREATE TABLE public.private_class_program_materials (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  program_id UUID NOT NULL REFERENCES public.private_class_programs(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  material_type TEXT NOT NULL DEFAULT 'file' CHECK (material_type IN ('file', 'link', 'text')),
  file_url TEXT,
  external_url TEXT,
  content TEXT,
  order_index INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_pcpm_program ON public.private_class_program_materials(program_id);
ALTER TABLE public.private_class_program_materials ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage program materials"
  ON public.private_class_program_materials FOR ALL
  USING (is_admin(auth.uid()));

CREATE POLICY "Enrolled members view program materials"
  ON public.private_class_program_materials FOR SELECT
  TO authenticated
  USING (
    is_active = true AND EXISTS (
      SELECT 1 FROM public.private_class_enrollments e
      JOIN public.member_profiles mp ON mp.id = e.member_id
      WHERE e.program_id = private_class_program_materials.program_id
        AND mp.user_id = auth.uid()
        AND e.status = 'active'
    )
  );

CREATE TRIGGER set_pcpm_updated BEFORE UPDATE ON public.private_class_program_materials
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============================================
-- 2. SLOT MATERIALS (lampiran per sesi)
-- ============================================
CREATE TABLE public.private_class_slot_materials (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  slot_id UUID NOT NULL REFERENCES public.private_class_slots(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  material_type TEXT NOT NULL DEFAULT 'file' CHECK (material_type IN ('file', 'link', 'text')),
  file_url TEXT,
  external_url TEXT,
  content TEXT,
  order_index INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_pcsm_slot ON public.private_class_slot_materials(slot_id);
ALTER TABLE public.private_class_slot_materials ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage slot materials"
  ON public.private_class_slot_materials FOR ALL
  USING (is_admin(auth.uid()));

CREATE POLICY "Slot owner views slot materials"
  ON public.private_class_slot_materials FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.private_class_slots s
      JOIN public.member_profiles mp ON mp.id = s.student_id
      WHERE s.id = private_class_slot_materials.slot_id
        AND mp.user_id = auth.uid()
    )
  );

CREATE TRIGGER set_pcsm_updated BEFORE UPDATE ON public.private_class_slot_materials
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============================================
-- 3. ASSIGNMENTS (tugas per enrollment)
-- ============================================
CREATE TABLE public.private_class_assignments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  enrollment_id UUID NOT NULL REFERENCES public.private_class_enrollments(id) ON DELETE CASCADE,
  slot_id UUID REFERENCES public.private_class_slots(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT,
  instructions_url TEXT,
  deadline TIMESTAMPTZ,
  max_score INTEGER NOT NULL DEFAULT 100,
  status TEXT NOT NULL DEFAULT 'assigned' CHECK (status IN ('assigned', 'submitted', 'accepted', 'rejected', 'revision_requested')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_pca_enrollment ON public.private_class_assignments(enrollment_id);
CREATE INDEX idx_pca_slot ON public.private_class_assignments(slot_id);
CREATE INDEX idx_pca_status ON public.private_class_assignments(status);
ALTER TABLE public.private_class_assignments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage assignments"
  ON public.private_class_assignments FOR ALL
  USING (is_admin(auth.uid()));

CREATE POLICY "Members view own assignments"
  ON public.private_class_assignments FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.private_class_enrollments e
      JOIN public.member_profiles mp ON mp.id = e.member_id
      WHERE e.id = private_class_assignments.enrollment_id
        AND mp.user_id = auth.uid()
    )
  );

-- members can update only the status to 'submitted' (handled by submission insert in app)
CREATE POLICY "Members update assignment status on submit"
  ON public.private_class_assignments FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.private_class_enrollments e
      JOIN public.member_profiles mp ON mp.id = e.member_id
      WHERE e.id = private_class_assignments.enrollment_id
        AND mp.user_id = auth.uid()
    )
  );

CREATE TRIGGER set_pca_updated BEFORE UPDATE ON public.private_class_assignments
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============================================
-- 4. SUBMISSIONS (riwayat pengumpulan)
-- ============================================
CREATE TABLE public.private_class_submissions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  assignment_id UUID NOT NULL REFERENCES public.private_class_assignments(id) ON DELETE CASCADE,
  submission_type TEXT NOT NULL DEFAULT 'file' CHECK (submission_type IN ('file', 'link', 'text')),
  file_url TEXT,
  external_url TEXT,
  content TEXT,
  version INTEGER NOT NULL DEFAULT 1,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_pcs_assignment ON public.private_class_submissions(assignment_id);
ALTER TABLE public.private_class_submissions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage submissions"
  ON public.private_class_submissions FOR ALL
  USING (is_admin(auth.uid()));

CREATE POLICY "Members view own submissions"
  ON public.private_class_submissions FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.private_class_assignments a
      JOIN public.private_class_enrollments e ON e.id = a.enrollment_id
      JOIN public.member_profiles mp ON mp.id = e.member_id
      WHERE a.id = private_class_submissions.assignment_id
        AND mp.user_id = auth.uid()
    )
  );

CREATE POLICY "Members insert own submissions"
  ON public.private_class_submissions FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.private_class_assignments a
      JOIN public.private_class_enrollments e ON e.id = a.enrollment_id
      JOIN public.member_profiles mp ON mp.id = e.member_id
      WHERE a.id = private_class_submissions.assignment_id
        AND mp.user_id = auth.uid()
    )
  );

-- ============================================
-- 5. REVIEWS (penilaian admin)
-- ============================================
CREATE TABLE public.private_class_assignment_reviews (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  assignment_id UUID NOT NULL REFERENCES public.private_class_assignments(id) ON DELETE CASCADE,
  submission_id UUID REFERENCES public.private_class_submissions(id) ON DELETE SET NULL,
  decision TEXT NOT NULL CHECK (decision IN ('accepted', 'rejected', 'revision_requested')),
  score INTEGER CHECK (score IS NULL OR (score >= 0 AND score <= 100)),
  feedback TEXT,
  reviewed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_pcar_assignment ON public.private_class_assignment_reviews(assignment_id);
ALTER TABLE public.private_class_assignment_reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage reviews"
  ON public.private_class_assignment_reviews FOR ALL
  USING (is_admin(auth.uid()));

CREATE POLICY "Members view own reviews"
  ON public.private_class_assignment_reviews FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.private_class_assignments a
      JOIN public.private_class_enrollments e ON e.id = a.enrollment_id
      JOIN public.member_profiles mp ON mp.id = e.member_id
      WHERE a.id = private_class_assignment_reviews.assignment_id
        AND mp.user_id = auth.uid()
    )
  );

-- ============================================
-- 6. PROGRESS HELPER FUNCTION
-- ============================================
CREATE OR REPLACE FUNCTION public.get_enrollment_progress(_enrollment_id UUID)
RETURNS TABLE(total INTEGER, accepted INTEGER, percent INTEGER)
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    COUNT(*)::INTEGER AS total,
    COUNT(*) FILTER (WHERE status = 'accepted')::INTEGER AS accepted,
    CASE WHEN COUNT(*) = 0 THEN 0
         ELSE ROUND((COUNT(*) FILTER (WHERE status = 'accepted'))::NUMERIC * 100 / COUNT(*))::INTEGER
    END AS percent
  FROM public.private_class_assignments
  WHERE enrollment_id = _enrollment_id;
$$;

-- ============================================
-- 7. STORAGE BUCKET
-- ============================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('private-class-materials', 'private-class-materials', true)
ON CONFLICT (id) DO NOTHING;

-- Public read (URL bisa di-share; akses real dikontrol app + RLS DB)
CREATE POLICY "Private class materials are publicly readable"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'private-class-materials');

-- Admin upload/update/delete apa saja
CREATE POLICY "Admins upload private class materials"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'private-class-materials' AND is_admin(auth.uid()));

CREATE POLICY "Admins update private class materials"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'private-class-materials' AND is_admin(auth.uid()));

CREATE POLICY "Admins delete private class materials"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'private-class-materials' AND is_admin(auth.uid()));

-- Members upload hanya ke folder submissions/
CREATE POLICY "Members upload to submissions folder"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'private-class-materials'
    AND (storage.foldername(name))[1] = 'submissions'
  );

-- Added automatic grants as per Supabase October 30 Data API changes
GRANT SELECT ON public.private_class_program_materials TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.private_class_program_materials TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.private_class_program_materials TO service_role;

GRANT SELECT ON public.private_class_slot_materials TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.private_class_slot_materials TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.private_class_slot_materials TO service_role;

GRANT SELECT ON public.private_class_assignments TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.private_class_assignments TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.private_class_assignments TO service_role;

GRANT SELECT ON public.private_class_submissions TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.private_class_submissions TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.private_class_submissions TO service_role;

GRANT SELECT ON public.private_class_assignment_reviews TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.private_class_assignment_reviews TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.private_class_assignment_reviews TO service_role;

