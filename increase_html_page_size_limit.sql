-- ============================================================================
-- SQL SCRIPT: PERBESAR BATAS UKURAN KONTEN HTML (member_html_pages)
-- Jalankan skrip ini di SQL Editor Dashboard Supabase Anda:
-- https://supabase.com/dashboard/project/vcdetvaxofphwdcsecos/sql
-- ============================================================================

-- 1. Hapus batasan check constraint ukuran lama (512 KB)
ALTER TABLE public.member_html_pages 
  DROP CONSTRAINT IF EXISTS html_size;

-- 2. Naikkan batasan menjadi 10 MB (10.485.760 karakter) agar leluasa menyimpan
--    landing page lengkap beserta gambar base64 / CSS framework bawaan
ALTER TABLE public.member_html_pages 
  ADD CONSTRAINT html_size CHECK (length(html_content) <= 10485760);

-- 3. Verifikasi batasan baru
SELECT conname, pg_get_constraintdef(c.oid)
FROM pg_constraint c
JOIN pg_namespace n ON n.oid = c.connamespace
WHERE conrelid = 'public.member_html_pages'::regclass
  AND conname = 'html_size';
