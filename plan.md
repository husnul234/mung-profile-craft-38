# 🎓 Master Plan & Blueprint: Revamp Total Sistem LMS (Kursus)
**Husnul Biopage — Learning Management System (Admin & Member Experience)**

---

## 📌 1. Latar Belakang & Filosofi Perubahan

Sistem Kursus (LMS) saat ini terasa **kaku, membosankan, dan tidak nyaman**, baik bagi siswa (member) saat belajar maupun bagi pengelola (admin) saat menyusun kurikulum.

### Masalah Utama Saat Ini:
* **Bagi Member**:
  * Tampilan daftar kursus sepi dan banyak ruang kosong gelap tak terpakai.
  * Masuk ke kursus hanya disajikan daftar teks bertingkat (*accordion*) yang kaku seperti struktur folder file explorer lama.
  * **Tidak ada pelacak progress belajar**: Siswa tidak tahu materi mana yang sudah dipelajari, tidak ada checklist hijau, tidak ada persentase (%) kemajuan, dan tidak ada tombol *"Lanjutkan Belajar"* (resume otomatis).
  * Halaman belajar materi sempit dan minim fitur interaktif (tidak ada mode fokus, tidak ada tab lampiran download, tidak ada catatan).
* **Bagi Admin**:
  * Menggunakan *nested accordion* bertingkat (Kursus ➔ Modul ➔ Materi ➔ Submateri) dalam satu halaman panjang. Semakin banyak materi, halaman semakin panjang ke bawah (*endless scrolling*) dan memusingkan.
  * Input materi menggunakan pop-up modal dialog sempit (`max-w-lg`), membuat editor teks terhimpit.
  * Mengatur urutan materi harus mengetik angka manual (`order_index`), bukan *drag-and-drop*.
  * Tidak ada manajemen peserta (tidak bisa melihat daftar siswa yang terdaftar di kursus tersebut atau memberi akses langsung).
  * Tidak ada analitik kemajuan belajar siswa.

---

## 🗄️ 2. Fondasi Skema Database & Fitur Baru (Backend Supabase)

Untuk mendukung pengalaman belajar kelas dunia setara platform modern (seperti Udemy, Skool, atau Teachable), kita butuh fondasi database yang kuat:

### A. Tabel Baru: `lms_progress` (Pelacak Kemajuan Belajar)
```sql
CREATE TABLE public.lms_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  course_id UUID NOT NULL REFERENCES public.lms_courses(id) ON DELETE CASCADE,
  lesson_id UUID NOT NULL REFERENCES public.lms_lessons(id) ON DELETE CASCADE,
  is_completed BOOLEAN NOT NULL DEFAULT true,
  completed_at TIMESTAMPTZ DEFAULT now(),
  last_accessed_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, lesson_id)
);
```

### B. Penyempurnaan Kolom Tabel Eksisting
* **`lms_courses`**:
  * `level`: Pemula / Menengah / Mahir
  * `estimated_duration`: Estimasi total jam belajar (misal: "3.5 Jam")
  * `access_type`: `all_members` (otomatis semua tier), `tier_vip_only`, atau `enrolled_only` (pembelian khusus)
  * `category`: Kategori kursus (misal: "AI & Vibe Coding", "SaaS", "Prompting")
* **`lms_lessons`**:
  * `duration_minutes`: Durasi per materi (misal: "12 menit")
  * `attachments`: `JSONB` array untuk menyimpan file download/resource materi (nama file, URL download, tipe file)
  * `is_free_preview`: Buka materi tertentu sebagai teaser/pratinjau gratis

---

## 🧑‍💻 3. Transformasi Pengalaman Member (Siswa)

### A. Halaman Katalog & Kursus Saya (`/member/lms`)
1. **Hero Header Dinamis**:
   * Menampilkan kartu pintar: *"Terakhir Dipelajari"* dengan tombol besar **"Lanjutkan Belajar"** yang langsung membuka materi terakhir yang dibuka siswa.
   * Ringkasan statistik siswa: `Total Kursus Diikuti`, `Materi Terselesaikan`, dan `Rata-rata Progress`.
2. **Tab Filter Cerdas**:
   * `Semua Kursus` | `Sedang Dipelajari` | `Selesai` | `Katalog Tersedia` (untuk kursus terkunci).
3. **Card Kursus Modern (Glassmorphism & Rich Details)**:
   * Thumbnail 16:9 dengan overlay badge (Tersedia / Terkunci / Selesai).
   * **Progress Bar Nyata**: Indikator persentase penyelesaian (contoh: `🟩🟩🟩⬜⬜ 60% • 12/20 Materi`).
   * Info meta: Total materi, total durasi waktu, kategori.

### B. Halaman Silabus & Ikhtisar Kursus (`/member/lms/:courseId`)
1. **Course Hero Header**:
   * Judul besar, deskripsi menyeluruh, dan tombol aksi utama (*"Mulai Kursus"* atau *"Lanjutkan dari Modul 2"*).
   * Bar statistik: Persentase selesai, jumlah materi video vs teks, file unduhan.
2. **Kurikulum Interaktif**:
   * Desain kartu modul yang bersih dan lega dengan penomoran elegan.
   * Setiap materi memiliki status visual yang jelas:
     * 🟢 **Centang Hijau**: Selesai dipelajari.
     * 🔵 **Lingkaran Biru**: Sedang dipelajari.
     * ⚪ **Lingkaran Abu**: Belum dibuka.
   * Tombol cepat untuk membuka langsung materi tersebut.

### C. Halaman Belajar Materi (Classroom View - `/member/lms/:courseId/:lessonId`)
1. **Layout Kelas Fleksibel (Cinema / Focus Mode)**:
   * **Left Drawer / Sidebar**: Pohon kurikulum materi yang bisa di-*collapse* (disembunyikan) agar siswa bisa fokus penuh melihat video/materi tanpa distraksi.
   * Setiap materi di sidebar langsung menampilkan checklist centang jika sudah selesai.
2. **Area Konten Pembelajaran**:
   * **Pemutar Video Responsive**: Rasio pas, bebas gangguan, mendukung YouTube embed, Vimeo, Google Drive, atau MP4.
   * **Tab Konten Multi-fungsi di bawah video**:
     * 📄 **Materi Teks / Panduan**: Tampilan typography artikel yang nyaman dibaca dengan styling modern.
     * 📎 **File Lampiran & Download**: Tombol download source code, template prompt, PDF materi yang terorganisir rapi.
     * 📝 **Catatan Siswa (Personal Notes)**: Siswa bisa mencatat poin penting saat menonton dan tersimpan ke akunnya.
3. **Floating Navigation Footer**:
   * Tombol **"← Materi Sebelumnya"**
   * Tombol Utama Menonjol: **"Tandai Selesai & Lanjut →"** (otomatis menyimpan progres centang hijau ke database dan berpindah ke materi berikutnya).

---

## 🛠️ 4. Transformasi Pengalaman Admin (Pengelola Kursus)

### A. Ubah Dari "Scroll Accordion Panjang" Menjadi "Master-Detail Layout"
Alih-alih menumpuk semua materi dalam satu halaman panjang yang melelahkan:
1. **Split-Screen / Two-Pane Studio**:
   * **Panel Kiri**: Daftar Kursus & Struktur Modul pohon kurikulum.
   * **Panel Kanan (Workspace Utama)**: Tempat melihat dan mengedit materi yang sedang dipilih.
2. **Drag and Drop Reordering (DND)**:
   * Menggeser posisi modul atau materi cukup dengan *drag & drop* (menggunakan library `@dnd-kit` yang sudah terpasang di proyek). Tidak perlu lagi mengetik angka `order_index` manual!

### B. Editor Materi yang Luas & Nyaman
* Tidak lagi menggunakan pop-up modal sempit!
* Editor menggunakan halaman penuh / drawer lebar dengan tabs:
  * **Tab Konten**: Judul, tipe (Video/Artikel/Quiz), URL video dengan pratinjau langsung, dan Rich Text Editor yang luas.
  * **Tab Lampiran (Attachments)**: Tambahkan link download materi, kode, atau dokumen panduan.
  * **Tab Pengaturan**: Visibilitas (Publikasikan / Draft / Free Preview), durasi materi.

### C. Manajemen Akses & Peserta Kursus (Enrollment Manager)
Di halaman admin kursus, ditambahkan tab **Peserta (Students)**:
1. Menampilkan daftar siswa yang memiliki akses ke kursus ini.
2. Fitur **"Beri Akses Siswa"**: Cukup pilih email member dan klik *Grant Access*.
3. Fitur **"Cabut Akses"** dengan satu klik.
4. Fitur **Batch Enrollment by Tier**: Tombol satu klik *"Beri akses semua member tier VIP"*.

### D. Statistik & Analitik Belajar
* Total siswa terdaftar per kursus.
* Tingkat penyelesaian rata-rata (misal: 64% siswa menyelesaikan materi Modul 1).
* Materi yang paling sering dibuka / dipelajari.

---

## 🗺️ 5. Rencana Tahapan Eksekusi (Roadmap)

```mermaid
graph TD
  A[Fase 1: Database & Backend] --> B[Fase 2: Redesign Member Experience]
  B --> C[Fase 3: Redesign Admin Studio LMS]
  C --> D[Fase 4: Polish & Integrasi Fitur Tambahan]
```

### 🔹 Fase 1: Fondasi Database & API Hook
* [ ] Buat tabel `lms_progress` di Supabase untuk tracking `is_completed` per siswa.
* [ ] Tambahkan kolom pendukung di `lms_courses` dan `lms_lessons` (durasi, attachments, access_type).
* [ ] Buat hook React Query baru: `useLmsProgress(courseId)` dan mutasi `useMarkLessonComplete()`.

### 🔹 Fase 2: Tampilan Member Baru (Classroom & Kursus Saya)
* [ ] Redesign `/member/lms`: Kartu kursus visual modern, progress bar persentase, kartu *"Lanjutkan Belajar"*.
* [ ] Redesign `/member/lms/:courseId`: Halaman ikhtisar kursus dengan status checklist di setiap materi.
* [ ] Redesign `/member/lms/:courseId/:lessonId`: Classroom mode dengan collapsible sidebar, tombol *"Tandai Selesai & Lanjut"*, tab file download & catatan.

### 🔹 Fase 3: Tampilan Admin Studio Baru (`/admin/lms`)
* [ ] Ubah layout accordion panjang menjadi *Split Two-Pane Curriculum Studio*.
* [ ] Terapkan *Drag-and-Drop* reorder modul dan materi.
* [ ] Ganti modal sempit dengan Workspace Editor materi yang luas.
* [ ] Buat Tab *Manajemen Peserta (Enrollments)* untuk menambah/cabut akses murid secara langsung.

### 🔹 Fase 4: Fitur Ekstra & Finishing
* [ ] Fitur preview tampilan member dari dashboard admin.
* [ ] Banner pengingat jika ada kursus baru yang belum dibuka siswa.
* [ ] Optimasi tampilan mobile (responsif di layar smartphone).

---

Blueprint ini dirancang agar menu kursus di aplikasi Anda bertransformasi dari sekadar "daftar folder kaku" menjadi **Platform Akademi Interaktif yang menyenangkan, modern, dan bernilai jual tinggi**.
