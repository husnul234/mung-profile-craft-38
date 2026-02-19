

# Optimasi Performa Scroll Halaman Publik

## Masalah
Halaman utama terasa lambat dan berat saat di-scroll, terutama di mobile. Penyebabnya bukan satu hal, tapi akumulasi dari beberapa efek visual yang berat.

## Penyebab Utama

1. **`backdrop-blur-md` di hampir semua card** - Efek blur ini sangat berat karena GPU harus re-render setiap frame saat scroll
2. **`transition-all` di semua BentoCard** - Browser menghitung transisi untuk semua CSS property, padahal hanya beberapa yang berubah
3. **Global `* { transition-colors }` di CSS** - Setiap elemen di halaman punya transisi, sangat boros
4. **Hover translate + shadow di semua card** - Memicu layout recalculation
5. **`animate-pulse` infinite** di badge "Available for projects"
6. **Body radial-gradient background** - Gradient background yang di-render ulang saat scroll

## Solusi (Tidak Mengubah Tampilan Secara Signifikan)

### 1. Hapus `backdrop-blur` di mobile, pertahankan di desktop
- Update BentoCard: ganti `backdrop-blur-md` dengan `md:backdrop-blur-md` (hanya aktif di desktop)
- Update GuruMahirCard: sama, hapus blur di mobile

### 2. Ganti `transition-all` menjadi spesifik
- BentoCard: ganti `transition-all duration-300` menjadi `transition-[background-color,border-color,box-shadow,transform] duration-200`

### 3. Hapus global transition pada semua elemen
- Di `index.css`, hapus `* { @apply transition-colors duration-200 }` atau batasi hanya pada elemen interaktif (button, a, input)

### 4. Simplifikasi hover effect
- Hapus `hover:-translate-y-[2px]` dari BentoCard (efek kecil tapi memicu layout shift)
- Pertahankan hover:shadow dan hover:bg saja

### 5. Ganti body background
- Ganti `radial-gradient` menjadi solid color (`background: hsl(var(--background))`) agar tidak di-render ulang saat scroll

### 6. Tambah `will-change` dan GPU hints
- Tambahkan `will-change: transform` pada carousel items yang bergerak

## File yang Diubah

1. **`src/index.css`** - Hapus global transition, perbaiki body background
2. **`src/components/ui/BentoCard.tsx`** - Hapus backdrop-blur di mobile, ganti transition-all, simplifikasi hover
3. **`src/components/GuruMahirCard.tsx`** - Hapus backdrop-blur di mobile
4. **`src/components/CtaCard.tsx`** - Ganti transition-all ke spesifik
5. **`src/components/ProfileHeader.tsx`** - Kurangi animate-pulse jadi lebih ringan

## Hasil yang Diharapkan
- Scroll 60fps di mobile
- Tampilan tetap sama secara visual (hanya blur hilang di mobile, yang memang tidak terlalu terlihat di layar kecil)
- Hover effects tetap ada tapi lebih ringan

