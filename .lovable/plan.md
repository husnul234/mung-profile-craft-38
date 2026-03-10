

# Plan: Tab-based Konversi Affiliate dengan Excel-like Tabel Affiliator

## Masalah
Dropdown affiliator di "Tambah Konversi Baru" tidak praktis untuk 1000+ affiliator. Selain itu, bagian tambah dan riwayat bertumpuk atas-bawah.

## Solusi

Ubah `AdminAffiliateConversions.tsx` menjadi **2 tab**:

### Tab 1: Tambah Konversi Baru
- Tabel semua affiliator (seperti di halaman pembayaran) dengan **search** dan **pagination** (20/halaman)
- Setiap baris affiliator = 1 row inline entry: **Nama | Tanggal | Produk (dropdown) | Harga | Poin | Pembeli | Kontak | Catatan | Save**
- Admin langsung lihat semua nama, cari via search, isi data konversi di baris affiliator yang dituju, klik save
- Komisi otomatis dihitung berdasarkan produk yang dipilih

### Tab 2: Riwayat Konversi
- Pindahkan tabel riwayat yang sudah ada ke tab terpisah (sama persis, tidak berubah)
- Tetap ada fitur edit inline, approve/reject, delete

## File yang diubah

| File | Perubahan |
|---|---|
| `src/pages/AdminAffiliateConversions.tsx` | Tambah Tabs, rebuild "Tambah Konversi" jadi tabel affiliator dengan search+pagination, pindahkan riwayat ke tab 2 |

