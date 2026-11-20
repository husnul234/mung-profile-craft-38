-- ============================================================================
-- MIGRATION: Fix Security Vulnerabilities on Orders & Checkout (OWASP Hardening)
-- ============================================================================

-- 1. Pastikan Row Level Security aktif pada tabel orders
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

-- 2. Hapus seluruh policy lama yang terlalu longgar
DROP POLICY IF EXISTS "Anyone can create order" ON public.orders;
DROP POLICY IF EXISTS "Users can view their own orders" ON public.orders;
DROP POLICY IF EXISTS "Admins have full access to orders" ON public.orders;
DROP POLICY IF EXISTS "Admins can view all orders" ON public.orders;
DROP POLICY IF EXISTS "Users can view their own orders only" ON public.orders;
DROP POLICY IF EXISTS "Public checkout can only create pending orders" ON public.orders;
DROP POLICY IF EXISTS "Guests can only view single order by exact invoice" ON public.orders;

-- 3. Policy Admin: Admin memiliki akses penuh (SELECT, INSERT, UPDATE, DELETE)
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

-- 4. Policy Member Terdaftar (Authenticated): HANYA bisa membaca pesanannya sendiri
CREATE POLICY "Users can view their own orders only" ON public.orders
  FOR SELECT TO authenticated
  USING (
    user_id = auth.uid() 
    OR (
      buyer_email IS NOT NULL 
      AND LOWER(TRIM(buyer_email)) = LOWER(TRIM(auth.jwt() ->> 'email'))
    )
  );

-- 5. Policy Publik / Anon: TIDAK BISA membaca isi tabel orders (mencegah scraping nomor WA / nama pembeli)
CREATE POLICY "Block public anon read orders" ON public.orders
  FOR SELECT TO anon
  USING (false);

-- 6. Policy Insert Checkout:
-- Siapapun (publik/guest/member) boleh checkout, TETAPI status WAJIB 'pending'!
-- Mencegah penyerang menyuntikkan status 'paid' untuk mendapatkan kursus gratis tanpa bayar.
-- Pengecualian hanya untuk produk 100% gratis (total_amount = 0 dan price = 0).
CREATE POLICY "Public checkout can only create pending orders" ON public.orders
  FOR INSERT TO anon, authenticated
  WITH CHECK (
    (status = 'pending')
    OR (status = 'paid' AND total_amount = 0 AND price = 0)
  );

-- 7. Batasi privilege level database
REVOKE UPDATE, DELETE ON public.orders FROM anon;
REVOKE UPDATE, DELETE ON public.orders FROM authenticated;
GRANT ALL ON public.orders TO service_role;
GRANT SELECT, INSERT ON public.orders TO authenticated;
GRANT INSERT ON public.orders TO anon;
