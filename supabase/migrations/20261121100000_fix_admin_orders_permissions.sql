-- ============================================================================
-- MIGRATION: Fix Admin Permissions on Orders & Add admin_approve_order RPC
-- ============================================================================

GRANT SELECT, INSERT, UPDATE, DELETE ON public.orders TO authenticated;
GRANT INSERT ON public.orders TO anon;
GRANT ALL ON public.orders TO service_role;

ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins have full access to orders" ON public.orders;
CREATE POLICY "Admins have full access to orders" ON public.orders
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles 
      WHERE user_roles.user_id = auth.uid() AND user_roles.role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.user_roles 
      WHERE user_roles.user_id = auth.uid() AND user_roles.role = 'admin'
    )
  );

DROP POLICY IF EXISTS "Users can view their own orders only" ON public.orders;
CREATE POLICY "Users can view their own orders only" ON public.orders
  FOR SELECT TO authenticated
  USING (
    user_id = auth.uid() 
    OR (
      buyer_email IS NOT NULL 
      AND LOWER(TRIM(buyer_email)) = LOWER(TRIM(auth.jwt() ->> 'email'))
    )
  );

DROP POLICY IF EXISTS "Block public anon read orders" ON public.orders;
CREATE POLICY "Block public anon read orders" ON public.orders
  FOR SELECT TO anon
  USING (false);

DROP POLICY IF EXISTS "Public checkout can only create pending orders" ON public.orders;
CREATE POLICY "Public checkout can only create pending orders" ON public.orders
  FOR INSERT TO anon, authenticated
  WITH CHECK (
    (status = 'pending')
    OR (status = 'paid' AND total_amount = 0 AND price = 0)
  );

CREATE OR REPLACE FUNCTION public.admin_approve_order(p_order_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_caller UUID := auth.uid();
  v_is_admin BOOLEAN;
  v_order RECORD;
  v_user_id UUID;
BEGIN
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles 
    WHERE user_roles.user_id = v_caller AND user_roles.role = 'admin'
  ) INTO v_is_admin;

  IF NOT v_is_admin THEN
    RAISE EXCEPTION 'Akses ditolak: Hanya admin yang dapat menyetujui pesanan';
  END IF;

  SELECT * INTO v_order FROM public.orders WHERE id = p_order_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Pesanan tidak ditemukan';
  END IF;

  v_user_id := v_order.user_id;
  IF v_user_id IS NULL AND v_order.buyer_email IS NOT NULL THEN
    SELECT id INTO v_user_id 
    FROM auth.users 
    WHERE LOWER(TRIM(email)) = LOWER(TRIM(v_order.buyer_email)) 
    LIMIT 1;
  END IF;

  UPDATE public.orders
  SET 
    status = 'paid',
    paid_at = COALESCE(paid_at, now()),
    updated_at = now(),
    user_id = COALESCE(v_user_id, user_id)
  WHERE id = p_order_id;

  IF v_order.item_type = 'course' AND v_order.item_id IS NOT NULL AND v_user_id IS NOT NULL THEN
    INSERT INTO public.lms_enrollments (user_id, course_id)
    VALUES (v_user_id, v_order.item_id)
    ON CONFLICT (user_id, course_id) DO NOTHING;
  END IF;

  RETURN jsonb_build_object(
    'success', true,
    'order_id', p_order_id,
    'status', 'paid',
    'user_id', v_user_id
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.admin_approve_order(UUID) TO authenticated;
