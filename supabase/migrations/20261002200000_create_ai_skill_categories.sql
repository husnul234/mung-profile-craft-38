-- Migration: Create ai_skill_categories and map it to ai_skills
CREATE TABLE IF NOT EXISTS public.ai_skill_categories (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    name text NOT NULL,
    slug text NOT NULL UNIQUE,
    order_index integer DEFAULT 0 NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);

ALTER TABLE public.ai_skill_categories ENABLE ROW LEVEL SECURITY;

DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'ai_skill_categories' AND policyname = 'Public read ai_skill_categories') THEN
        CREATE POLICY "Public read ai_skill_categories" ON public.ai_skill_categories FOR SELECT USING (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'ai_skill_categories' AND policyname = 'Admin write ai_skill_categories') THEN
        CREATE POLICY "Admin write ai_skill_categories" ON public.ai_skill_categories FOR ALL TO authenticated 
        USING (auth.jwt() ->> 'role' = 'service_role' OR public.is_admin(auth.uid()));
    END IF;
END $$;

-- Insert base categories
INSERT INTO public.ai_skill_categories (name, slug, order_index) VALUES
  ('Perangkat Ajar', 'perangkat-ajar', 1),
  ('Media Pembelajaran Interaktif', 'mpi', 2),
  ('Asesmen & Penilaian', 'asesmen-penilaian', 3),
  ('Ide & Naskah Konten', 'ide-naskah-konten', 4),
  ('Visual & Desain', 'visual-desain', 5),
  ('Copywriting', 'copywriting', 6),
  ('Marketing & Lead Magnet', 'marketing-lead-magnet', 7),
  ('Website & Landing Page', 'website-landing-page', 8)
ON CONFLICT (slug) DO NOTHING;

-- Add column if not exists
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='ai_skills' AND column_name='skill_category_id') THEN
        ALTER TABLE public.ai_skills ADD COLUMN skill_category_id uuid REFERENCES public.ai_skill_categories(id) ON DELETE SET NULL;
    END IF;
END $$;
