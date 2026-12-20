-- ============================================================================
-- Voucher Member: kupon bertanda show_to_members tampil sebagai popup voucher
-- di halaman paket untuk member yang sudah login. Tamu tidak melihat kodenya.
-- Idempoten, aman dijalankan ulang. Kupon existing default false (tidak tampil).
-- Setelah Run: Admin -> Kupon & Voucher -> Edit kupon (mis. GASPRO60) ->
-- nyalakan toggle "Tampilkan sebagai Voucher Member" -> Simpan.
-- ============================================================================

ALTER TABLE public.coupons
  ADD COLUMN IF NOT EXISTS show_to_members BOOLEAN NOT NULL DEFAULT false;

-- Cek akhir: kolom_show_to_members_ada harus true.
SELECT EXISTS (
  SELECT 1 FROM information_schema.columns
  WHERE table_schema = 'public'
    AND table_name = 'coupons'
    AND column_name = 'show_to_members'
) AS kolom_show_to_members_ada;
