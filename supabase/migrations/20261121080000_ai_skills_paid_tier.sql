-- ============================================================================
-- MIGRATION: AI Skills Paid Tier — Field Harga, Media, Deskripsi Penjualan
-- ============================================================================

-- 1. Tambah nilai 'paid' ke enum prompt_access_tier (jika masih digunakan di tempat lain)
ALTER TYPE public.prompt_access_tier ADD VALUE IF NOT EXISTS 'paid';

-- 2. Ubah tipe kolom access_tier pada tabel ai_skills menjadi TEXT agar fleksibel
--    dan tidak terkena error: invalid input value for enum prompt_access_tier: "paid"
ALTER TABLE public.ai_skills ALTER COLUMN access_tier TYPE text USING access_tier::text;
ALTER TABLE public.ai_skills ALTER COLUMN access_tier SET DEFAULT 'public';

-- 3. Tambah kolom baru ke tabel ai_skills
ALTER TABLE public.ai_skills
  ADD COLUMN IF NOT EXISTS price             NUMERIC         DEFAULT 0,
  ADD COLUMN IF NOT EXISTS original_price    NUMERIC,
  ADD COLUMN IF NOT EXISTS gallery_images    JSONB           DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS video_url         TEXT,
  ADD COLUMN IF NOT EXISTS bonus_file_url    TEXT,
  ADD COLUMN IF NOT EXISTS tagline           TEXT,
  ADD COLUMN IF NOT EXISTS long_description  TEXT,
  ADD COLUMN IF NOT EXISTS for_whom          TEXT[],
  ADD COLUMN IF NOT EXISTS what_you_get      TEXT[],
  ADD COLUMN IF NOT EXISTS how_to_use        TEXT,
  ADD COLUMN IF NOT EXISTS total_sales       INTEGER         DEFAULT 0,
  ADD COLUMN IF NOT EXISTS is_featured       BOOLEAN         DEFAULT false;

-- 4. Update CHECK constraint pada tabel orders agar menerima item_type = 'skill'
-- Drop constraint lama dulu
ALTER TABLE public.orders DROP CONSTRAINT IF EXISTS orders_item_type_check;
ALTER TABLE public.orders
  ADD CONSTRAINT orders_item_type_check
  CHECK (item_type IN ('course', 'product', 'bundle', 'skill'));

-- 5. Tambah kolom discount_amount ke orders (jika belum ada)
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS discount_amount NUMERIC DEFAULT 0;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS coupon_code TEXT;

-- 6. Index untuk performa query skill berbayar
CREATE INDEX IF NOT EXISTS idx_ai_skills_access_tier  ON public.ai_skills(access_tier);
CREATE INDEX IF NOT EXISTS idx_ai_skills_price        ON public.ai_skills(price);
CREATE INDEX IF NOT EXISTS idx_ai_skills_is_featured  ON public.ai_skills(is_featured);
CREATE INDEX IF NOT EXISTS idx_orders_item_type_skill ON public.orders(item_id) WHERE item_type = 'skill';
