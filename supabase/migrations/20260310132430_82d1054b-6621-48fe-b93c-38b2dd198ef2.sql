
-- affiliate_contests table
CREATE TABLE public.affiliate_contests (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title text NOT NULL,
  description text,
  start_date timestamp with time zone NOT NULL,
  end_date timestamp with time zone NOT NULL,
  daily_bonus jsonb NOT NULL DEFAULT '[]'::jsonb,
  final_bonus jsonb NOT NULL DEFAULT '[]'::jsonb,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.affiliate_contests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can do everything on affiliate_contests"
  ON public.affiliate_contests FOR ALL
  USING (public.is_admin(auth.uid()));

CREATE POLICY "Authenticated can view active contests"
  ON public.affiliate_contests FOR SELECT
  TO authenticated
  USING (is_active = true);

-- affiliate_contest_products table (many-to-many)
CREATE TABLE public.affiliate_contest_products (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  contest_id uuid NOT NULL REFERENCES public.affiliate_contests(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  UNIQUE(contest_id, product_id)
);

ALTER TABLE public.affiliate_contest_products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can do everything on affiliate_contest_products"
  ON public.affiliate_contest_products FOR ALL
  USING (public.is_admin(auth.uid()));

CREATE POLICY "Authenticated can view contest products"
  ON public.affiliate_contest_products FOR SELECT
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.affiliate_contests ac
    WHERE ac.id = affiliate_contest_products.contest_id AND ac.is_active = true
  ));


-- Added automatic grants as per Supabase October 30 Data API changes
GRANT SELECT ON public.affiliate_contests TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.affiliate_contests TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.affiliate_contests TO service_role;

GRANT SELECT ON public.affiliate_contest_products TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.affiliate_contest_products TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.affiliate_contest_products TO service_role;

