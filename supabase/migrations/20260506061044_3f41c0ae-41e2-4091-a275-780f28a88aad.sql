
CREATE TABLE public.affiliate_external_links (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  label TEXT NOT NULL,
  url TEXT NOT NULL,
  description TEXT,
  icon TEXT,
  order_index INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.affiliate_external_links ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage affiliate_external_links"
ON public.affiliate_external_links FOR ALL
USING (is_admin(auth.uid()));

CREATE POLICY "Authenticated view active affiliate_external_links"
ON public.affiliate_external_links FOR SELECT
TO authenticated
USING (is_active = true);

CREATE TRIGGER trg_affiliate_external_links_updated_at
BEFORE UPDATE ON public.affiliate_external_links
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


-- Added automatic grants as per Supabase October 30 Data API changes
GRANT SELECT ON public.affiliate_external_links TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.affiliate_external_links TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.affiliate_external_links TO service_role;

