
# Tambah Info Rekening Bank di Profil Affiliate

## Ringkasan
Menambahkan kolom informasi rekening bank pada tabel `affiliate_profiles` dan membuat form pengaturan di halaman affiliate member agar admin tahu ke mana harus transfer komisi.

## Perubahan

### 1. Database Migration
Tambah 3 kolom baru di tabel `affiliate_profiles`:

| Kolom | Tipe | Keterangan |
|-------|------|------------|
| bank_name | text (nullable) | Nama bank (BCA, BRI, Mandiri, dll) |
| bank_account_number | text (nullable) | Nomor rekening |
| bank_account_name | text (nullable) | Nama pemilik rekening |

### 2. Update Halaman `MemberAffiliate.tsx`
Tambahkan section **"Informasi Rekening"** di bawah Link Referral Generator:
- Form dengan 3 field: Nama Bank, No. Rekening, Nama Pemilik Rekening
- Tombol "Simpan" untuk update data
- Data tersimpan langsung di `affiliate_profiles` (RLS sudah mengizinkan user update own row)

### 3. Update Hook `useAffiliate.ts`
Tambah mutation `useUpdateBankInfo` untuk update kolom bank di `affiliate_profiles`.

### 4. Update Admin `AdminAffiliateMembers.tsx`
Tampilkan info rekening di tabel daftar affiliate agar admin bisa lihat ke mana harus transfer.

### 5. Update Admin `AdminAffiliatePayouts.tsx`
Tampilkan info rekening affiliate saat admin mau bayar komisi.

## Ringkasan File

| File | Aksi |
|------|------|
| Migration SQL | Tambah 3 kolom bank di `affiliate_profiles` |
| `src/hooks/useAffiliate.ts` | Tambah mutation update bank info |
| `src/pages/MemberAffiliate.tsx` | Tambah form info rekening |
| `src/pages/AdminAffiliateMembers.tsx` | Tampilkan kolom rekening |
| `src/pages/AdminAffiliatePayouts.tsx` | Tampilkan info rekening saat bayar |
