

# Plan: Fix Reordering Produk

## Masalah
Saat ini `order_index` diisi manual oleh user di form (bisa duplikat: 4,4 atau 5,5). Ketika tombol panah meng-swap `order_index` antara 2 item yang nilainya sama, hasilnya tidak berubah.

## Solusi
1. **Hilangkan field `order_index` dari form** — user tidak perlu mengisi manual
2. **Auto-assign `order_index`** saat create (ambil max + 1)
3. **Reorder dengan swap posisi yang benar** — setelah klik panah, re-normalize semua order_index secara sekuensial (0, 1, 2, 3, ...)

## Perubahan

### `src/pages/AdminProducts.tsx`
- Hapus input `order_index` dari form dialog
- Saat **create**: auto-set `order_index = (data?.length || 0)`
- Ubah `handleMoveUp` / `handleMoveDown`: alih-alih swap nilai, lakukan batch update yang meng-assign ulang urutan sekuensial setelah posisi item dipindahkan
- Hapus `order_index` dari schema (atau buat hidden/readonly)

### `src/pages/AdminFreeApps.tsx`
- Terapkan perbaikan yang sama: hilangkan input order_index dari form, auto-assign, dan normalize saat reorder

## Detail Teknis Reorder

```typescript
// Contoh handleMoveUp:
const newList = [...data];
// Swap posisi di array
[newList[index - 1], newList[index]] = [newList[index], newList[index - 1]];
// Re-assign order_index sekuensial
const updates = newList.map((item, i) => 
  supabase.from('products').update({ order_index: i }).eq('id', item.id)
);
await Promise.all(updates);
```

## Files

| File | Perubahan |
|---|---|
| `src/pages/AdminProducts.tsx` | Hapus input order_index, auto-assign, normalize reorder |
| `src/pages/AdminFreeApps.tsx` | Sama: hapus input order_index, auto-assign, normalize reorder |

