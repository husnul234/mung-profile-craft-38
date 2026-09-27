-- 1. PROGRAMS table
CREATE TABLE public.private_class_programs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  duration_minutes INTEGER NOT NULL DEFAULT 60,
  total_sessions INTEGER NOT NULL DEFAULT 1,
  price NUMERIC,
  is_active BOOLEAN NOT NULL DEFAULT true,
  order_index INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.private_class_programs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage private_class_programs"
ON public.private_class_programs FOR ALL
USING (is_admin(auth.uid()));

CREATE POLICY "Authenticated view active private_class_programs"
ON public.private_class_programs FOR SELECT
TO authenticated
USING (is_active = true);

CREATE TRIGGER update_private_class_programs_updated_at
BEFORE UPDATE ON public.private_class_programs
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 2. ENROLLMENTS table
CREATE TABLE public.private_class_enrollments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  member_id UUID NOT NULL REFERENCES public.member_profiles(id) ON DELETE CASCADE,
  program_id UUID NOT NULL REFERENCES public.private_class_programs(id) ON DELETE CASCADE,
  sessions_remaining INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'active',
  notes TEXT,
  enrolled_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_pce_member ON public.private_class_enrollments(member_id);
CREATE INDEX idx_pce_program ON public.private_class_enrollments(program_id);

ALTER TABLE public.private_class_enrollments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage private_class_enrollments"
ON public.private_class_enrollments FOR ALL
USING (is_admin(auth.uid()));

CREATE POLICY "Members view own enrollments"
ON public.private_class_enrollments FOR SELECT
TO authenticated
USING (member_id IN (SELECT id FROM public.member_profiles WHERE user_id = auth.uid()));

CREATE TRIGGER update_private_class_enrollments_updated_at
BEFORE UPDATE ON public.private_class_enrollments
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 3. SLOTS table
CREATE TABLE public.private_class_slots (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  program_id UUID REFERENCES public.private_class_programs(id) ON DELETE SET NULL,
  enrollment_id UUID REFERENCES public.private_class_enrollments(id) ON DELETE SET NULL,
  start_time TIMESTAMPTZ NOT NULL,
  end_time TIMESTAMPTZ NOT NULL,
  status TEXT NOT NULL DEFAULT 'available',
  student_id UUID REFERENCES public.member_profiles(id) ON DELETE SET NULL,
  meet_link TEXT,
  materials_url TEXT,
  notes TEXT,
  session_number INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_pcs_start_time ON public.private_class_slots(start_time);
CREATE INDEX idx_pcs_student ON public.private_class_slots(student_id);
CREATE INDEX idx_pcs_status ON public.private_class_slots(status);

ALTER TABLE public.private_class_slots ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage private_class_slots"
ON public.private_class_slots FOR ALL
USING (is_admin(auth.uid()));

CREATE POLICY "Members view available or own slots"
ON public.private_class_slots FOR SELECT
TO authenticated
USING (
  status = 'available'
  OR student_id IN (SELECT id FROM public.member_profiles WHERE user_id = auth.uid())
);

CREATE POLICY "Members can book available slots"
ON public.private_class_slots FOR UPDATE
TO authenticated
USING (status = 'available')
WITH CHECK (
  status = 'booked'
  AND student_id IN (SELECT id FROM public.member_profiles WHERE user_id = auth.uid())
);

CREATE TRIGGER update_private_class_slots_updated_at
BEFORE UPDATE ON public.private_class_slots
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 4. Trigger to auto adjust sessions_remaining
CREATE OR REPLACE FUNCTION public.handle_slot_booking_change()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- New booking: decrement
  IF TG_OP = 'UPDATE' AND OLD.status = 'available' AND NEW.status = 'booked' AND NEW.enrollment_id IS NOT NULL THEN
    UPDATE public.private_class_enrollments
    SET sessions_remaining = GREATEST(sessions_remaining - 1, 0)
    WHERE id = NEW.enrollment_id;
  END IF;

  -- Cancellation/release: increment back
  IF TG_OP = 'UPDATE' AND OLD.status = 'booked' AND NEW.status IN ('available', 'cancelled') AND OLD.enrollment_id IS NOT NULL THEN
    UPDATE public.private_class_enrollments
    SET sessions_remaining = sessions_remaining + 1
    WHERE id = OLD.enrollment_id;
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER private_class_slots_booking_change
AFTER UPDATE ON public.private_class_slots
FOR EACH ROW EXECUTE FUNCTION public.handle_slot_booking_change();

-- Added automatic grants as per Supabase October 30 Data API changes
GRANT SELECT ON public.private_class_programs TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.private_class_programs TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.private_class_programs TO service_role;

GRANT SELECT ON public.private_class_enrollments TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.private_class_enrollments TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.private_class_enrollments TO service_role;

GRANT SELECT ON public.private_class_slots TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.private_class_slots TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.private_class_slots TO service_role;

