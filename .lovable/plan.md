

# Fix: Mobile Sidebar Menu Tidak Bisa Scroll

## Masalah
Di mobile view, sidebar menu (Sheet) tidak bisa di-scroll karena `<nav>` tidak memiliki batasan tinggi yang tepat. Properti `overflow-y-auto` hanya berfungsi jika elemen memiliki tinggi maksimum yang terdefinisi.

## Solusi

### File: `src/components/admin/AdminSidebar.tsx`

Ubah struktur `SheetContent` agar menggunakan layout flex column dengan tinggi penuh, sehingga `<nav>` mendapat sisa ruang dan bisa scroll:

- Tambahkan `flex flex-col h-full` pada `SheetContent`
- Ubah `<nav>` dari `flex-1 overflow-y-auto` menjadi `flex-1 overflow-y-auto min-h-0` (min-h-0 penting agar flex child bisa shrink dan scroll)

Perubahan kecil, hanya di bagian Sheet mobile (baris ~95-103).

