-- ============================================================================
-- MIGRATION: Create Orders and Payment Settings for Direct Selling & Checkout
-- Jalankan skrip ini di SQL Editor Supabase Anda:
-- https://supabase.com/dashboard/project/vcdetvaxofphwdcsecos/sql
-- ============================================================================

-- 1. Table: Orders (Transaksi Pembelian Kursus & Produk Digital Langsung)
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice TEXT NOT NULL UNIQUE,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  buyer_name TEXT NOT NULL,
  buyer_email TEXT NOT NULL,
  buyer_whatsapp TEXT NOT NULL,
  item_type TEXT NOT NULL CHECK (item_type IN ('course', 'product', 'bundle')),
  item_id UUID NOT NULL,
  item_title TEXT NOT NULL,
  item_image_url TEXT,
  original_price NUMERIC DEFAULT 0,
  price NUMERIC NOT NULL DEFAULT 0,
  unique_code INTEGER DEFAULT 0,
  total_amount NUMERIC NOT NULL DEFAULT 0,
  payment_method TEXT DEFAULT 'manual_transfer',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'cancelled')),
  notes TEXT,
  affiliate_code TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  paid_at TIMESTAMPTZ
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_orders_invoice ON public.orders(invoice);
CREATE INDEX IF NOT EXISTS idx_orders_user_id ON public.orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_buyer_email ON public.orders(buyer_email);
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON public.orders(created_at DESC);

-- Enable RLS on orders
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if any
DROP POLICY IF EXISTS "Anyone can create order" ON public.orders;
DROP POLICY IF EXISTS "Users can view their own orders" ON public.orders;
DROP POLICY IF EXISTS "Admins have full access to orders" ON public.orders;

-- Policy 1: Anyone (including public / guests) can create an order at checkout
CREATE POLICY "Anyone can create order" ON public.orders
  FOR INSERT WITH CHECK (true);

-- Policy 2: Buyers can view their own orders (by user_id or matching email)
CREATE POLICY "Users can view their own orders" ON public.orders
  FOR SELECT USING (
    auth.uid() = user_id 
    OR (auth.jwt() ->> 'email') = buyer_email
    OR EXISTS (
      SELECT 1 FROM public.user_roles 
      WHERE user_roles.user_id = auth.uid() AND user_roles.role = 'admin'
    )
  );

-- Policy 3: Admin has full access to view, update status, and manage all orders
CREATE POLICY "Admins have full access to orders" ON public.orders
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.user_roles 
      WHERE user_roles.user_id = auth.uid() AND user_roles.role = 'admin'
    )
  );


-- 2. Table: Payment Settings (Rekening Bank Admin & Pengaturan Pembayaran)
CREATE TABLE IF NOT EXISTS public.payment_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bank_name TEXT NOT NULL DEFAULT 'BCA',
  bank_account_number TEXT NOT NULL DEFAULT '1234567890',
  bank_account_holder TEXT NOT NULL DEFAULT 'Husnul',
  qris_image_url TEXT,
  whatsapp_number TEXT NOT NULL DEFAULT '6288228511309',
  instructions TEXT DEFAULT 'Silakan transfer sesuai nominal total tagihan (termasuk 3 digit kode unik) agar konfirmasi dan verifikasi berjalan cepat.',
  is_active BOOLEAN NOT NULL DEFAULT true,
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS on payment_settings
ALTER TABLE public.payment_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can read payment settings" ON public.payment_settings;
DROP POLICY IF EXISTS "Admins can manage payment settings" ON public.payment_settings;

-- Policy: Anyone can read active payment settings (to display bank details on checkout)
CREATE POLICY "Anyone can read payment settings" ON public.payment_settings
  FOR SELECT USING (true);

-- Policy: Only admin can insert/update payment settings
CREATE POLICY "Admins can manage payment settings" ON public.payment_settings
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.user_roles 
      WHERE user_roles.user_id = auth.uid() AND user_roles.role = 'admin'
    )
  );

-- Seed default payment settings if table is empty
INSERT INTO public.payment_settings (
  bank_name,
  bank_account_number,
  bank_account_holder,
  whatsapp_number,
  instructions
)
SELECT 
  'BCA',
  '1234567890',
  'Husnul',
  '6288228511309',
  'Silakan transfer sesuai nominal total tagihan (termasuk 3 digit kode unik) agar verifikasi pembayaran berjalan cepat.'
WHERE NOT EXISTS (SELECT 1 FROM public.payment_settings);

-- 3. Ensure price and original_price columns in lms_courses
ALTER TABLE public.lms_courses ADD COLUMN IF NOT EXISTS price NUMERIC DEFAULT 0;
ALTER TABLE public.lms_courses ADD COLUMN IF NOT EXISTS original_price NUMERIC;
