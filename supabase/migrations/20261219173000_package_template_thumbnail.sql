-- ============================================================================
-- MIGRATION: Thumbnail Bonus Template & Source Code
-- Jalankan sekali di SQL Editor Supabase. Idempoten: aman dijalankan ulang.
-- Menambah kolom thumbnail_url ke package_templates. RLS tidak berubah:
-- baris template (termasuk URL thumbnail) hanya terbaca admin dan pemilik
-- paket. Gambar yang diunggah ke storage publik bisa dibuka siapa pun yang
-- tahu URL-nya, jadi jangan taruh data sensitif di gambar thumbnail.
-- ============================================================================

alter table public.package_templates
  add column if not exists thumbnail_url text;

comment on column public.package_templates.thumbnail_url is
  'URL gambar thumbnail 16:9 kartu template (ideal 1280x720). Null = placeholder.';

-- Cek akhir: harus true
select exists (
  select 1 from information_schema.columns
  where table_schema = 'public'
    and table_name = 'package_templates'
    and column_name = 'thumbnail_url'
) as kolom_thumbnail_ada;
