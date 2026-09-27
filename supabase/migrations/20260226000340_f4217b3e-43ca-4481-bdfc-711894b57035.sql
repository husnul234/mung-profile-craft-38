
-- Tabel custom_gpts
CREATE TABLE public.custom_gpts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  url text NOT NULL,
  image_url text,
  order_index integer NOT NULL DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);
ALTER TABLE public.custom_gpts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can do everything on custom_gpts"
  ON public.custom_gpts FOR ALL USING (is_admin(auth.uid()));
CREATE POLICY "Public can view active custom_gpts"
  ON public.custom_gpts FOR SELECT USING (is_active = true);
CREATE TRIGGER update_custom_gpts_updated_at
  BEFORE UPDATE ON public.custom_gpts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Tabel other_resources
CREATE TABLE public.other_resources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  url text NOT NULL,
  image_url text,
  order_index integer NOT NULL DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);
ALTER TABLE public.other_resources ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can do everything on other_resources"
  ON public.other_resources FOR ALL USING (is_admin(auth.uid()));
CREATE POLICY "Public can view active other_resources"
  ON public.other_resources FOR SELECT USING (is_active = true);
CREATE TRIGGER update_other_resources_updated_at
  BEFORE UPDATE ON public.other_resources
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();


-- Added automatic grants as per Supabase October 30 Data API changes
GRANT SELECT ON public.custom_gpts TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.custom_gpts TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.custom_gpts TO service_role;

GRANT SELECT ON public.other_resources TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.other_resources TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.other_resources TO service_role;

