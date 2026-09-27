
-- Create all tables first without policies

CREATE TABLE IF NOT EXISTS public.bonus_bundles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.bonus_bundle_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bundle_id uuid NOT NULL REFERENCES public.bonus_bundles(id) ON DELETE CASCADE,
  source_type text NOT NULL,
  source_id uuid NOT NULL,
  discount_percent numeric NOT NULL DEFAULT 100,
  discount_code text,
  custom_link text,
  order_index integer NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS public.bonus_bundle_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bundle_id uuid NOT NULL REFERENCES public.bonus_bundles(id) ON DELETE CASCADE,
  member_id uuid NOT NULL REFERENCES public.member_profiles(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(bundle_id, member_id)
);

-- Enable RLS
ALTER TABLE public.bonus_bundles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bonus_bundle_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bonus_bundle_members ENABLE ROW LEVEL SECURITY;

-- Policies for bonus_bundles (the member policy was created before bonus_bundle_members existed, so recreate)
DROP POLICY IF EXISTS "Members can view active bundles they belong to" ON public.bonus_bundles;

CREATE POLICY "Members can view active bundles they belong to"
  ON public.bonus_bundles FOR SELECT TO authenticated
  USING (
    is_active = true
    AND EXISTS (
      SELECT 1 FROM public.bonus_bundle_members bbm
      WHERE bbm.bundle_id = bonus_bundles.id
        AND bbm.member_id IN (
          SELECT mp.id FROM public.member_profiles mp WHERE mp.user_id = auth.uid()
        )
    )
  );

-- Trigger
CREATE TRIGGER update_bonus_bundles_updated_at
  BEFORE UPDATE ON public.bonus_bundles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();


-- Added automatic grants as per Supabase October 30 Data API changes
GRANT SELECT ON public.bonus_bundles TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.bonus_bundles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.bonus_bundles TO service_role;

GRANT SELECT ON public.bonus_bundle_items TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.bonus_bundle_items TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.bonus_bundle_items TO service_role;

GRANT SELECT ON public.bonus_bundle_members TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.bonus_bundle_members TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.bonus_bundle_members TO service_role;

