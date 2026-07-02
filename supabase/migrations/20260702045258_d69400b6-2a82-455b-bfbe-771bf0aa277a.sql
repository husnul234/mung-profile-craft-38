
CREATE TABLE public.member_html_pages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  slug text NOT NULL UNIQUE,
  title text NOT NULL DEFAULT 'Untitled Page',
  html_content text NOT NULL DEFAULT '<!DOCTYPE html><html><head><meta charset="utf-8"><title>New Page</title></head><body><h1>Hello World</h1></body></html>',
  is_published boolean NOT NULL DEFAULT false,
  published_at timestamptz,
  view_count integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT slug_format CHECK (slug ~ '^[a-z0-9][a-z0-9-]{2,60}$'),
  CONSTRAINT html_size CHECK (length(html_content) <= 524288)
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.member_html_pages TO authenticated;
GRANT SELECT ON public.member_html_pages TO anon;
GRANT ALL ON public.member_html_pages TO service_role;

ALTER TABLE public.member_html_pages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owners manage their own pages"
  ON public.member_html_pages FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Anyone can view published pages"
  ON public.member_html_pages FOR SELECT
  TO anon, authenticated
  USING (is_published = true);

CREATE POLICY "Admins can view all pages"
  ON public.member_html_pages FOR SELECT
  TO authenticated
  USING (public.is_admin(auth.uid()));

CREATE POLICY "Admins can update all pages"
  ON public.member_html_pages FOR UPDATE
  TO authenticated
  USING (public.is_admin(auth.uid()));

CREATE INDEX idx_member_html_pages_user ON public.member_html_pages(user_id);
CREATE INDEX idx_member_html_pages_slug ON public.member_html_pages(slug) WHERE is_published = true;

CREATE TRIGGER update_member_html_pages_updated_at
  BEFORE UPDATE ON public.member_html_pages
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Tier-based limit enforcement
CREATE OR REPLACE FUNCTION public.enforce_html_page_limit()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  user_tier member_tier;
  current_count integer;
  max_allowed integer;
BEGIN
  SELECT tier INTO user_tier FROM public.member_profiles
    WHERE user_id = NEW.user_id AND is_approved = true LIMIT 1;

  IF user_tier IS NULL THEN
    RAISE EXCEPTION 'Member profile not found or not approved';
  END IF;

  max_allowed := CASE user_tier
    WHEN 'free' THEN 1
    WHEN 'premium' THEN 5
    WHEN 'vip' THEN 999999
  END;

  SELECT COUNT(*) INTO current_count FROM public.member_html_pages WHERE user_id = NEW.user_id;

  IF current_count >= max_allowed THEN
    RAISE EXCEPTION 'Page limit reached for your tier (%). Upgrade to create more pages.', user_tier;
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_enforce_html_page_limit
  BEFORE INSERT ON public.member_html_pages
  FOR EACH ROW EXECUTE FUNCTION public.enforce_html_page_limit();

-- Auto-set published_at
CREATE OR REPLACE FUNCTION public.set_published_at()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.is_published = true AND (OLD.is_published = false OR OLD.published_at IS NULL) THEN
    NEW.published_at := now();
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_set_published_at
  BEFORE UPDATE ON public.member_html_pages
  FOR EACH ROW EXECUTE FUNCTION public.set_published_at();
