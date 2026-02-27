

# Fitur LMS + CRUD Member Lengkap

## 1. Database: Tabel LMS

Dua tabel baru untuk struktur **Kursus > Pelajaran**:

### Tabel `lms_courses`
| Kolom | Tipe | Keterangan |
|-------|------|------------|
| id | uuid PK | |
| title | text | Judul kursus |
| description | text (nullable) | Deskripsi singkat |
| image_url | text (nullable) | Thumbnail kursus |
| order_index | integer (default 0) | Urutan tampil |
| is_active | boolean (default true) | Aktif/nonaktif |
| created_at, updated_at | timestamptz | |

### Tabel `lms_lessons`
| Kolom | Tipe | Keterangan |
|-------|------|------------|
| id | uuid PK | |
| course_id | uuid FK -> lms_courses | |
| title | text | Judul pelajaran |
| content_type | text ('text' atau 'video') | Jenis konten |
| content | text (nullable) | Konten teks (markdown/plain) |
| video_url | text (nullable) | URL video (YouTube/embed) |
| order_index | integer (default 0) | Urutan dalam kursus |
| is_active | boolean (default true) | |
| created_at, updated_at | timestamptz | |

### RLS Policies
- **Admin**: full access (ALL) via `is_admin(auth.uid())`
- **Member**: SELECT pada kursus/pelajaran aktif, hanya jika sudah login (`auth.uid() IS NOT NULL`)

---

## 2. CRUD Member Lengkap

Menambahkan 3 fitur baru di halaman Admin Members:

### a. Tambah Member Manual
- Admin mengisi email, password, nama, WhatsApp
- Menggunakan edge function `admin-manage-members` (POST, action: `create-member`)
- Edge function memanggil `adminClient.auth.admin.createUser()` lalu insert ke `member_profiles`

### b. Edit Profil Member
- Dialog edit untuk mengubah nama dan WhatsApp member
- Langsung update ke tabel `member_profiles` (sudah ada akses admin via RLS)

### c. Hapus Member
- Tombol hapus dengan konfirmasi
- Edge function (POST, action: `delete-member`) memanggil `adminClient.auth.admin.deleteUser()`
- Data `member_profiles` otomatis terhapus via CASCADE (jika FK ada) atau dihapus manual

---

## 3. Admin LMS Pages

### `AdminLmsCourses.tsx`
- CRUD kursus: tambah, edit, hapus
- List kursus dengan accordion yang menampilkan pelajaran di dalamnya
- Tombol tambah pelajaran per kursus

### `AdminLmsLessons` (inline di halaman kursus)
- CRUD pelajaran dalam kursus
- Form: judul, tipe konten (text/video), konten teks (textarea) atau URL video
- Drag/reorder pelajaran

---

## 4. Member LMS Pages

### `MemberLms.tsx` (route: `/member/lms`)
- Daftar kursus yang tersedia (card grid)
- Klik kursus -> lihat daftar pelajaran

### `MemberLmsLesson.tsx` (route: `/member/lms/:courseId/:lessonId`)
- Tampilkan konten pelajaran:
  - Tipe **teks**: render konten dengan styling mirip Bank Prompt (pre-wrap, tombol copy)
  - Tipe **video**: embed YouTube/video player
- Navigasi prev/next antar pelajaran

---

## 5. Navigasi

### Admin Sidebar
- Tambah menu **"LMS / Kursus"** di grup MEMBER & PROMOSI (icon: `GraduationCap`)

### Member Layout
- Tambah tombol navigasi **"Kursus"** di header member area

---

## 6. Edge Function Update

Update `admin-manage-members/index.ts` untuk mendukung 2 action baru:

```text
POST { action: "create-member", email, password, full_name, whatsapp }
  -> adminClient.auth.admin.createUser({ email, password, email_confirm: true })
  -> INSERT member_profiles

POST { action: "delete-member", user_id }
  -> DELETE member_profiles WHERE user_id
  -> adminClient.auth.admin.deleteUser(user_id)
```

---

## File yang Dibuat/Diubah

| File | Aksi |
|------|------|
| Migration SQL | Buat tabel `lms_courses`, `lms_lessons` + RLS |
| `supabase/functions/admin-manage-members/index.ts` | Tambah action create-member & delete-member |
| `src/hooks/useLms.ts` | Hook untuk query kursus & pelajaran |
| `src/pages/AdminLmsCourses.tsx` | Admin CRUD kursus + pelajaran |
| `src/pages/MemberLms.tsx` | Daftar kursus untuk member |
| `src/pages/MemberLmsLesson.tsx` | Tampilan pelajaran untuk member |
| `src/pages/AdminMembers.tsx` | Tambah fitur create, edit, delete member |
| `src/components/admin/AdminSidebar.tsx` | Tambah menu LMS |
| `src/components/member/MemberLayout.tsx` | Tambah navigasi ke Kursus |
| `src/App.tsx` | Tambah routes baru |

