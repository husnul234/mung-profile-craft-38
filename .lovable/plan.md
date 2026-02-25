

# Perbaikan Responsif Mobile untuk 4 Halaman Admin

## Masalah
Keempat halaman admin menggunakan komponen `<Table>` HTML yang menyebabkan horizontal scroll dan konten terpotong di layar mobile. Sesuai standar proyek, semua list admin harus menggunakan pola card vertikal di mobile.

## Perubahan per Halaman

### 1. AdminPrompts (`src/pages/AdminPrompts.tsx`)
- **PromptsTab**: Ganti `<Table>` dengan card list. Di mobile: judul, kategori badge, tags stack vertikal, tombol aksi di bawah. Di desktop (`md:`): layout horizontal row.
- **CategoriesTab**: Ganti `<Table>` dengan card list serupa.

### 2. AdminMembers (`src/pages/AdminMembers.tsx`)
- Ganti `<Table>` dengan card list. Setiap member card menampilkan: nama (bold), nomor WhatsApp, tier selector, status button, dan tanggal. Stack vertikal di mobile, row di desktop.

### 3. AdminTutorials (`src/pages/AdminTutorials.tsx`)
- Sudah menggunakan card layout, tapi tombol-tombol di screenshot terpotong. Perbaiki agar tombol action wrap dengan baik dan tidak overflow.

### 4. AdminPromoMaterials (`src/pages/AdminPromoMaterials.tsx`)
- Material item di dalam accordion: badge dan tombol aksi terpotong di mobile. Perbaiki flex layout agar wrap di mobile -- judul dan badges di atas, tombol aksi di bawah.

## Detail Teknis

Pola yang digunakan konsisten untuk semua halaman:

```text
Mobile:
+---------------------------+
| Judul / Nama              |
| Info sekunder (badge, dll) |
| [Aksi 1] [Aksi 2]        |
+---------------------------+

Desktop (md:):
+-----------------------------------------------+
| Judul / Nama | Info | Badge | [Aksi]          |
+-----------------------------------------------+
```

### File yang diubah:
1. **`src/pages/AdminPrompts.tsx`** -- Ganti 2 Table (Prompts + Kategori) dengan responsive card list
2. **`src/pages/AdminMembers.tsx`** -- Ganti Table dengan responsive card list
3. **`src/pages/AdminTutorials.tsx`** -- Minor fix pada button overflow
4. **`src/pages/AdminPromoMaterials.tsx`** -- Fix flex wrap pada material items di accordion

