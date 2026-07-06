
DO $$ BEGIN
  CREATE TYPE public.prompt_access_tier AS ENUM ('public','free','premium','vip');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

ALTER TABLE public.prompts
  ADD COLUMN IF NOT EXISTS access_tier public.prompt_access_tier NOT NULL DEFAULT 'public';

CREATE INDEX IF NOT EXISTS idx_prompts_access_tier ON public.prompts(access_tier);
