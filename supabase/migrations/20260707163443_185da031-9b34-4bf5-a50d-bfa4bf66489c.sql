ALTER TABLE public.tutorials ADD COLUMN IF NOT EXISTS access_tier prompt_access_tier NOT NULL DEFAULT 'public';
ALTER TABLE public.custom_gpts ADD COLUMN IF NOT EXISTS access_tier prompt_access_tier NOT NULL DEFAULT 'public';
ALTER TABLE public.free_apps ADD COLUMN IF NOT EXISTS access_tier prompt_access_tier NOT NULL DEFAULT 'public';
ALTER TABLE public.other_resources ADD COLUMN IF NOT EXISTS access_tier prompt_access_tier NOT NULL DEFAULT 'public';