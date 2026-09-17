# 🎓 Peta Jalan & Rencana Strategis (Roadmap LMS Kursus)
Silakan merujuk ke dokumen master blueprint lengkap di: [plan.md](file:///e:/3.%20PRODUK%20DIGITAL/05%20-%20Aplikasi%20dan%20Pengembangan/App/45.%20BIOPAGE/husnul%20biopage/plan.md)

---

## Ringkasan 4 Fase Utama Transformasi LMS:

### 🔹 Fase 1: Fondasi Database & API Hook
- [x] Buat tabel `lms_progress` di Supabase untuk tracking materi yang selesai & resume learning.
- [x] Tambahkan kolom pendukung di `lms_courses` dan `lms_lessons` (estimasi durasi, file lampiran download, tipe akses tier).
- [x] Buat hook React Query: `useLmsProgress()`, `useAllLmsProgress()`, `useToggleLessonComplete()`, dan `useRecordLessonAccess()`.

### 🔹 Fase 2: Redesign Member Experience (Siswa)
- [x] **Katalog Kursus Saya (`/member/lms`)**: Hero card *"Lanjutkan Belajar"*, visual kartu modern, progress bar nyata (misal: 60% • 12/20 Materi), filter status & pencarian.
- [x] **Overview Kursus (`/member/lms/:courseId`)**: Course Hero banner elegan, estimasi durasi, daftar silabus interaktif dengan status checklist hijau & tombol resume pintar.
- [x] **Classroom View (`/member/lms/:courseId/:lessonId`)**: Collapsible Cinema Focus Mode, pemutar video responsif, multi-tab (Materi Teks, File Lampiran Download, Catatan Siswa pribadi), serta tombol aksi *"Tandai Selesai & Lanjut Materi Berikutnya"*.


### 🔹 Fase 3: Redesign Admin LMS Studio (`/admin/lms`)
- [ ] Ganti *nested accordion* panjang dengan **Two-Pane Split Studio** (daftar kurikulum di kiri, editor materi di kanan).
- [ ] Terapkan **Drag & Drop** untuk reorder modul & materi (tanpa ketik angka `order_index` manual).
- [ ] Ganti modal sempit dengan **Editor Materi Luas** (Rich Text luas, preview video, lampiran file).
- [ ] Buat **Tab Manajemen Peserta**: Tambah atau cabut akses siswa ke kursus dengan 1 klik atau filter per Tier VIP.

### 🔹 Fase 4: Analitik & Polish
- [ ] Statistik penyelesaian siswa per materi.
- [ ] Mode tampilan responsif smartphone yang mulus.
