ALTER TABLE public.prompts ADD COLUMN preview_url TEXT DEFAULT NULL;
ALTER TABLE public.prompts ADD COLUMN preview_type TEXT NOT NULL DEFAULT 'image';