# Rencana: Hierarki Modul > Materi > Submateri + Fix 404 Lesson Member

## 1. Bug Fix — 404 saat klik pelajaran di member area

**Penyebab:** `src/pages/MemberLmsLesson.tsx` masih memakai path lama `/lms/:courseId/:lessonId` di semua tombol navigasi (kembali, pilih lesson, prev/next), padahal route sekarang `/member/lms/...`. Klik lesson → URL `/lms/...` → 404.

**Fix:** Ganti semua `navigate('/lms/...')` di `MemberLmsLesson.tsx` menjadi `navigate('/member/lms/...')` (5 tempat: line 59, 98, 110, 151, 156).

## 2. Hierarki Modul > Materi > Submateri

Saat ini struktur cuma: **Course → Lesson (flat)**. Akan jadi: **Course → Modul → Materi → Submateri**.

### Skema database

**Tabel baru `lms_modules`:**
- `course_id` (FK lms_courses), `title`, `description`, `order_index`, `is_active`

**Tabel `lms_lessons` (existing) jadi dual-purpose untuk Materi & Submateri:**
- Tambah `module_id` (FK lms_modules, nullable saat migrasi)
- Tambah `parent_lesson_id` (FK lms_lessons, nullable)
  - `parent_lesson_id IS NULL` → baris ini "Materi" (anak langsung modul)
  - `parent_lesson_id` terisi → baris ini "Submateri" (anak materi)
- Field konten (`content_type`, `content`, `video_url`) tetap, jadi materi maupun submateri sama-sama bisa punya konten

**RLS:** `lms_modules` ikuti pola lms_lessons (admin full, member lihat jika enrolled course). Lesson policy tidak berubah (sudah berbasis course_id via module).

**Data lama:** Lesson existing dipindah ke modul default per course (auto-create "Modul 1" untuk tiap course yang punya lesson tanpa module_id) — supaya 3 kursus testing yang sudah ada tidak hilang.

### Admin UI — `src/pages/AdminLmsCourses.tsx`

Ubah jadi 3 level expand:
```
▼ Course
   ▼ Modul 1                              [edit] [delete]
       ▼ Materi 1 (📄/🎬)                 [edit] [delete]
           • Submateri 1                  [edit] [delete]
           • Submateri 2                  [edit] [delete]
           [+ Tambah Submateri]
       Materi 2                           [edit] [delete]
       [+ Tambah Materi]
   [+ Tambah Modul]
[+ Tambah Kursus]
```

- Tombol "Tambah Modul" di level course
- Tombol "Tambah Materi" di level modul (insert lesson dgn module_id, parent_lesson_id=null)
- Tombol "Tambah Submateri" di level materi (insert lesson dgn module_id sama + parent_lesson_id = id materi)
- Dialog edit modul (title/desc/urutan/aktif)
- Dialog edit lesson dipakai ulang untuk materi & submateri (sudah ada `RichTextEditor` + video)

### Hooks

Tambah di `src/hooks/useLms.ts`:
- `useLmsModules(courseId)`, `useLmsModuleMutations()` (create/update/remove)
- Update `useLmsLessons` agar bisa filter per `module_id` dan per `parent_lesson_id`
- Tambah field `module_id`, `parent_lesson_id` di interface `LmsLesson`

### Member UI — `src/pages/MemberLmsLesson.tsx`

Daftar pelajaran sebelah kiri/atas jadi tree 3-level:
```
Modul 1
  ▸ Materi 1
      ◦ Submateri 1
      ◦ Submateri 2
  ▸ Materi 2
Modul 2
  ▸ ...
```
- Klik materi atau submateri → buka konten di panel kanan (URL `/member/lms/:courseId/:lessonId` tetap, karena keduanya row di `lms_lessons`)
- Materi tanpa konten (cuma "folder") → klik = expand/collapse, tidak ganti URL
- Prev/Next mengikuti urutan flat: Modul1>Materi1>Sub1>Sub2>Materi2>... → Modul2>...

## Detail teknis

**Migrasi SQL (urutan):**
1. `CREATE TABLE public.lms_modules (...)`
2. `GRANT SELECT, INSERT, UPDATE, DELETE ON public.lms_modules TO authenticated; GRANT ALL ... TO service_role;`
3. `ALTER TABLE ... ENABLE ROW LEVEL SECURITY`
4. Policy admin full + policy member SELECT jika `is_admin(auth.uid())` atau `EXISTS lms_enrollments` untuk course terkait
5. `ALTER TABLE lms_lessons ADD COLUMN module_id uuid REFERENCES lms_modules(id) ON DELETE CASCADE, ADD COLUMN parent_lesson_id uuid REFERENCES lms_lessons(id) ON DELETE CASCADE`
6. Backfill: untuk setiap course yang punya lesson tanpa module_id, buat 1 row `lms_modules` (title "Modul 1") lalu set `module_id` semua lesson tsb ke modul itu
7. Trigger `update_updated_at_column` untuk lms_modules

**Field `course_id` di `lms_lessons`** dipertahankan agar RLS & query existing tidak pecah (sekarang redundant dgn modul, tapi aman).

## Files yang berubah

- **Migrasi baru** (modules + alter lessons + backfill)
- `src/hooks/useLms.ts` — tambah module hooks, update lesson interface
- `src/pages/AdminLmsCourses.tsx` — UI 3-level
- `src/pages/MemberLmsLesson.tsx` — tree view + fix path `/lms/` → `/member/lms/`
- `src/integrations/supabase/types.ts` — regenerasi otomatis setelah migrasi
