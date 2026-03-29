

# Plan: Limit Carousel + "Lihat Semua" + Admin List View

## Saran Jumlah Carousel

Untuk carousel di homepage, **6 produk** adalah jumlah ideal:
- Cukup banyak untuk variasi, tidak terlalu banyak sehingga user capek scroll
- Jika produk di database > 6, tampilkan 6 pertama + link "Lihat Semua" ke `/products`

## Perubahan

### 1. Halaman publik baru: `/products` (All Products)
- Buat `src/pages/AllProducts.tsx` — menampilkan semua produk aktif dalam grid
- Tambahkan route di `App.tsx`

### 2. Limit carousel di homepage (`CompactProductsCard.tsx`)
- Slice produk ke 6 item pertama
- Jika total > 6, tampilkan link "Lihat Semua →" di header yang mengarah ke `/products`

### 3. Limit carousel di block (`ProductsBlock.tsx`)
- Sama: slice 6, tambahkan link "Lihat Semua" jika lebih

### 4. Admin list view (`AdminProducts.tsx`)
- Tambah toggle Grid / List di atas konten
- State `viewMode: 'grid' | 'list'`
- Mode **List**: tampilkan tabel dengan kolom: Gambar (thumbnail kecil), Nama, Harga, Order, dan tombol aksi (Edit, Hapus, Portfolio, reorder)

## Files

| File | Perubahan |
|---|---|
| `src/pages/AllProducts.tsx` | Halaman baru: semua produk grid |
| `src/App.tsx` | Tambah route `/products` |
| `src/components/CompactProductsCard.tsx` | Limit 6, link "Lihat Semua" |
| `src/components/blocks/types/ProductsBlock.tsx` | Limit 6, link "Lihat Semua" |
| `src/pages/AdminProducts.tsx` | Toggle grid/list view |

