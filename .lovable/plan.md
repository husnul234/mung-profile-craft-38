

# Grouping Materi per Kategori (Tipe) di Admin Materi Promosi

## Masalah
Saat ini materi dalam satu produk ditampilkan sebagai flat list tanpa pengelompokan. Dengan 10+ materi, sulit mencari dan mengelola.

## Solusi
Kelompokkan materi berdasarkan `type` (Banner, Copy Promosi, Mockup, dll.) di dalam setiap produk. Setiap grup tipe ditampilkan dengan sub-heading.

## Perubahan

**`src/pages/AdminPromoMaterials.tsx`** (baris 458-496):
- Di dalam `AccordionContent` per produk, kelompokkan `productMaterials` berdasarkan `m.type`
- Tampilkan sub-heading per tipe (misal: "Banner (3)", "Copy Promosi (2)")
- Materi dalam setiap grup tetap menggunakan accordion item yang sudah ada
- Urutan grup berdasarkan kemunculan pertama (atau alfabet)

```text
Produk: BuatSoal Online
├── Banner (3)
│   ├── Banner Promo [FREE] 👁 ✏ 🗑
│   ├── Banner Promo [PREMIUM] 👁 ✏ 🗑
│   └── Banner Extra [FREE] 👁 ✏ 🗑
├── Copy Promosi (2)
│   ├── Marketing Funnel Copy [FREE]
│   └── Copywriting Multiplatform [PREMIUM]
├── Mockup (1)
│   └── Mockup [FREE]
...
```

Logika grouping:
```typescript
const groupedByType = productMaterials.reduce((acc, m) => {
  const key = m.type;
  if (!acc[key]) acc[key] = [];
  acc[key].push(m);
  return acc;
}, {} as Record<string, PromoMaterial[]>);
```

Tidak ada perubahan database atau file lain yang diperlukan.

