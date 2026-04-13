CREATE TABLE public.bonus_text_contents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bonus_type text NOT NULL,
  bonus_id uuid NOT NULL,
  title text NOT NULL,
  content text NOT NULL,
  order_index integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.bonus_text_contents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin full access on bonus_text_contents"
  ON public.bonus_text_contents
  FOR ALL TO authenticated
  USING (public.is_admin(auth.uid()));

CREATE POLICY "Authenticated can read bonus_text_contents"
  ON public.bonus_text_contents
  FOR SELECT TO authenticated
  USING (true);