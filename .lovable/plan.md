

# Perbaiki Workshop Card & Tambah Gallery Dokumentasi

## Ringkasan
1. Memperbaiki `CompactWorkshopCard` agar menampilkan data training dari database (bukan hardcoded)
2. Menambah carousel gallery dokumentasi workshop tepat di bawah Workshop card di public page

---

## Masalah Saat Ini

- **CompactWorkshopCard** menampilkan title hardcoded "Workshop AI Implementation" dan deskripsi bahasa Inggris, padahal admin sudah punya 4 training items di DB (Pelatihan 1-4)
- **Gallery items** (8 foto dokumentasi workshop) sudah ada di DB tapi tidak ditampilkan di public page
- Komponen lama `WorkshopSection` yang menampilkan data DB dengan benar sudah tidak di-render sejak Page Builder dihapus

---

## Solusi: Gabungkan Workshop + Gallery dalam Satu Section

Konsep: Workshop card (info + training items) di atas, langsung diikuti carousel gallery dokumentasi di bawahnya -- satu kesatuan visual.

### 1. Redesign `CompactWorkshopCard`
**File: `src/components/CompactWorkshopCard.tsx`**

Ubah dari card statis menjadi section lengkap:
- **Header**: Thumbnail workshop (dari gallery item pertama atau training item), badge jumlah materi
- **Training Items List**: Daftar materi dari DB, masing-masing bisa diklik. Item yang locked tampil dengan icon gembok, yang unlocked bisa langsung buka URL. Gunakan komponen `TrainingItem` yang sudah ada tapi dengan styling yang disesuaikan untuk tema baru (text-foreground, border-border)
- **Gallery Carousel**: Di bawah training list, tampilkan carousel foto dokumentasi workshop dari DB (type='gallery'). Gunakan `FreeResourcesCarousel` yang sudah ada atau buat carousel baru yang mirip product carousel (basis-[85%] untuk peek effect)

Layout di public page:
```
+------------------------------------------+
| [Workshop Image]              [4 Materi] |
|                                          |
| WORKSHOP                                 |
| Workshop Offline AI untuk Pembelajaran   |
| Hands-on workshop untuk guru...          |
| Learn more ->                            |
+------------------------------------------+
| > Pelatihan 1                    [lock]  |
| > Pelatihan 2                    [lock]  |
| > Pelatihan 3                    [lock]  |
| > Pelatihan 4                    [lock]  |
+------------------------------------------+
| Dokumentasi Workshop                     |
| [< ] [foto1] [foto2 peek] [ >]          |
+------------------------------------------+
```

### 2. Update `TrainingItem` untuk Tema Baru
**File: `src/components/TrainingItem.tsx`**

Ganti warna hardcoded dark-theme (`text-white/80`, `bg-white/[0.03]`) menjadi semantic colors (`text-foreground`, `bg-card`, `border-border`) agar compatible dengan light-clean theme.

### 3. Buat Komponen Gallery Carousel
**File baru: `src/components/WorkshopGalleryCarousel.tsx`**

Carousel khusus untuk dokumentasi workshop:
- Fetch gallery items dari `useWorkshopItems('gallery')`
- Tampilkan sebagai carousel horizontal dengan peek effect (basis-[85%])
- Aspect ratio 16:9 per foto
- Rounded corners, shadow halus
- Navigation arrows di kiri-kanan

### 4. Update Index.tsx
**File: `src/pages/Index.tsx`**

Tidak perlu perubahan besar -- `CompactWorkshopCard` sudah ada di sana, hanya isinya yang berubah dari dalam.

---

## Detail Teknis

### Files yang diubah (2):
1. `src/components/CompactWorkshopCard.tsx` -- redesign total: header + training list + gallery carousel
2. `src/components/TrainingItem.tsx` -- semantic colors untuk light theme support

### Files baru (1):
1. `src/components/WorkshopGalleryCarousel.tsx` -- carousel dokumentasi workshop

### Tidak ada perubahan:
- Database (sudah ada semua data yang dibutuhkan)
- Admin page (sudah berfungsi dengan baik)
- Hooks (`useWorkshopItems` sudah support filter by type)

### Data yang sudah tersedia di DB:
- 4 training items (Pelatihan 1-4, semua locked)
- 8 gallery items (foto dokumentasi, menggunakan local images `/workshop-images/slide-*.jpeg`)

