

# Fix: Affiliate Profile untuk Semua Member (Lama & Baru)

## Masalah
- Ada 30 member yang sudah terdaftar sebelum fitur affiliate dibuat
- Trigger `handle_new_affiliate` hanya berjalan saat INSERT baru ke `member_profiles`
- Akibatnya: semua member lama melihat "Profil affiliate tidak ditemukan"

## Solusi (2 langkah)

### 1. Migration: Backfill affiliate profiles untuk member lama
Jalankan SQL migration yang membuat `affiliate_profiles` untuk semua member yang belum punya:

```sql
INSERT INTO public.affiliate_profiles (user_id, referral_code)
SELECT mp.user_id, public.generate_referral_code()
FROM public.member_profiles mp
WHERE NOT EXISTS (
  SELECT 1 FROM public.affiliate_profiles ap WHERE ap.user_id = mp.user_id
);
```

Ini akan otomatis membuat kode referral unik untuk 30 member yang ada.

### 2. Update `MemberAffiliate.tsx`: Auto-create jika belum ada
Sebagai safety net untuk kasus edge (misalnya trigger gagal), ubah halaman affiliate agar otomatis membuat profil affiliate saat member pertama kali membuka halaman, bukan menampilkan error.

Perubahan di `MemberAffiliate.tsx`:
- Saat `profile` null dan user sudah login, otomatis INSERT ke `affiliate_profiles` dengan `generate_referral_code()`
- Tampilkan loading sebentar lalu refresh data
- Tidak perlu lagi menampilkan pesan "hubungi admin"

### Detail Teknis

| File | Aksi |
|------|------|
| Migration SQL | Backfill affiliate_profiles untuk 30 member lama |
| `src/pages/MemberAffiliate.tsx` | Auto-create affiliate profile jika belum ada |
| `src/hooks/useAffiliate.ts` | Tambah mutation `createAffiliateProfile` |

