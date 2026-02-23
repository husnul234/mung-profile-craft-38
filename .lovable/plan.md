

# Dua Perbaikan: Link Tutorial + Reorganisasi Sidebar Admin

## 1. Update Link "Tutorial" di Curated Resources

Saat ini item "Tutorial" di Curated Resources mengarah ke link eksternal (`https://newsitem.my.canva.site/video-tutorial-manager`). Akan diubah ke `/tutorials` agar mengarah ke halaman tutorial internal yang sudah dibuat.

**Cara**: Update data di database, ubah kolom `link` pada record "Tutorial" di tabel `free_resources` menjadi `/tutorials`. Komponen `CompactResourcesCard` sudah mendukung deteksi internal link (link yang dimulai `/` otomatis pakai React Router).

## 2. Reorganisasi Sidebar Admin dengan Kategori

Sidebar admin saat ini menampilkan 13 menu secara flat tanpa pengelompokan. Akan diubah menjadi menu yang dikelompokkan berdasarkan kategori menggunakan label/divider visual:

```
UMUM
  Dashboard
  Profile Settings
  Pengumuman

KONTEN
  Services & CTA
  Free Resources
  Products
  Workshop & Training
  Tutorials
  Bank Prompt

TOOLS & MEDIA
  Tools

MEMBER & PROMOSI
  Members
  Materi Promosi

ANALYTICS
  Analytics Details
```

## Detail Teknis

### File yang diubah

1. **Migration SQL** -- Update link "Tutorial" di `free_resources` menjadi `/tutorials`
2. **`src/components/admin/AdminSidebar.tsx`** -- Ubah struktur `adminNavItems` dari flat array menjadi grouped array dengan label kategori, tambahkan rendering divider/label antar grup
