

# Restrukturisasi Materi Promosi: Berbasis Produk

## Ringkasan

Mengubah sistem materi promosi dari "flat list" menjadi **hierarki berbasis produk**. Setiap produk digital memiliki kumpulan materi promosinya sendiri, dan setiap materi punya tier akses + file-file yang bisa di-CRUD.

---

## Struktur Data Baru

```text
Produk Digital (dari tabel products)
  |
  +-- Materi Promosi 1: "Banner" [Free]
  |     +-- file: banner-ig.png
  |     +-- file: banner-fb.png
  |
  +-- Materi Promosi 2: "Copy Promosi" [Premium]
  |     +-- file: caption-wa.txt
  |     +-- file: caption-ig.txt
  |
  +-- Materi Promosi 3: "Source Code LP" [VIP]
        +-- file: landingpage.zip
```

---

## Perubahan yang Diperlukan

### 1. Database: Pastikan `product_id` terisi

Kolom `product_id` di tabel `promo_materials` sudah ada tapi belum digunakan. Kita akan:
- Menambahkan foreign key constraint ke tabel `products`
- Menjadikan `product_id` **wajib** untuk materi baru (nullable tetap untuk backward compat)

### 2. Admin: Redesign `/admin/promo-materials`

**Sebelum**: Flat table semua materi
**Sesudah**: Tampilan per produk dengan accordion/tabs

- Halaman utama menampilkan daftar **produk** (dari tabel `products`)
- Klik produk -> expand/buka -> lihat semua materi promosi produk itu
- Tombol "Tambah Materi" di dalam setiap produk
- Dialog tambah materi: Judul, Tipe (bebas diisi admin, bukan enum), Min. Tier dropdown (Free/Premium/VIP)
- Setiap materi bisa di-expand untuk lihat & kelola **file-file** di dalamnya
- Tombol "Tambah File" per materi: upload file ATAU isi link + caption

### 3. Admin: Kelola File per Materi

Setiap materi promosi bisa punya banyak file. Admin bisa:
- Upload file (gambar, video, zip) ke storage bucket `promo-materials`
- Atau isi link (URL external)
- Tambah caption/deskripsi per file
- Hapus file individual
- Reorder file

### 4. Member Dashboard: Tampilan per Produk

**Sebelum**: Grid card flat semua materi
**Sesudah**: Grouped by produk

- Tampilkan daftar produk (dengan gambar & nama)
- Di bawah setiap produk, tampilkan materi-materinya
- **Semua materi terlihat** (free, premium, VIP) tapi yang di luar tier user ditampilkan **terkunci**
- Materi terkunci: overlay lock icon + blur/opacity
- Klik materi terkunci -> popup: "Materi ini untuk member [TIER]. Silakan hubungi admin untuk upgrade." + link WhatsApp admin

### 5. Member Material Detail: Akses File

- Jika tier cukup: tampilkan file, bisa download/copy
- Jika tier kurang: tampilkan pesan + tombol hubungi admin (WA link dari `profiles_config`)

### 6. Ubah Tipe Materi dari Enum ke Text Bebas

Saat ini tipe materi adalah enum (`image`, `caption`, `video`, `bundle`). Karena admin ingin bebas menambah jenis materi (banner, copy promosi, source code LP, dll), kita ubah kolom `type` di `promo_materials` menjadi **text biasa** (bukan enum). Admin bisa ketik sendiri nama tipe materi.

---

## Detail Teknis

### Migration SQL:
1. Ubah kolom `type` di `promo_materials` dari enum `material_type` menjadi `text`
2. Tambah foreign key `product_id` references `products(id)` on delete cascade

### Perubahan RLS:
- Member: Query `promo_materials` tanpa filter tier (semua terlihat), tapi file hanya bisa diakses jika tier cukup
- Ubah RLS policy `promo_materials` agar semua member yang login bisa SELECT semua materi aktif (untuk melihat yang terkunci)
- RLS policy `promo_material_files` tetap: hanya bisa akses jika tier cukup

### Files yang diubah:
1. **`src/pages/AdminPromoMaterials.tsx`** -- Redesign total: tampilan per produk, accordion materi, kelola file inline
2. **`src/pages/MemberDashboard.tsx`** -- Group materi by produk, locked/unlocked UI
3. **`src/pages/MemberMaterialDetail.tsx`** -- Cek tier, locked state, WA link
4. **`src/hooks/usePromoMaterials.ts`** -- Update query join products, fetch semua materi (bukan filter tier)
5. **`src/components/member/MaterialCard.tsx`** -- Tambah locked state UI (blur + lock icon + tier badge)

### Files baru:
- Tidak ada file baru, semua perubahan di file existing

### Tidak ada perubahan pada:
- Tabel `products` (sudah ada)
- Tabel `promo_material_files` (sudah ada)
- Storage bucket `promo-materials` (sudah ada)
- Auth system (sudah ada)
- Admin Members page (sudah ada)

---

## UX Member Area

### Materi Unlocked (tier cukup):
```text
+----------------------------------+
| [Gambar Produk]                  |
| Modul Ajar Generator             |
+----------------------------------+
| [V] Banner Promo         FREE    |  <- bisa diklik, buka detail
| [V] Copy Promosi WA      FREE   |
| [X] Source Code LP        VIP    |  <- terkunci, ada icon gembok
| [X] Video Tutorial        PREM   |  <- terkunci
+----------------------------------+
```

### Klik materi terkunci -> Dialog:
```text
+----------------------------------+
|  Materi ini untuk member VIP     |
|                                  |
|  Silakan hubungi admin untuk     |
|  upgrade membership Anda.        |
|                                  |
|  [Hubungi via WhatsApp]          |
+----------------------------------+
```

