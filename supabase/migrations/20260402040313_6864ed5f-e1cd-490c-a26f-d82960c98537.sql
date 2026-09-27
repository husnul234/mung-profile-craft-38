
-- Create member_bonuses table
CREATE TABLE public.member_bonuses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source_type text NOT NULL CHECK (source_type IN ('product', 'app')),
  source_id uuid NOT NULL,
  min_tier public.member_tier NOT NULL DEFAULT 'free',
  discount_percent numeric NOT NULL DEFAULT 100 CHECK (discount_percent >= 0 AND discount_percent <= 100),
  discount_code text,
  custom_link text,
  is_active boolean NOT NULL DEFAULT true,
  order_index integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.member_bonuses ENABLE ROW LEVEL SECURITY;

-- Admin full access
CREATE POLICY "Admins can do everything on member_bonuses"
  ON public.member_bonuses FOR ALL
  USING (public.is_admin(auth.uid()));

-- Authenticated members can view active bonuses
CREATE POLICY "Members can view active bonuses"
  ON public.member_bonuses FOR SELECT
  TO authenticated
  USING (is_active = true);

-- Updated_at trigger
CREATE TRIGGER update_member_bonuses_updated_at
  BEFORE UPDATE ON public.member_bonuses
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


-- Added automatic grants as per Supabase October 30 Data API changes
GRANT SELECT ON public.member_bonuses TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.member_bonuses TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.member_bonuses TO service_role;

