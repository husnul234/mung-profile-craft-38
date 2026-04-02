CREATE POLICY "Admins can do everything on bonus_bundles"
  ON public.bonus_bundles FOR ALL
  USING (public.is_admin(auth.uid()));