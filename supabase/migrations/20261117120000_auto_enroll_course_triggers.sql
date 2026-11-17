-- ============================================================================
-- MIGRATION: Auto-Enroll Kursus LMS Otomatis Saat Pembayaran Lunas
-- Jalankan skrip ini di SQL Editor Supabase Anda:
-- https://supabase.com/dashboard/project/vcdetvaxofphwdcsecos/sql
-- ============================================================================

-- 1. Pastikan unique constraint ada di lms_enrollments
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'lms_enrollments_user_id_course_id_key'
  ) AND NOT EXISTS (
    SELECT 1 FROM pg_indexes WHERE indexname = 'lms_enrollments_user_course_uniq'
  ) THEN
    ALTER TABLE public.lms_enrollments ADD CONSTRAINT lms_enrollments_user_id_course_id_key UNIQUE (user_id, course_id);
  END IF;
EXCEPTION
  WHEN OTHERS THEN
    NULL;
END $$;

-- 2. Trigger saat order diubah menjadi 'paid' atau dibuat baru berstatus 'paid'
CREATE OR REPLACE FUNCTION public.handle_order_course_auto_enroll()
RETURNS TRIGGER AS $$
DECLARE
  v_user_id UUID;
BEGIN
  -- Hanya berlaku jika status = 'paid' dan item_type = 'course'
  IF NEW.status = 'paid' AND NEW.item_type = 'course' AND NEW.item_id IS NOT NULL THEN
    
    -- Ambil user_id dari order jika ada, atau cari dari auth.users berdasarkan email
    IF NEW.user_id IS NOT NULL THEN
      v_user_id := NEW.user_id;
    ELSE
      SELECT id INTO v_user_id 
      FROM auth.users 
      WHERE LOWER(TRIM(email)) = LOWER(TRIM(NEW.buyer_email)) 
      LIMIT 1;
      
      IF v_user_id IS NOT NULL THEN
        NEW.user_id := v_user_id;
      END IF;
    END IF;

    -- Jika user terdaftar, daftarkan otomatis ke lms_enrollments
    IF v_user_id IS NOT NULL THEN
      INSERT INTO public.lms_enrollments (user_id, course_id)
      VALUES (v_user_id, NEW.item_id)
      ON CONFLICT (user_id, course_id) DO NOTHING;
    END IF;

  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_order_course_auto_enroll ON public.orders;
CREATE TRIGGER trg_order_course_auto_enroll
  BEFORE INSERT OR UPDATE ON public.orders
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_order_course_auto_enroll();


-- 3. Trigger saat member baru mendaftar (member_profiles)
-- Jika emailnya pernah membeli kursus dan sudah lunas sebelumnya, langsung buka akses kursus
CREATE OR REPLACE FUNCTION public.handle_new_member_auto_enroll()
RETURNS TRIGGER AS $$
DECLARE
  v_email TEXT;
  r RECORD;
BEGIN
  SELECT email INTO v_email FROM auth.users WHERE id = NEW.user_id LIMIT 1;
  
  IF v_email IS NOT NULL THEN
    FOR r IN 
      SELECT id, item_id FROM public.orders 
      WHERE LOWER(TRIM(buyer_email)) = LOWER(TRIM(v_email)) 
        AND status = 'paid' 
        AND item_type = 'course'
    LOOP
      INSERT INTO public.lms_enrollments (user_id, course_id)
      VALUES (NEW.user_id, r.item_id)
      ON CONFLICT (user_id, course_id) DO NOTHING;
      
      UPDATE public.orders SET user_id = NEW.user_id WHERE id = r.id AND user_id IS NULL;
    END LOOP;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_new_member_auto_enroll ON public.member_profiles;
CREATE TRIGGER trg_new_member_auto_enroll
  AFTER INSERT ON public.member_profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_member_auto_enroll();


-- 4. RPC untuk sinkronisasi manual langsung bagi member yang sedang login
CREATE OR REPLACE FUNCTION public.claim_my_paid_courses()
RETURNS json AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_email TEXT;
  r RECORD;
  v_count INTEGER := 0;
BEGIN
  IF v_user_id IS NULL THEN
    RETURN json_build_object('success', false, 'error', 'Not authenticated');
  END IF;

  SELECT email INTO v_email FROM auth.users WHERE id = v_user_id;

  FOR r IN 
    SELECT id, item_id FROM public.orders 
    WHERE (user_id = v_user_id OR (v_email IS NOT NULL AND LOWER(TRIM(buyer_email)) = LOWER(TRIM(v_email))))
      AND status = 'paid' 
      AND item_type = 'course'
  LOOP
    INSERT INTO public.lms_enrollments (user_id, course_id)
    VALUES (v_user_id, r.item_id)
    ON CONFLICT (user_id, course_id) DO NOTHING;

    UPDATE public.orders SET user_id = v_user_id WHERE id = r.id AND user_id IS NULL;
    v_count := v_count + 1;
  END LOOP;

  RETURN json_build_object('success', true, 'enrolled_count', v_count);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.claim_my_paid_courses() TO authenticated;
