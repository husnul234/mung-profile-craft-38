
CREATE TABLE public.workshops (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  link TEXT,
  button_text TEXT DEFAULT 'Selengkapnya',
  order_index INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.workshops ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view active workshops_table" ON public.workshops
  FOR SELECT USING (is_active = true);

CREATE POLICY "Admins can do everything on workshops_table" ON public.workshops
  FOR ALL USING (is_admin(auth.uid()));

CREATE TRIGGER update_workshops_updated_at
  BEFORE UPDATE ON public.workshops
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();


-- Added automatic grants as per Supabase October 30 Data API changes
GRANT SELECT ON public.workshops TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.workshops TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.workshops TO service_role;

