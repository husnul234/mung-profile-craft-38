-- 1. Rename table claude_skills to ai_skills
ALTER TABLE public.claude_skills RENAME TO ai_skills;

-- 2. Rename foreign key constraints if needed (optional but good practice)
-- Usually PostgreSQL keeps track of the internal OID, but it's good to rename explicit ones if any
ALTER TABLE public.ai_skills RENAME CONSTRAINT claude_skills_pkey TO ai_skills_pkey;

-- 3. Update foreign key in auto_prompt_logs
-- Drop old constraint and add new one
ALTER TABLE public.auto_prompt_logs DROP CONSTRAINT IF EXISTS auto_prompt_logs_skill_id_fkey;
ALTER TABLE public.auto_prompt_logs
  ADD CONSTRAINT auto_prompt_logs_skill_id_fkey
  FOREIGN KEY (skill_id) REFERENCES public.ai_skills(id) ON DELETE SET NULL;

-- 4. Add new columns to ai_skills
ALTER TABLE public.ai_skills
  ADD COLUMN IF NOT EXISTS url text,
  ADD COLUMN IF NOT EXISTS access_tier public.prompt_access_tier NOT NULL DEFAULT 'public';

-- 5. Make skill_content nullable because CustomGPTs might only have URLs
ALTER TABLE public.ai_skills ALTER COLUMN skill_content DROP NOT NULL;

-- 6. Migrate data from custom_gpts to ai_skills
INSERT INTO public.ai_skills (
  id,
  title,
  description,
  skill_content,
  url,
  image_url,
  order_index,
  is_active,
  access_tier,
  created_at,
  updated_at,
  status
)
SELECT
  id,
  title,
  description,
  NULL AS skill_content,
  url,
  image_url,
  order_index,
  is_active,
  access_tier,
  created_at,
  updated_at,
  'published' AS status
FROM public.custom_gpts;

-- 7. Update RLS Policies
-- First drop existing policies on ai_skills (formerly claude_skills)
DROP POLICY IF EXISTS "Public read claude_skills" ON public.ai_skills;
DROP POLICY IF EXISTS "Admin insert claude_skills" ON public.ai_skills;
DROP POLICY IF EXISTS "Admin update claude_skills" ON public.ai_skills;
DROP POLICY IF EXISTS "Admin delete claude_skills" ON public.ai_skills;

-- Create new policies
CREATE POLICY "Public read ai_skills"
  ON public.ai_skills FOR SELECT
  USING (true);

CREATE POLICY "Admin insert ai_skills"
  ON public.ai_skills FOR INSERT TO authenticated
  WITH CHECK (is_admin(auth.uid()));

CREATE POLICY "Admin update ai_skills"
  ON public.ai_skills FOR UPDATE TO authenticated
  USING (is_admin(auth.uid()));

CREATE POLICY "Admin delete ai_skills"
  ON public.ai_skills FOR DELETE TO authenticated
  USING (is_admin(auth.uid()));

-- 8. Drop custom_gpts table
DROP TABLE IF EXISTS public.custom_gpts;
