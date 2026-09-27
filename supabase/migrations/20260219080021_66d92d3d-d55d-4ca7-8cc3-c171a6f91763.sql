
-- Create prompt_categories table
CREATE TABLE public.prompt_categories (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  order_index INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.prompt_categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view active prompt categories"
ON public.prompt_categories FOR SELECT
USING (is_active = true);

CREATE POLICY "Admins can do everything on prompt_categories"
ON public.prompt_categories FOR ALL
USING (is_admin(auth.uid()));

-- Create prompts table
CREATE TABLE public.prompts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  category_id UUID REFERENCES public.prompt_categories(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  tags TEXT[] DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'published',
  order_index INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.prompts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view published prompts"
ON public.prompts FOR SELECT
USING (is_active = true AND status = 'published');

CREATE POLICY "Admins can do everything on prompts"
ON public.prompts FOR ALL
USING (is_admin(auth.uid()));

-- Trigger for updated_at
CREATE TRIGGER update_prompts_updated_at
BEFORE UPDATE ON public.prompts
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Storage bucket for prompt images
INSERT INTO storage.buckets (id, name, public) VALUES ('prompt-images', 'prompt-images', true);

CREATE POLICY "Public can view prompt images"
ON storage.objects FOR SELECT
USING (bucket_id = 'prompt-images');

CREATE POLICY "Admins can upload prompt images"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'prompt-images' AND is_admin(auth.uid()));

CREATE POLICY "Admins can update prompt images"
ON storage.objects FOR UPDATE
USING (bucket_id = 'prompt-images' AND is_admin(auth.uid()));

CREATE POLICY "Admins can delete prompt images"
ON storage.objects FOR DELETE
USING (bucket_id = 'prompt-images' AND is_admin(auth.uid()));


-- Added automatic grants as per Supabase October 30 Data API changes
GRANT SELECT ON public.prompt_categories TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.prompt_categories TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.prompt_categories TO service_role;

GRANT SELECT ON public.prompts TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.prompts TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.prompts TO service_role;

