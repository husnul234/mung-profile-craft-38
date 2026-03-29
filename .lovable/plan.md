

# Plan: Search, Pagination & Expandable Description di AllProducts

## Perubahan pada `src/pages/AllProducts.tsx`

### 1. Search
- Tambah input search di bawah header
- Filter produk berdasarkan `title` dan `description` (case-insensitive)

### 2. Pagination
- 9 produk per halaman (3x3 grid)
- State `currentPage`, reset ke 1 saat search berubah
- Komponen pagination di bawah grid menggunakan `Pagination` dari UI components

### 3. Expandable Description
- Tidak menggunakan `ProductCard` yang existing (terlalu compact)
- Buat card inline di halaman ini dengan deskripsi `line-clamp-2` + tombol "Selengkapnya" / "Lebih sedikit" (sama seperti yang sudah dibuat di FreeApps)
- State `expandedId` untuk track card mana yang terbuka

## File yang diubah
| File | Perubahan |
|---|---|
| `src/pages/AllProducts.tsx` | Tambah search input, pagination, expandable description pada card |

