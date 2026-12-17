-- ============================================================================
-- MIGRATION: Kupon & Voucher bisa diterapkan untuk Paket Produk (bundle)
-- Idempoten, aman dijalankan ulang. Kupon existing tidak berubah perilakunya,
-- selain kupon Global ('all') kini juga berlaku di checkout paket produk.
-- ============================================================================

-- Kolom target spesifik (bila tabel kupon lama belum memilikinya)
ALTER TABLE public.coupons ADD COLUMN IF NOT EXISTS specific_item_id UUID;
ALTER TABLE public.coupons ADD COLUMN IF NOT EXISTS specific_item_name TEXT;

-- Izinkan nilai target 'bundle' (Paket Produk) dan 'skill'
ALTER TABLE public.coupons DROP CONSTRAINT IF EXISTS coupons_applicable_to_check;
ALTER TABLE public.coupons ADD CONSTRAINT coupons_applicable_to_check
  CHECK (applicable_to IN ('all', 'course', 'product', 'bundle', 'skill'));

-- Kolom kupon di orders (bila belum ada)
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS coupon_code TEXT;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS discount_amount NUMERIC DEFAULT 0;
