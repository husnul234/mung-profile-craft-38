
-- 1. claude_skills table
CREATE TABLE IF NOT EXISTS public.claude_skills (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id uuid REFERENCES public.prompt_categories(id) ON DELETE SET NULL,
  title text NOT NULL,
  description text,
  skill_content text NOT NULL,
  use_case text,
  tags text[] NOT NULL DEFAULT '{}',
  status text NOT NULL DEFAULT 'published',
  order_index integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  image_url text,
  segment text,
  is_auto_generated boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.claude_skills TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.claude_skills TO authenticated;
GRANT ALL ON public.claude_skills TO service_role;

ALTER TABLE public.claude_skills ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read claude_skills"
  ON public.claude_skills FOR SELECT
  USING (true);

CREATE POLICY "Admin insert claude_skills"
  ON public.claude_skills FOR INSERT TO authenticated
  WITH CHECK (public.is_admin(auth.uid()));

CREATE POLICY "Admin update claude_skills"
  ON public.claude_skills FOR UPDATE TO authenticated
  USING (public.is_admin(auth.uid()))
  WITH CHECK (public.is_admin(auth.uid()));

CREATE POLICY "Admin delete claude_skills"
  ON public.claude_skills FOR DELETE TO authenticated
  USING (public.is_admin(auth.uid()));

CREATE TRIGGER trg_claude_skills_updated_at
  BEFORE UPDATE ON public.claude_skills
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 2. auto_prompt_topics: add content_type
ALTER TABLE public.auto_prompt_topics
  ADD COLUMN IF NOT EXISTS content_type text NOT NULL DEFAULT 'prompt'
  CHECK (content_type IN ('prompt', 'skill'));

-- 3. auto_prompt_logs: add skill_id + content_type
ALTER TABLE public.auto_prompt_logs
  ADD COLUMN IF NOT EXISTS skill_id uuid REFERENCES public.claude_skills(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS content_type text DEFAULT 'prompt';

-- 4. Seed: tandai 1 topik per segmen jadi 'skill' (yang paling lama belum dipakai)
WITH ranked AS (
  SELECT id, segment,
    ROW_NUMBER() OVER (PARTITION BY segment ORDER BY COALESCE(last_used_at, '1970-01-01'), created_at) AS rn
  FROM public.auto_prompt_topics
  WHERE is_active = true
)
UPDATE public.auto_prompt_topics t
SET content_type = 'skill'
FROM ranked r
WHERE t.id = r.id AND r.rn = 1;
