
CREATE TABLE public.tutorials (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  title text NOT NULL,
  url text NOT NULL,
  duration text,
  platform text DEFAULT 'YouTube',
  thumbnail_url text,
  is_active boolean DEFAULT true,
  order_index integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE public.tutorials ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active tutorials"
  ON public.tutorials FOR SELECT
  USING (is_active = true);

CREATE POLICY "Admins can manage tutorials"
  ON public.tutorials FOR ALL
  USING (public.is_admin(auth.uid()));

INSERT INTO public.tutorials (title, url, duration, platform, order_index) VALUES
  ('Custom GPT Setup Guide', 'https://www.youtube.com/@miztergood4473', '10 min', 'YouTube', 0),
  ('Gemini Game Gen', 'https://www.youtube.com/@miztergood4473', '15 min', 'YouTube', 1);


-- Added automatic grants as per Supabase October 30 Data API changes
GRANT SELECT ON public.tutorials TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.tutorials TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.tutorials TO service_role;

