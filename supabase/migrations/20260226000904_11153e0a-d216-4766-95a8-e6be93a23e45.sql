CREATE TABLE public.portfolios (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  url text,
  image_url text,
  category text NOT NULL DEFAULT 'personal',
  type text NOT NULL DEFAULT 'other',
  tags text[] DEFAULT '{}',
  is_featured boolean DEFAULT false,
  order_index integer NOT NULL DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE public.portfolios ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can do everything on portfolios"
  ON public.portfolios FOR ALL
  USING (is_admin(auth.uid()));

CREATE POLICY "Public can view active portfolios"
  ON public.portfolios FOR SELECT
  USING (is_active = true);

CREATE TRIGGER update_portfolios_updated_at
  BEFORE UPDATE ON public.portfolios
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Added automatic grants as per Supabase October 30 Data API changes
GRANT SELECT ON public.portfolios TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.portfolios TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.portfolios TO service_role;

