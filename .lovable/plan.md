
# Sistem Member LMS Terpisah

## Latar Belakang
Saat ini LMS dan Materi Promosi menggunakan sistem member yang sama (`member_profiles`). Anda ingin memisahkan member LMS agar punya registrasi, login, dan manajemen sendiri.

## Pendekatan
Membuat sistem member LMS yang sepenuhnya terpisah dengan tabel profil sendiri (`lms_students`), halaman login/register sendiri, layout sendiri, dan manajemen admin sendiri.

Kedua sistem tetap menggunakan **satu auth backend** (Supabase Auth), karena tidak mungkin membuat dua auth system terpisah. Pembeda antara "member promosi" dan "student LMS" adalah **tabel profil mana yang terisi** untuk user tersebut.

---

## Perubahan

### 1. Database: Tabel `lms_students`

Tabel profil baru khusus siswa LMS:

| Kolom | Tipe | Keterangan |
|-------|------|------------|
| id | uuid PK | |
| user_id | uuid (unique, NOT NULL) | Dari auth.users |
| full_name | text | Nama siswa |
| whatsapp | text (nullable) | No. WA |
| is_approved | boolean (default true) | Status aktif |
| created_at | timestamptz | |
| updated_at | timestamptz | |

RLS:
- Admin: ALL via `is_admin(auth.uid())`
- User: SELECT/UPDATE/INSERT own row (`auth.uid() = user_id`)

Trigger: Auto-create `lms_students` row saat user baru mendaftar via LMS (trigger terpisah atau manual insert di register page).

Update RLS policy `lms_courses` dan `lms_lessons`: Ganti `auth.uid() IS NOT NULL` menjadi cek apakah user punya row di `lms_students` dan `is_approved = true`.

### 2. Edge Function: `admin-manage-lms-students`

Atau tambahkan action baru di edge function `admin-manage-members` yang existing:
- `GET` with `?type=lms` -> list lms_students dengan email
- `create-lms-student` -> createUser + insert lms_students
- `delete-lms-student` -> delete lms_students + deleteUser (hanya jika user tidak punya member_profiles juga)
- `reset-password` -> sudah ada, bisa di-reuse

### 3. Halaman Baru

| File | Fungsi |
|------|--------|
| `src/pages/LmsLogin.tsx` | Login khusus LMS (`/lms/login`) |
| `src/pages/LmsRegister.tsx` | Register khusus LMS (`/lms/register`) |
| `src/components/lms/LmsLayout.tsx` | Layout khusus siswa LMS (header terpisah dari MemberLayout) |
| `src/hooks/useLmsAuth.ts` | Hook auth khusus LMS (cek `lms_students` bukan `member_profiles`) |
| `src/pages/AdminLmsStudents.tsx` | CRUD siswa LMS di admin (tambah, edit, hapus, reset password) |

### 4. Update Halaman Existing

| File | Perubahan |
|------|-----------|
| `src/pages/MemberLms.tsx` | Ganti `MemberLayout` -> `LmsLayout`, gunakan `useLmsAuth` |
| `src/pages/MemberLmsLesson.tsx` | Sama, ganti layout dan auth hook |
| `src/components/admin/AdminSidebar.tsx` | Tambah menu "Siswa LMS" |
| `src/App.tsx` | Tambah routes `/lms/login`, `/lms/register`, `/admin/lms-students` |

### 5. Alur

**Registrasi Siswa LMS:**
```text
User buka /lms/register -> Isi nama, email, password, WA
  -> signUp() ke Supabase Auth
  -> Insert row ke lms_students (bukan member_profiles)
  -> Redirect ke /lms/login
```

**Login Siswa LMS:**
```text
User buka /lms/login -> Isi email, password
  -> signInWithPassword()
  -> Cek apakah ada row di lms_students
  -> Jika ada -> redirect ke /lms (daftar kursus)
  -> Jika tidak -> tampilkan error "Akun tidak terdaftar sebagai siswa LMS"
```

**Admin Kelola Siswa LMS:**
```text
Admin buka /admin/lms-students
  -> Lihat daftar siswa LMS (dari lms_students + email)
  -> Tambah siswa manual, edit profil, hapus, reset password
```

### 6. Detail Teknis

**Trigger auto-create lms_students** TIDAK dibuat -- karena kita tidak ingin setiap signup otomatis jadi siswa LMS. Insert dilakukan secara eksplisit di halaman register LMS atau oleh admin.

**User yang terdaftar di kedua sistem:** Dimungkinkan. Satu akun auth bisa punya row di `member_profiles` (untuk promosi) DAN `lms_students` (untuk LMS). Login yang digunakan menentukan area mana yang diakses.

---

## Ringkasan File

| File | Aksi |
|------|------|
| Migration SQL | Buat tabel `lms_students`, update RLS lms_courses/lms_lessons |
| `src/hooks/useLmsAuth.ts` | Buat - hook auth siswa LMS |
| `src/components/lms/LmsLayout.tsx` | Buat - layout siswa LMS |
| `src/pages/LmsLogin.tsx` | Buat - halaman login LMS |
| `src/pages/LmsRegister.tsx` | Buat - halaman register LMS |
| `src/pages/AdminLmsStudents.tsx` | Buat - admin kelola siswa LMS |
| `supabase/functions/admin-manage-members/index.ts` | Tambah action LMS student |
| `src/pages/MemberLms.tsx` | Update layout & auth |
| `src/pages/MemberLmsLesson.tsx` | Update layout & auth |
| `src/components/admin/AdminSidebar.tsx` | Tambah menu Siswa LMS |
| `src/App.tsx` | Tambah routes baru |
