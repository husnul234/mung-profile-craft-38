
# Perbaikan Member Dashboard & Admin Materi Promosi

## 3 Fitur yang Akan Ditambahkan

### 1. Collapse/Expand per Produk (Member Dashboard)
Saat ini semua materi per produk langsung ditampilkan semua, membuat halaman panjang. Akan diubah menggunakan komponen `Collapsible` agar setiap grup produk bisa di-collapse/expand oleh member.

### 2. Grouping Berdasarkan Tier (Member Dashboard)
Saat ini materi dalam satu produk ditampilkan campur antara FREE, PREMIUM, VIP. Akan di-group berdasarkan tier dengan sub-heading sehingga member bisa melihat dengan jelas materi mana yang tersedia untuk tier-nya.

Urutan tampil: **FREE** (paling atas) -> **PREMIUM** -> **VIP**

### 3. Show/Hide Materi di Admin Dashboard
Kolom `is_active` sudah ada di database tapi belum digunakan. Akan ditambahkan:
- Toggle show/hide (tombol mata) di setiap baris materi di admin
- Materi yang di-hide tidak tampil di member dashboard
- Filter query member untuk hanya menampilkan `is_active = true`

## Detail Teknis

| File | Aksi |
|------|------|
| `src/pages/MemberDashboard.tsx` | Tambah Collapsible per produk + grouping materi per tier |
| `src/hooks/usePromoMaterials.ts` | Filter `is_active = true` pada query member |
| `src/pages/AdminPromoMaterials.tsx` | Tambah tombol toggle show/hide (Eye/EyeOff) per materi |

### Tidak perlu migrasi database
Kolom `is_active` (boolean, default true) sudah ada di tabel `promo_materials`.

### Perubahan Detail

**MemberDashboard.tsx:**
- Setiap produk dibungkus `Collapsible` dengan trigger berisi nama produk + jumlah materi
- Default: expanded (produk pertama) atau semua expanded
- Di dalam collapsible, materi dikelompokkan: FREE, PREMIUM, VIP dengan sub-heading + TierBadge
- Tier kosong (tidak ada materi) tidak ditampilkan

**usePromoMaterials.ts:**
- Tambah `.eq('is_active', true)` pada query `usePromoMaterials()` (hook member)
- Query admin tetap menampilkan semua (termasuk yang hidden)

**AdminPromoMaterials.tsx:**
- Tambah icon button Eye/EyeOff di setiap baris materi (di samping tombol edit & delete)
- Klik toggle langsung memanggil `updateMaterial` untuk flip `is_active`
- Materi yang di-hide ditampilkan dengan opacity rendah + label "Hidden"
