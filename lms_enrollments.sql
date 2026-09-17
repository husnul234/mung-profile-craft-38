-- Create lms_enrollments table
CREATE TABLE IF NOT EXISTS public.lms_enrollments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    course_id UUID NOT NULL REFERENCES public.lms_courses(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    enrolled_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    expires_at TIMESTAMP WITH TIME ZONE,
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'revoked', 'expired')),
    UNIQUE(course_id, user_id)
);

-- Enable RLS
ALTER TABLE public.lms_enrollments ENABLE ROW LEVEL SECURITY;

-- Policies for lms_enrollments
CREATE POLICY "Admin can manage all enrollments"
    ON public.lms_enrollments
    FOR ALL
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM user_roles
            WHERE user_roles.user_id = auth.uid()
            AND user_roles.role = 'admin'
        )
    );

CREATE POLICY "Users can view their own enrollments"
    ON public.lms_enrollments
    FOR SELECT
    TO authenticated
    USING (auth.uid() = user_id);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_lms_enrollments_course_id ON public.lms_enrollments(course_id);
CREATE INDEX IF NOT EXISTS idx_lms_enrollments_user_id ON public.lms_enrollments(user_id);
