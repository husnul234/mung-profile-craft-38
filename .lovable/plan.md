

# Perbaikan UI Bundle Detail: Tambah View/Edit Item + Tab Layout

## Perubahan

### 1. Tambah tombol View & Edit pada item bonus
Saat ini tiap item hanya punya tombol hapus (trash). Akan ditambahkan:
- **View** (Eye icon): buka dialog detail item (readonly — tampilkan title, tipe, diskon, kode, link)
- **Edit** (Pencil icon): buka dialog edit item (form yang sama seperti tambah, tapi pre-filled, lalu update via `updateItem`)

### 2. Pisahkan Items & Members jadi 2 Tab
Saat ini `BundleDetail` menampilkan Items dan Members secara vertikal berurutan. Akan diubah menjadi layout **Tabs**:
- **Tab "Item Bonus"** — daftar item bonus (seperti sekarang, + tombol view/edit)
- **Tab "Member"** — daftar member bundle + fitur search inline di dalam tab (bukan hanya di dialog)

Fitur search di tab Member: filter langsung pada daftar member yang sudah terdaftar di bundle berdasarkan nama/whatsapp.

## File yang diubah
- `src/components/admin/bonus/AdminBonusBundles.tsx` — refactor `BundleDetail`:
  - Wrap Items section dan Members section dalam `<Tabs>`
  - Tambah state `editItemDialog` + `viewItemDialog`
  - Tambah tombol Eye dan Pencil di tiap item row
  - Tambah search input di tab Member untuk filter member list
  - Gunakan `updateItem` dari `useBundleItems` hook (sudah tersedia)

## Detail Teknis
- Hook `useBundleItems` sudah punya `updateItem` mutation — tinggal dipakai
- Tab menggunakan komponen `Tabs/TabsList/TabsTrigger/TabsContent` yang sudah ada
- Search member di tab langsung filter array `members` (bukan query ulang)

