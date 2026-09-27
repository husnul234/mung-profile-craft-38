-- Migration: create_github_repos
-- Description: Tabel github_repos untuk membagikan repositori GitHub dengan 4-tier access control

DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'prompt_access_tier') THEN
    CREATE TYPE public.prompt_access_tier AS ENUM ('public','free','premium','vip');
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS public.github_repos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  repo_url text NOT NULL,
  demo_url text,
  language text,
  tech_stack text[] DEFAULT '{}'::text[],
  stars_count integer DEFAULT 0,
  order_index integer NOT NULL DEFAULT 0,
  is_active boolean DEFAULT true,
  access_tier public.prompt_access_tier NOT NULL DEFAULT 'public',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE public.github_repos ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins can do everything on github_repos" ON public.github_repos;
CREATE POLICY "Admins can do everything on github_repos"
  ON public.github_repos FOR ALL USING (public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "Public can view active github_repos" ON public.github_repos;
CREATE POLICY "Public can view active github_repos"
  ON public.github_repos FOR SELECT USING (is_active = true);

DROP TRIGGER IF EXISTS update_github_repos_updated_at ON public.github_repos;
CREATE TRIGGER update_github_repos_updated_at
  BEFORE UPDATE ON public.github_repos
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();


-- Added automatic grants as per Supabase October 30 Data API changes
GRANT SELECT ON public.github_repos TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.github_repos TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.github_repos TO service_role;

