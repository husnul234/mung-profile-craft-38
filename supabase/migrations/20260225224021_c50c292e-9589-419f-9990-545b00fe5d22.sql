CREATE TABLE public.free_apps (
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

ALTER TABLE public.free_apps ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can do everything on free_apps"
  ON public.free_apps FOR ALL
  USING (is_admin(auth.uid()));

CREATE POLICY "Public can view active free_apps"
  ON public.free_apps FOR SELECT
  USING (is_active = true);

CREATE TRIGGER update_free_apps_updated_at
  BEFORE UPDATE ON public.free_apps
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Added automatic grants as per Supabase October 30 Data API changes
GRANT SELECT ON public.free_apps TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.free_apps TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.free_apps TO service_role;

