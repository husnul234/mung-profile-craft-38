

# Plan: Deskripsi Expandable pada Card Apps

## Perubahan

### `src/pages/FreeApps.tsx`
- Tambah state `expandedId` untuk track card mana yang deskripsinya sedang dibuka
- Pada paragraf deskripsi (`line-clamp-2`), buat bisa diklik:
  - Default: `line-clamp-2` (terpotong)
  - Klik: hapus `line-clamp`, tampilkan semua teks
  - Klik lagi: kembali ke `line-clamp-2`
- Tambahkan indikator kecil "Selengkapnya" / "Lebih sedikit" di bawah deskripsi

Hanya 1 file yang diubah: `src/pages/FreeApps.tsx`

