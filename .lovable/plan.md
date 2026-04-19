

# Fitur Sesi Privat 1-on-1

## Brainstorm & Keputusan Arsitektur

### Apakah perlu menu baru atau gabung dengan LMS?
**Jawaban: Menu baru, terpisah dari LMS.**

Alasan:
- **LMS** = self-paced learning (kursus, pelajaran teks/video) — untuk **siswa LMS** (tabel `lms_students`, terpisah dari member promosi)
- **Sesi Privat** = jadwal 1-on-1 dengan guru (booking, Google Meet, materi per sesi) — untuk **member promosi** (tabel `member_profiles`)
- Audience berbeda, model data berbeda (waktu/jadwal vs konten statis), alur berbeda (booking vs browsing). Menggabungkan akan membingungkan UI dan menyulitkan RLS.

Naming: **"Sesi Privat"** (atau "Kelas Privat") dengan menu di sidebar admin & member.

---

## Model Data (3 tabel baru)

### 1. `private_class_programs` — Jenis kelas/materi (CRUD admin)
```
id, title, description, image_url, duration_minutes (default 60),
total_sessions (jumlah sesi termasuk dalam paket, default 1),
price (opsional, info), is_active, order_index, created_at, updated_at
```
Contoh: "Belajar Bikin Aplikasi dengan AI", "Kelas Canva Pro", dll.

### 2. `private_class_slots` — Slot waktu yang guru sediakan
```
id, program_id (FK ke programs, nullable jika slot generic),
start_time (timestamptz), end_time (timestamptz),
status ('available' | 'booked' | 'completed' | 'cancelled'),
student_id (FK ke member_profiles, nullable saat available),
meet_link, materials_url (link download materi),
notes (catatan guru/siswa), session_number (sesi ke-berapa),
created_at, updated_at
```
Slot inilah yang menentukan "jam kosong vs terisi".

### 3. `private_class_enrollments` — Pendaftaran siswa ke program
```
id, member_id (FK member_profiles), program_id (FK programs),
sessions_remaining (sisa sesi yang bisa di-book),
status ('active' | 'completed' | 'cancelled'),
enrolled_at, notes
```
Admin mendaftarkan member ke program → member bisa booking slot sampai jatah habis.

---

## Alur Penggunaan

### Admin (guru):
1. **CRUD Program**: buat program "Belajar Aplikasi AI" (misal 4 sesi @60menit)
2. **Kelola Siswa**: pilih dari daftar member yang sudah ada → enroll ke program tertentu
3. **Atur Jadwal Slot**: 
   - Buat slot kosong (e.g. Senin 19:00–20:00) → status `available`
   - Atau langsung assign slot ke siswa tertentu
4. **Kelola sesi aktif**: isi link Google Meet, upload/link materi per slot
5. **Lihat kalender**: semua slot tampak, mana available/booked

### Siswa (member):
1. Login member → menu baru **"Sesi Privat"**
2. Lihat program yang sudah di-enroll + sisa sesi
3. **Lihat slot kosong** dari guru → klik untuk booking
4. **Lihat jadwal sesi sendiri**: tanggal, jam, link Google Meet, link materi
5. Riwayat sesi yang sudah selesai

---

## UI Components Baru

### Admin
- `/admin/private-classes` — CRUD programs
- `/admin/private-class-schedule` — kalender slot (list view + form tambah slot bulk)
- `/admin/private-class-students` — daftar enrollment (assign member ke program)

### Member
- `/member/private-class` — dashboard sesi: 
  - Tab "Jadwal Saya" (sesi yang sudah di-book, lengkap dengan link Meet & materi)
  - Tab "Booking Slot" (slot available dari guru, filter per program)
  - Tab "Riwayat" (sesi selesai)

Tambah link **"Sesi Privat"** di MemberLayout navItems & AdminSidebar (group MEMBER & PROMOSI).

---

## Pilihan UI Kalender vs List
**Rekomendasi: List view dulu (MVP)** — slot ditampilkan sebagai kartu dikelompokkan per tanggal. Lebih cepat dibangun, mobile-friendly. Kalender visual bisa ditambah later jika perlu.

---

## RLS Policies
- `private_class_programs`: admin full, member SELECT yang `is_active`
- `private_class_slots`: 
  - admin full
  - member SELECT slot `available` (untuk lihat jam kosong) + slot miliknya sendiri
  - member UPDATE hanya untuk booking slot available (set `student_id` = dirinya, status → `booked`)
- `private_class_enrollments`: admin full, member SELECT miliknya sendiri

---

## File yang akan dibuat

**Database**: 1 migration — 3 tabel + RLS policies + trigger untuk auto-decrement `sessions_remaining` saat booking.

**Hooks**: 
- `src/hooks/usePrivateClassPrograms.ts`
- `src/hooks/usePrivateClassSlots.ts`
- `src/hooks/usePrivateClassEnrollments.ts`

**Pages Admin**:
- `src/pages/AdminPrivateClasses.tsx` (CRUD program)
- `src/pages/AdminPrivateClassSchedule.tsx` (kalender slot)
- `src/pages/AdminPrivateClassStudents.tsx` (enrollment manager)

**Pages Member**:
- `src/pages/MemberPrivateClass.tsx` (3 tab: jadwal/booking/riwayat)

**Edits**:
- `src/App.tsx` — 4 route baru
- `src/components/admin/AdminSidebar.tsx` — menu "Sesi Privat" 
- `src/components/member/MemberLayout.tsx` — nav "Sesi Privat"

---

## Pertanyaan untuk dikonfirmasi sebelum eksekusi
1. **Booking flow**: siswa book sendiri slot kosong, atau hanya admin yang assign slot ke siswa?
2. **Sistem kuota**: pakai `sessions_remaining` per enrollment (paket berbayar), atau bebas booking selama enrolled?
3. **Notifikasi**: perlu reminder otomatis (email/WA) sebelum sesi? (Bisa skip dulu untuk MVP)
4. **Materi per sesi**: cukup link URL, atau perlu upload file ke storage?

