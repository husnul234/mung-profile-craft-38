

# Tambah Field Link + Custom Button Text di Workshop Header

## Perubahan

### 1. `src/pages/AdminWorkshops.tsx`
- Tambah 2 state baru: `headerLink` dan `headerButtonText`
- Tambah 2 input field di section "Info Utama Workshop":
  - **Link URL** — URL tujuan tombol
  - **Teks Tombol** — label yang tampil di tombol (misal: "Daftar Sekarang", "Info Lengkap")
- Update `saveWorkshopHeader` untuk menyimpan `link` dan `buttonText` ke `layout_preferences`
- Update loader untuk membaca `link` dan `buttonText`

### 2. `src/components/CompactWorkshopCard.tsx`
- Baca `link` dan `buttonText` dari `workshopHeader` state
- Tampilkan tombol/link di bawah deskripsi jika `link` ada, dengan teks dari `buttonText` (default: "Selengkapnya")

Tidak perlu migrasi database — data disimpan sebagai JSON di `layout_preferences.preference_value`.

