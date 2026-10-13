# Update Log: Restrukturisasi & Pembaruan UI/UX Workshop serta Galeri Dokumentasi

- **Tanggal**: 19 September 2026
- **File**: `logs/log-workshop-gallery.190926.md`
- **Konteks**: Penataan ulang alur dan UI/UX menu Workshop & Galeri Workshop (mengatasi tumpang tindih antara Program Workshop, Materi Pelatihan/Training, dan Galeri Foto Dokumentasi, integrasi upload gambar langsung, serta konversi otomatis URL Google Drive).
- **Hasil Verifikasi**: Build Vite `npm run build` sukses 100% tanpa error (`✓ built in 14.34s`).

---

## 1. Latar Belakang & Analisis Masalah

Sebelum pembaruan dilakukan, fitur Workshop dan Galeri memiliki beberapa masalah arsitektur data dan kebingungan UI/UX:

1. **Alur & Istilah yang Membingungkan di Admin**:
   - Di database terdapat tabel `workshops` (program workshop/event) dan tabel `workshop_items` dengan kolom `type` (`'training'` untuk materi pelatihan dan `'gallery'` untuk foto dokumentasi).
   - Di halaman Admin sebelumnya, form dan data tidak terpisah tegas. Galeri foto hanya ditampilkan dalam bentuk list teks link URL Google Drive yang panjang tanpa pratinjau thumbnail visual, sehingga admin tidak tahu foto mana yang sedang dikelola.
   - Tidak ada fitur upload gambar langsung dari komputer untuk galeri dokumentasi.

2. **Masalah Render URL Google Drive**:
   - Foto dokumentasi lama diinputkan berupa link Google Drive sharing (format `/file/d/{id}/view`).
   - Browser memblokir link tersebut jika langsung dipasang ke elemen `<img src="...">`, menyebabkan gambar dokumentasi gagal dimuat atau rusak.

3. **Inkonsistensi & Hardcoded Element di Beranda (Landing Page)**:
   - Komponen `CompactWorkshopCard.tsx` memiliki `FallbackCard` statis dengan teks hardcoded (*"Workshop Offline Optimalisasi AI untuk Pembelajaran"*), sehingga jika tidak ada workshop aktif pun tetap muncul data palsu.
   - Carousel galeri dokumentasi diselipkan di dalam kartu layanan *Featured Services*, membuat tata letak kolom beranda sempit dan foto-foto dokumentasi terhimpit.

---

## 2. Solusi Arsitektur & Keputusan Desain

1. **Sistem 3-Tab Mandiri di Admin Workshop (`AdminWorkshops.tsx`)**:
   - **Tab 1: 🖼️ Galeri Dokumentasi**: Khusus foto kegiatan/event dengan pratinjau grid foto 16:9, fitur upload file langsung ke Supabase Storage, kontrol urutan (Geser Kiri/Kanan), dan konfirmasi hapus aman.
   - **Tab 2: 🎯 Program Workshop**: Khusus penawaran pendaftaran workshop/webinar aktif dengan thumbnail banner, judul, deskripsi, dan link formulir pendaftaran.
   - **Tab 3: 📚 Materi Pelatihan**: Khusus modul/slide pelatihan bagi peserta dengan dukungan link dan proteksi password.

2. **Resolving Otomatis Link Google Drive (`useWorkshopItems.ts`)**:
   - Dibuat fungsi helper `resolveImageUrl()` dan `getGalleryImageUrl()` yang mengekstrak ID file Google Drive dan mengarahkannya ke endpoint thumbnail resmi Google (`https://drive.google.com/thumbnail?id={id}&sz=w1200`).
   - **Hasil:** Seluruh foto lama yang sudah ada di database langsung tampil visual secara otomatis tanpa perlu input atau migrasi ulang.

3. **Penyelarasan Tampilan Beranda (`Index.tsx`)**:
   - Menghapus FallbackCard palsu: jika tidak ada workshop aktif atau materi pelatihan, komponen workshop tidak memunculkan data dummy.
   - Carousel Galeri Dokumentasi dikeluarkan dari kartu *Featured Services* dan ditempatkan sebagai section mandiri berformat penuh di bawah grid beranda sebagai **Social Proof & Bukti Kegiatan** yang meyakinkan pengunjung.

---

## 3. Rincian File yang Dimodifikasi

### 1. `src/hooks/useWorkshopItems.ts`
- Menambahkan fungsi `resolveImageUrl(url, fallback)`:
  - Deteksi pola URL Google Drive (`/d/{id}` atau `id={id}`).
  - Konversi otomatis ke thumbnail resolusi tinggi Google (`w1200`).
- Menambahkan helper `getGalleryImageUrl(item, fallback)`.

### 2. `src/pages/AdminWorkshops.tsx`
- Rombak total layout menggunakan Shadcn `Tabs` (`gallery`, `workshops`, `training`).
- **Fitur Tab Galeri**:
  - Tampilan **Photo Grid Visual** 16:9.
  - Upload file langsung ke Supabase Storage bucket `'resource-images'` (subfolder `workshops/`).
  - Badge status tipe sumber gambar (*Storage Upload* vs *Google Drive*).
  - Tombol aksi reorder visual (`ChevronLeft` / `ChevronRight`) untuk menaikkan/menurunkan `order_index`.
  - Dialog konfirmasi hapus menggunakan `AlertDialog` agar tidak sengaja terhapus.
- **Fitur Tab Program Workshop & Materi**:
  - Form lengkap dengan status aktif/nonaktif, file picker banner, dan link eksternal.

### 3. `src/components/CompactWorkshopCard.tsx`
- Dihapus elemen hardcoded `FallbackCard`.
- Komponen me-return `null` jika tidak ada program workshop aktif dan tidak ada materi pelatihan.
- Carousel galeri foto dikeluarkan dari dalam kartu ini.

### 4. `src/components/WorkshopGalleryCarousel.tsx`
- Menggunakan `getGalleryImageUrl` sehingga mendukung file Supabase Storage maupun link Google Drive.
- Desain kartu kaca modern (`bg-card/60 backdrop-blur-sm`), header icon kamera, badge total foto, dan navigasi panah carousel.
- Tampilan responsif multi-item (`basis-[82%] sm:basis-1/2 lg:basis-1/3`).
- Caption judul dan deskripsi dokumentasi yang halus di atas gradasi hitam transparan.

### 5. `src/pages/Index.tsx`
- Mengimpor `WorkshopGalleryCarousel`.
- Menempatkan carousel galeri foto di bagian bawah beranda dengan lebar penuh sebagai section dokumentasi kegiatan nyata (social proof).

---

## 4. Hasil Verifikasi & Uji Sistem

1. **Vite Production Build**:
   ```bash
   npm run build
   ```
   - **Status**: Exit code 0 (Berhasil 100%).
   - **Transform**: 3721 modules transformed tanpa error TypeScript / sintaks.
2. **Uji Render Gambar**:
   - 7 item foto dokumentasi Google Drive di database langsung ter-render dengan mulus melalui thumbnail resolver.
   - Upload file baru tersimpan ke bucket `resource-images/workshops/` dengan format nama unik berbasis timestamp.
