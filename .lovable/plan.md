

# Perbaikan Sistem Analytics Biopage

## Analisis Masalah

Sistem analytics saat ini sangat minim:

1. **Hanya track 1 event**: `main_page` view -- sudah 1198 record tapi semua isinya sama
2. **trackClick tidak pernah dipakai**: Fungsi sudah dibuat tapi tidak dipasang di komponen manapun, sehingga "Recent Clicks" selalu kosong
3. **Tidak ada tracking per section**: Tidak tahu section mana yang paling dilihat atau diklik
4. **Tidak ada info device/referrer**: Tidak tahu pengunjung datang dari mana
5. **Dashboard kurang informatif**: Hanya raw list, tidak ada ringkasan, chart, atau top items

## Rencana Perbaikan

### 1. Tambah kolom `user_agent` dan `referrer` di tabel analytics

Tambah 2 kolom ke `analytics_views`:
- `user_agent` (text) -- untuk deteksi device (mobile/desktop)
- `referrer` (text) -- untuk tahu sumber traffic

### 2. Update `useAnalytics.ts` - Kirim info device & referrer

Saat `trackView` dipanggil, otomatis sertakan `navigator.userAgent` dan `document.referrer`.

### 3. Pasang `trackClick` di semua komponen interaktif

Komponen yang perlu ditambahkan tracking:
- **CtaCard.tsx** -- track klik CTA "Vibe Coding"
- **GuruMahirCard.tsx** -- track klik "Join Community"
- **CompactProductsCard.tsx** -- track klik "Beli Sekarang" per produk
- **CompactResourcesCard.tsx** -- track klik per resource item
- **CompactWorkshopCard.tsx** / **TrainingItem.tsx** -- track klik materi workshop
- **CompactTutorialCard.tsx** -- track klik tutorial
- **SesiPrivateCard.tsx** -- track klik sesi private
- **CompactContactCard.tsx** -- track klik contact links

### 4. Pasang `trackView` per section di halaman utama

Tambahkan `trackView` dengan section name spesifik di `Index.tsx`:
- `cta_section`, `products_section`, `resources_section`, `workshop_section`, `tutorials_section`, `contact_section`

### 5. Perbaiki halaman Analytics Details

Ubah `AdminAnalyticsDetails.tsx` menjadi dashboard yang lebih informatif:

- **Summary Cards**: Total views, total clicks, unique sessions hari ini
- **Top Clicked Items**: Tabel ranking item yang paling sering diklik
- **Top Viewed Sections**: Breakdown views per section
- **Device Breakdown**: Persentase mobile vs desktop
- **Traffic Sources**: Top referrer
- **Chart trend harian**: Grafik views per hari (7 hari terakhir) menggunakan Recharts
- **Filter tanggal**: Pilih range tanggal untuk melihat data

## File yang Diubah

1. **Migration SQL** -- Tambah kolom `user_agent` dan `referrer` ke `analytics_views`
2. **`src/hooks/useAnalytics.ts`** -- Tambah user_agent & referrer di trackView
3. **`src/pages/Index.tsx`** -- Tambah trackView per section
4. **`src/components/CtaCard.tsx`** -- Tambah trackClick
5. **`src/components/GuruMahirCard.tsx`** -- Tambah trackClick
6. **`src/components/CompactProductsCard.tsx`** -- Tambah trackClick per produk
7. **`src/components/CompactResourcesCard.tsx`** -- Tambah trackClick per resource
8. **`src/components/CompactTutorialCard.tsx`** -- Tambah trackClick
9. **`src/components/SesiPrivateCard.tsx`** -- Tambah trackClick
10. **`src/components/CompactContactCard.tsx`** -- Tambah trackClick
11. **`src/components/TrainingItem.tsx`** -- Tambah trackClick
12. **`src/pages/AdminAnalyticsDetails.tsx`** -- Redesign dengan chart, ranking, filter

## Hasil yang Diharapkan

- Data klik terisi untuk setiap interaksi user
- Admin bisa melihat section/produk mana yang paling populer
- Tahu persentase pengunjung mobile vs desktop
- Tahu sumber traffic (dari mana pengunjung datang)
- Dashboard visual dengan chart trend harian
