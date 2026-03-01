

# Redesign: Pencatatan Konversi Berbasis Tabel Member

## Masalah Saat Ini
- Dropdown affiliate hanya menampilkan kode referral, sulit mengenali member
- Tidak ada tanggal penjualan di form
- Sulit melihat siapa saja member yang sudah/belum dicatat konversinya

## Solusi: Tabel Member dengan Tombol "Tambah Konversi" Per Baris

Halaman **Konversi Affiliate** akan diubah menjadi 2 bagian:

### Bagian 1: Tabel Daftar Member Affiliate
Menampilkan semua member affiliate dalam tabel dengan kolom:
| Nama | Kode Referral | Total Poin | Aksi |
|------|---------------|------------|------|
| Arif Setiagam | 3DD4179F | 5 | [+ Tambah Konversi] |
| Budi Santoso | A1B2C3D4 | 0 | [+ Tambah Konversi] |

- Admin klik tombol **"+ Tambah Konversi"** di baris member yang ingin dicatat
- Dialog terbuka dengan nama member sudah terisi otomatis
- Dialog berisi: **Tanggal Penjualan** (default hari ini), **Produk** (dropdown), **Harga Jual**, **Poin**, **Nama Pembeli**, **Catatan**
- Tabel ini bisa dicari (search by nama/kode)

### Bagian 2: Riwayat Konversi (di bawah)
Tabel riwayat konversi yang sudah ada, ditambah kolom **Tanggal** dan menampilkan **Nama Member** (bukan hanya kode referral).

## Detail Teknis

| File | Aksi |
|------|------|
| `src/hooks/useAffiliateAdmin.ts` | Update `useAllAffiliates` untuk join `member_profiles(full_name)` via `user_id`. Tambah `created_at` di parameter `addConversion` |
| `src/pages/AdminAffiliateConversions.tsx` | Redesign: tambah tabel member di atas dengan tombol per baris, dialog form dengan tanggal + nama member otomatis, kolom tanggal + nama di tabel riwayat |
| `src/pages/AdminAffiliateMembers.tsx` | Tampilkan nama member (dari join) di samping kode referral |

### Alur kerja admin:
1. Buka halaman Konversi Affiliate
2. Lihat tabel semua member affiliate (nama, kode, total poin)
3. Cari member yang ingin dicatat (misal: "Arif")
4. Klik **"+ Tambah Konversi"** di baris Arif
5. Isi tanggal (1 Maret 2026), pilih produk (Modul Ajar Online), harga, poin (misal 2)
6. Simpan, ulangi untuk produk lain

Tidak perlu perubahan database karena kolom `created_at` dan `points` sudah ada.

