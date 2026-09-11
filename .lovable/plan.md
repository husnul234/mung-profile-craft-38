# Implementation Plan — Portfolio Editorial Profesional

## Tujuan
Meningkatkan halaman **Portfolio** menjadi katalog karya yang lebih lengkap, profesional, dan mudah dipindai tanpa mengubah sistem data, CRUD admin, halaman lain, atau perilaku sidebar publik.

Arah visual yang dikunci:
- **Komposisi:** Architectural Minimalist Grid
- **Palet:** `#222831`, `#393E46`, `#948979`, `#DFD0B8`
- **Tipografi:** Sora untuk judul, Manrope untuk isi
- **Karakter:** studio teknologi editorial, matang, presisi, dan hangat

## Kondisi Saat Ini yang Sudah Diverifikasi
- Halaman memakai sidebar publik tetap di desktop dan konten utama di sebelah kanan.
- Portfolio menampilkan 15 karya aktif dalam grid dua kolom.
- Tersedia lima filter: Semua, Client Work, Paid Product, Free, dan Personal.
- Data yang sudah tersedia: judul, deskripsi, URL, gambar, kategori, tipe, tag, status unggulan, status aktif, dan urutan.
- Admin sudah dapat membuat, mengedit, menghapus, mengaktifkan, menandai unggulan, serta mengurutkan karya.

## Struktur Tampilan yang Akan Dibangun

### 1. Header editorial
- Pertahankan tombol **Kembali** di mobile; desktop mengandalkan sidebar untuk navigasi.
- Judul besar “Portfolio” dan deskripsi singkat dengan lebar baca terkontrol.
- Tambahkan statistik yang dihitung dari data yang sudah ada:
  - total karya aktif;
  - jumlah kategori yang memiliki karya;
  - jumlah karya unggulan.
- Statistik tidak memerlukan kolom atau data baru.

### 2. Filter kategori yang lebih informatif
- Tetap memakai lima kategori yang sama agar konsisten dengan admin.
- Setiap filter menampilkan jumlah karya dalam kategori.
- Desktop: bar filter ringkas dan tetap mudah dijangkau saat menggulir.
- Mobile: filter horizontal yang dapat digeser tanpa memenuhi lebar layar.
- Filter aktif memakai warna `#DFD0B8`; filter pasif menggunakan surface `#393E46`.
- Pergantian filter mempertahankan urutan: unggulan lebih dahulu, lalu `order_index`.

### 3. Area karya unggulan
- Hanya muncul pada filter **Semua** ketika ada item `is_featured`.
- Karya unggulan pertama menjadi blok editorial besar dengan gambar dominan.
- Karya unggulan berikutnya, bila ada, ditempatkan sebagai pendamping yang lebih ringkas.
- Isi tetap berasal dari data sekarang: gambar, judul, deskripsi, kategori, tipe, tag, dan URL.
- Jika tidak ada karya unggulan, halaman langsung masuk ke grid reguler tanpa ruang kosong.

### 4. Grid proyek reguler
- Desktop: dua kolom asimetris ringan; kolom kanan mendapat offset vertikal untuk ritme editorial.
- Tablet: dua kolom seimbang tanpa offset berlebihan.
- Mobile: satu kolom, sama ringkasnya dengan pengalaman saat ini.
- Setiap kartu memiliki:
  - gambar rasio stabil;
  - label kategori dan tipe;
  - judul;
  - deskripsi maksimum dua baris;
  - maksimal dua tag utama dan indikator tambahan bila tag lebih banyak;
  - CTA **Lihat Project** dengan ikon external link bila URL tersedia.
- Seluruh area kartu dapat menjadi target interaksi bila memiliki URL, tetapi tetap menyediakan label aksesibel yang jelas.
- Item tanpa URL tampil sebagai showcase informatif tanpa CTA palsu.
- Item tanpa gambar memakai placeholder ikon yang selaras dengan palet, bukan emoji.

### 5. State dan perilaku
- Loading memakai skeleton dengan komposisi yang sama agar halaman tidak bergeser.
- Empty state membedakan:
  - belum ada portfolio aktif;
  - kategori terpilih belum memiliki karya.
- Animasi dibatasi pada border, opacity, dan zoom gambar ringan di desktop.
- Tidak ada `transition-all`, efek naik kartu, atau backdrop blur di mobile.
- `prefers-reduced-motion` menonaktifkan animasi non-esensial.

## ASCII Wireframe

### Desktop
```text
┌───────────────────────┬──────────────────────────────────────────────────────────┐
│ [Foto]                │ Portfolio                                                │
│ Husnul Khuluq         │ Karya digital, AI tools, dan produk edukasi yang dibuat │
│ No-Code & AI Builder  │ untuk klien dan pengguna.                               │
│ [Available]           │                                                          │
│ [social icons]        │  15 Karya       4 Kategori       3 Unggulan             │
│                       │                                                          │
│ UTAMA                 │ [Semua 15] [Client 3] [Paid 8] [Free 2] [Personal 2]   │
│  Beranda              │──────────────────────────────────────────────────────────│
│  PORTFOLIO            │                                                          │
│  Produk Digital       │  KARYA UNGGULAN                                          │
│                       │  ┌──────────────────────────────┬──────────────────────┐ │
│ SUMBER BELAJAR        │  │                              │ [Gambar pendamping]  │ │
│  Bank Prompt          │  │      Gambar unggulan        │                      │ │
│  Claude Skills        │  │                              │ Judul proyek         │ │
│  Tutorial             │  ├──────────────────────────────┤ Tipe • Kategori      │ │
│  CustomGPT / Gems     │  │ Judul besar                 │ [Lihat Project →]    │ │
│  Free Apps            │  │ Deskripsi singkat           └──────────────────────┘ │
│  Others               │  │ tags              [Buka →]                           │
│                       │  └───────────────────────────────────────────────────────┘ │
│                       │                                                          │
│                       │  SEMUA KARYA                                              │
│                       │  ┌────────────────────────┐   ┌────────────────────────┐ │
│                       │  │ Gambar                 │   │ Gambar                 │ │
│                       │  ├────────────────────────┤   ├────────────────────────┤ │
│                       │  │ Kategori • Tipe        │   │ Kategori • Tipe        │ │
│                       │  │ Judul proyek           │   │ Judul proyek           │ │
│                       │  │ Deskripsi              │   │ Deskripsi              │ │
│                       │  │ tags        [Buka →]   │   │ tags        [Buka →]   │ │
│                       │  └────────────────────────┘   └────────────────────────┘ │
│                       │                                (offset editorial ringan) │
│ [Member Area]         │  ┌────────────────────────┐   ┌────────────────────────┐ │
│ [Ganti Tema]          │  │ Proyek berikutnya      │   │ Proyek berikutnya      │ │
└───────────────────────┴──────────────────────────────────────────────────────────┘
```

### Mobile
```text
┌──────────────────────────────┐
│ ← Kembali                    │
│                              │
│ Portfolio                    │
│ Karya digital, AI tools,     │
│ dan produk edukasi.          │
│                              │
│ 15 Karya   4 Kategori        │
│ 3 Unggulan                   │
│                              │
│ ← [Semua 15] [Client 3] ... →│
│                              │
│ KARYA UNGGULAN               │
│ ┌──────────────────────────┐ │
│ │ Gambar unggulan          │ │
│ ├──────────────────────────┤ │
│ │ Kategori • Tipe          │ │
│ │ Judul proyek             │ │
│ │ Deskripsi                │ │
│ │ tags          [Buka →]   │ │
│ └──────────────────────────┘ │
│                              │
│ SEMUA KARYA                  │
│ ┌──────────────────────────┐ │
│ │ Gambar                   │ │
│ ├──────────────────────────┤ │
│ │ Judul, metadata, CTA     │ │
│ └──────────────────────────┘ │
│ ┌──────────────────────────┐ │
│ │ Proyek berikutnya        │ │
│ └──────────────────────────┘ │
└──────────────────────────────┘
```

## Rencana Implementasi

### Tahap 1 — Fondasi visual khusus Portfolio
- Tambahkan token semantik untuk surface graphite, aksen taupe, teks hangat, border, dan shadow; komponen tidak akan memakai warna mentah.
- Muat Sora dan Manrope melalui mekanisme font dokumen, bukan `@import` URL di CSS.
- Terapkan font secara terbatas pada area Portfolio agar halaman publik lain tidak berubah.
- Radius kartu maksimal 8px sesuai arah editorial.

### Tahap 2 — Pecah tampilan menjadi bagian terfokus
- Buat komponen lokal untuk statistik, filter kategori, featured project, regular project card, dan empty state.
- Pertahankan `usePortfolios()` dan model data yang sekarang.
- Hitung statistik, jumlah per kategori, featured list, dan regular list di sisi tampilan dengan memoization.
- Hindari duplikasi karya: item yang tampil di area unggulan tidak diulang pada bagian grid saat filter **Semua**.

### Tahap 3 — Bangun komposisi responsive
- Desktop mempertahankan `PublicLayout` dan sidebar yang ada.
- Isi Portfolio memakai lebar yang lebih lega, header editorial, featured composition, dan grid asimetris.
- Mobile tetap satu kolom, tanpa sidebar desktop dan tanpa efek berat.
- Tablet menjadi jembatan yang stabil antara kedua susunan.

### Tahap 4 — Interaksi, aksesibilitas, dan analytics
- Pertahankan pencatatan klik portfolio yang sudah ada untuk setiap tautan keluar.
- Gunakan elemen tautan yang benar untuk URL eksternal, fokus keyboard yang terlihat, dan target sentuh minimal 44px.
- Semua gambar memiliki alt text berbasis judul proyek, dimensi/aspect ratio stabil, lazy loading, dan async decoding.
- Tabs/filter tetap dapat digunakan dengan keyboard dan memiliki state aktif yang jelas.

### Tahap 5 — Verifikasi
- Jalankan pemeriksaan project yang tersedia setelah perubahan.
- Uji visual dengan data nyata pada desktop 1440×900 dan mobile 390×844.
- Pastikan:
  - sidebar tidak bergeser;
  - teks panjang tidak tumpang tindih;
  - filter horizontal mobile tidak memotong isi;
  - karya unggulan dan reguler tidak terduplikasi;
  - CTA membuka URL yang benar dan analytics tetap terpanggil;
  - loading, empty category, missing image, serta missing URL tampil rapi;
  - tema tetap terbaca dan kontras.

## File yang Diperkirakan Terdampak
- `src/pages/Portfolio.tsx` — komposisi halaman, filter, statistik, dan pemetaan karya.
- Komponen Portfolio baru di `src/components/portfolio/` — bagian tampilan yang kecil dan terfokus.
- `src/index.css` dan konfigurasi tema/font bila dibutuhkan — token visual serta font Portfolio.
- `index.html` hanya untuk pemuatan Sora–Manrope dan metadata Portfolio bila mekanisme aplikasi saat ini membutuhkannya.

## Dampak dan Batasan
- **Tidak ada perubahan database atau migration.**
- **Tidak ada perubahan CRUD admin.** Semua field yang sudah dikelola admin tetap dipakai.
- **Tidak ada perubahan akses member, Bank Prompt, subscription, atau keamanan resource.**
- Sidebar desktop dan halaman publik lain tidak didesain ulang.
- Karena data saat ini belum memiliki tahun, peran, hasil terukur, galeri multi-gambar, atau isi studi kasus, informasi tersebut tidak akan dikarang. Tampilan “lebih lengkap” berasal dari hierarchy, statistik turunan, featured composition, metadata yang tersedia, dan CTA yang lebih jelas.
