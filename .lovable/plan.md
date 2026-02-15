

# Tambah Upload File / Link di Form Materi Promosi

## Masalah
Saat ini dialog "Tambah Materi Baru" hanya berisi field metadata (judul, tipe, deskripsi, tier). Untuk menambah file atau link, admin harus:
1. Simpan materi dulu
2. Buka accordion materi yang baru dibuat
3. Klik "Tambah File"

Ini membingungkan karena tidak ada opsi upload/link langsung di dialog pembuatan materi.

## Solusi
Menambahkan **section upload file / link** langsung di dalam dialog "Tambah Materi Baru" dan "Edit Materi", sehingga admin bisa langsung menambah file saat membuat materi baru.

### Perubahan pada Dialog:
- Tambahkan area di bawah field "Min. Tier Akses" untuk:
  - **Toggle mode**: Upload File atau Masukkan Link
  - **Upload File**: Input file picker + caption opsional, mendukung multiple files
  - **Link**: Input URL + nama + caption opsional
  - **Daftar file** yang sudah ditambahkan (staged) sebelum disimpan
  - Tombol hapus per file yang di-stage

### Alur Baru:
1. Admin klik "Tambah Materi"
2. Isi judul, tipe, deskripsi, tier
3. (Opsional) Upload file atau masukkan link langsung di form yang sama
4. Klik "Simpan" -- materi + file disimpan sekaligus

### Untuk Edit:
- Saat edit materi, tampilkan juga daftar file existing (dari `MaterialFiles` component) langsung di dalam dialog

---

## Detail Teknis

### File yang diubah:
**`src/pages/AdminPromoMaterials.tsx`**

Perubahan pada dialog (baris 292-326):
- Menambahkan state untuk staged files (array of `{ file?: File, url?: string, name: string, caption: string, type: string }`)
- Menambahkan UI toggle Upload/Link di bawah field tier
- Menampilkan list staged files dengan tombol hapus
- Saat mode edit: menampilkan `MaterialFiles` component di dalam dialog untuk melihat/kelola file existing
- Mengubah `handleSubmit`:
  - Simpan materi terlebih dahulu (create/update)
  - Lalu upload semua staged files ke storage bucket `promo-materials`
  - Lalu insert records ke `promo_material_files`
  - Semua dalam satu flow

### Tidak ada perubahan pada:
- Database schema (tabel sudah mendukung)
- Hook `usePromoMaterials` (method `addFile` dan `uploadFile` sudah ada)
- Komponen lain
- RLS policies

