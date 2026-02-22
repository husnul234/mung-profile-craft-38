
ALTER TABLE public.analytics_views ADD COLUMN IF NOT EXISTS user_agent text;
ALTER TABLE public.analytics_views ADD COLUMN IF NOT EXISTS referrer text;
