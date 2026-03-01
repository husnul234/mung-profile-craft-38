

# Sistem Poin Kontes Affiliate

## Ringkasan
Menambahkan sistem poin pada pencatatan konversi affiliate agar admin bisa mencatat poin per transaksi dan member bisa melihat akumulasi poin mereka di dashboard.

## Perubahan

### 1. Database Migration
Tambah kolom `points` pada tabel `affiliate_conversions`:

| Kolom | Tipe | Default | Keterangan |
|-------|------|---------|------------|
| points | integer | 0 | Jumlah poin per konversi (misal: 2 untuk modulajar, 1 untuk buatsoal) |

### 2. Update Admin: `AdminAffiliateConversions.tsx`
- Tambah field **Poin** di form "Tambah Konversi Manual" agar admin bisa mengisi jumlah poin per transaksi
- Tampilkan kolom **Poin** di tabel daftar konversi

### 3. Update Hook: `useAffiliateAdmin.ts`
- Sertakan field `points` pada mutation `addConversion`

### 4. Update Member Dashboard: `MemberAffiliate.tsx`
- Tambah card **Total Poin** di bagian stats (sejajar dengan Total Klik, Konversi, dll)
- Hitung total poin dari konversi yang berstatus `approved` atau `paid`
- Tampilkan kolom **Poin** di tabel riwayat konversi

### 5. Update Admin: `AdminAffiliateMembers.tsx`
- Tampilkan kolom **Total Poin** di daftar affiliate agar admin bisa lihat ranking poin

## Detail Teknis

| File | Aksi |
|------|------|
| Migration SQL | Tambah kolom `points` (integer, default 0) di `affiliate_conversions` |
| `src/hooks/useAffiliateAdmin.ts` | Tambah `points` di parameter `addConversion` |
| `src/hooks/useAffiliate.ts` | Tidak perlu diubah (sudah select `*`) |
| `src/pages/AdminAffiliateConversions.tsx` | Tambah input poin di form + kolom poin di tabel |
| `src/pages/MemberAffiliate.tsx` | Tambah card total poin + kolom poin di tabel konversi |
| `src/pages/AdminAffiliateMembers.tsx` | Tambah kolom total poin (dihitung dari konversi approved) |

