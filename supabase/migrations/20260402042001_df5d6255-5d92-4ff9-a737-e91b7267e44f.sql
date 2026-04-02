
-- bonus_bundle_items policies (were created in first failed migration, need to verify/recreate)
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Admins can do everything on bonus_bundle_items' AND tablename = 'bonus_bundle_items') THEN
    CREATE POLICY "Admins can do everything on bonus_bundle_items"
      ON public.bonus_bundle_items FOR ALL TO public
      USING (is_admin(auth.uid()));
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Members can view items of their active bundles' AND tablename = 'bonus_bundle_items') THEN
    CREATE POLICY "Members can view items of their active bundles"
      ON public.bonus_bundle_items FOR SELECT TO authenticated
      USING (
        EXISTS (
          SELECT 1 FROM public.bonus_bundles bb
          JOIN public.bonus_bundle_members bbm ON bbm.bundle_id = bb.id
          WHERE bb.id = bonus_bundle_items.bundle_id
            AND bb.is_active = true
            AND bbm.member_id IN (
              SELECT mp.id FROM public.member_profiles mp WHERE mp.user_id = auth.uid()
            )
        )
      );
  END IF;
END $$;

-- bonus_bundle_members policies
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Admins can do everything on bonus_bundle_members' AND tablename = 'bonus_bundle_members') THEN
    CREATE POLICY "Admins can do everything on bonus_bundle_members"
      ON public.bonus_bundle_members FOR ALL TO public
      USING (is_admin(auth.uid()));
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Members can view own bundle memberships' AND tablename = 'bonus_bundle_members') THEN
    CREATE POLICY "Members can view own bundle memberships"
      ON public.bonus_bundle_members FOR SELECT TO authenticated
      USING (
        member_id IN (
          SELECT mp.id FROM public.member_profiles mp WHERE mp.user_id = auth.uid()
        )
      );
  END IF;
END $$;
