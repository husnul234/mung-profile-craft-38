

# Member Area: Pusat Materi Promosi Produk Digital

## Ringkasan
Membuat halaman Member Area di mana user yang terdaftar bisa mengakses materi promosi (gambar/banner, caption, video, bundle) berdasarkan level membership mereka. Admin bisa CRUD materi dan mengelola level akses member.

---

## Konsep Tier/Level

```text
+------------------+---------------------+------------------------+
|     FREE         |     PREMIUM         |       VIP              |
+------------------+---------------------+------------------------+
| Akses materi     | Semua materi FREE + | Semua materi PREMIUM + |
| yang ditandai    | materi premium      | materi VIP eksklusif   |
| "free"           | (caption, banner)   | (video, bundle)        |
+------------------+---------------------+------------------------+
| Gratis setelah   | Diatur admin        | Diatur admin           |
| registrasi       | (manual assign)     | (manual assign)        |
+------------------+---------------------+------------------------+
```

---

## Arsitektur Fitur

### A. Database (4 tabel baru + 1 bucket storage)

**1. Tabel `member_profiles`**
- `id` (uuid, PK)
- `user_id` (uuid, references auth.users, unique)
- `full_name` (text)
- `whatsapp` (text, nullable)
- `tier` (enum: free, premium, vip) -- default 'free'
- `is_approved` (boolean, default true)
- `created_at`, `updated_at`

**2. Tabel `promo_materials`** (materi promosi yang di-CRUD admin)
- `id` (uuid, PK)
- `title` (text)
- `description` (text, nullable)
- `type` (enum: image, caption, video, bundle)
- `min_tier` (enum: free, premium, vip) -- level minimum untuk akses
- `product_id` (uuid, nullable, FK ke products) -- opsional, link ke produk tertentu
- `order_index` (integer)
- `is_active` (boolean, default true)
- `created_at`, `updated_at`

**3. Tabel `promo_material_files`** (file-file dalam satu materi)
- `id` (uuid, PK)
- `material_id` (uuid, FK ke promo_materials)
- `file_url` (text) -- URL dari storage
- `file_type` (text: image, video, text)
- `file_name` (text)
- `caption` (text, nullable) -- untuk teks/caption
- `order_index` (integer)
- `created_at`

**4. Storage bucket `promo-materials`** (public: false, hanya member yang bisa akses)

### B. Halaman & Komponen Baru

**Public / Member Side:**

1. **`/member/register`** -- Halaman registrasi member (email + password + nama + WA)
2. **`/member/login`** -- Halaman login member
3. **`/member/dashboard`** -- Dashboard member, daftar materi yang bisa diakses sesuai tier
4. **`/member/material/:id`** -- Detail materi (download gambar, copy caption, tonton video)

**Admin Side:**

5. **`/admin/members`** -- Daftar member, ubah tier, approve/block
6. **`/admin/promo-materials`** -- CRUD materi promosi (upload gambar, tulis caption, embed video, buat bundle)

### C. Alur User

```text
User buka link -> Register (email+password+nama)
    -> Email verifikasi -> Login
    -> Dashboard Member (lihat materi sesuai tier)
    -> Klik materi -> Lihat detail (download/copy/tonton)

Admin -> /admin/members -> Lihat daftar member -> Ubah tier
Admin -> /admin/promo-materials -> Tambah materi -> Set min_tier
```

### D. RLS (Row Level Security)

- `member_profiles`: User hanya bisa baca profil sendiri. Admin bisa CRUD semua.
- `promo_materials`: User bisa SELECT jika `is_active = true` AND tier user >= min_tier materi. Admin bisa CRUD semua.
- `promo_material_files`: Akses mengikuti parent material (join check).
- Storage `promo-materials`: Authenticated users bisa download. Upload hanya admin.

---

## Detail Teknis

### Files baru yang akan dibuat:

1. `src/pages/MemberRegister.tsx` -- Form registrasi member
2. `src/pages/MemberLogin.tsx` -- Form login member
3. `src/pages/MemberDashboard.tsx` -- Dashboard materi (grid card dengan badge tier)
4. `src/pages/MemberMaterialDetail.tsx` -- Detail & download materi
5. `src/pages/AdminMembers.tsx` -- Admin kelola member & tier
6. `src/pages/AdminPromoMaterials.tsx` -- Admin CRUD materi promosi
7. `src/hooks/useMemberAuth.ts` -- Hook untuk auth member (login, register, session)
8. `src/hooks/usePromoMaterials.ts` -- Hook fetch materi sesuai tier
9. `src/components/member/MemberLayout.tsx` -- Layout wrapper untuk member pages
10. `src/components/member/MaterialCard.tsx` -- Card materi di dashboard
11. `src/components/member/TierBadge.tsx` -- Badge level (FREE/PREMIUM/VIP)

### Files yang diubah:

12. `src/App.tsx` -- Tambah routes baru untuk member & admin
13. `src/components/admin/AdminSidebar.tsx` -- Tambah menu Members & Promo Materials
14. `src/pages/Index.tsx` -- Tambah CTA "Member Area" di public page

### Database migrations:

- Enum `member_tier` (free, premium, vip)
- Enum `material_type` (image, caption, video, bundle)
- Tabel `member_profiles` + RLS
- Tabel `promo_materials` + RLS
- Tabel `promo_material_files` + RLS
- Storage bucket `promo-materials`
- Trigger auto-create member_profiles saat user register
- Function `get_member_tier` (security definer) untuk RLS check

### Tidak ada perubahan pada:
- Tabel existing (products, workshop_items, dll)
- Auth admin (tetap terpisah dari member auth)
- Tema/styling system

---

## Catatan Penting

- Auth member **terpisah** dari auth admin. Keduanya pakai sistem auth yang sama (email/password) tapi role-nya berbeda: admin ada di `user_roles`, member ada di `member_profiles`.
- Tier default saat register adalah **free**. Admin bisa upgrade ke premium/vip dari panel admin.
- Materi bertipe **bundle** adalah kumpulan files (gambar + caption + video) dalam satu `promo_materials` entry dengan multiple `promo_material_files`.
- File disimpan di storage bucket, bukan di database. Database hanya menyimpan URL referensi.

