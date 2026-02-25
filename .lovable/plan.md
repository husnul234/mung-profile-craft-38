
# Menampilkan Free Apps di Halaman Publik

## Ringkasan
Mengubah item "Learning Apps" di Curated Resources menjadi "Free Apps" dan membuat halaman publik baru `/free-apps` yang menampilkan daftar aplikasi dari database `free_apps`.

## Perubahan

### 1. Update Data di Database
- Ubah record "Learning Apps" di tabel `free_resources`: ganti title menjadi "Free Apps" dan link menjadi `/free-apps` (internal route).

### 2. Halaman Publik Baru: `src/pages/FreeApps.tsx`
Halaman baru mengikuti pola yang sama seperti `Tutorials.tsx`:
- Header dengan tombol "Kembali ke Beranda"
- Grid card untuk setiap aplikasi (judul, deskripsi, gambar preview jika ada)
- Setiap card adalah link yang bisa diklik untuk langsung membuka aplikasi tersebut di tab baru
- Data diambil dari tabel `free_apps` menggunakan hook `useFreeApps` yang sudah ada

### 3. Update Router (`src/App.tsx`)
- Tambah route `/free-apps` yang mengarah ke halaman `FreeApps`

## Detail Teknis

### File baru:
- **`src/pages/FreeApps.tsx`** -- Halaman publik yang menampilkan grid card aplikasi dari `free_apps` table

### File yang diubah:
- **`src/App.tsx`** -- Tambah route `/free-apps`

### Database update:
- Update record "Learning Apps" di `free_resources`: title -> "Free Apps", link -> `/free-apps`
