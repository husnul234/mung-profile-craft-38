# Update Log: Menu Khusus GitHub Repositories (4-Tier Access Control)

- **Tanggal**: 19 September 2026
- **File**: `logs/log-menu-github-repos.190926.md`
- **Konteks**: Penambahan menu khusus GitHub Repositories dengan sistem kontrol hak akses 4 tier (Publik, Member Free, Member Premium, Member VIP).
- **Status Git**: Committed (`1c5ec02`) & Pushed to `origin/main`.

---

## 1. Latar Belakang & Keputusan Arsitektur

### Diskusi Awal
Pengguna berencana membagikan repositori GitHub yang dimiliki dan mempertimbangkan apakah dimasukkan ke menu "Others" atau dibuatkan menu tersendiri tanpa membuat sidebar terlalu padat.

### Evaluasi Opsi:
- **Opsi 1**: Masuk ke menu "Others" dengan filter/tab khusus.
- **Opsi 2**: Masuk ke menu "Portfolio" / "Free Apps" sebagai link source code proyek.
- **Opsi 3 (Dipilih)**: Membuat menu khusus mandiri (**"GitHub Repos"**) dengan sistem hak akses membership lengkap (4 tier), terintegrasi ke seluruh sidebar (Publik, Member, dan Admin), serta penambahan icon GitHub pada social links.

---

## 2. Struktur Hak Akses (4-Tier Matrix)

Sistem hak akses mengadopsi standar baku platform (`resourceAccess`):
1. **Publik (`public`)**: Terbuka untuk umum tanpa perlu login.
2. **Member Free (`free`)**: Terbuka untuk member yang login (Free, Premium, VIP). Pengunjung belum login diarahkan ke `/member/login`.
3. **Member Premium (`premium`)**: Eksklusif untuk member Premium & VIP aktif. Member Free diarahkan ke `/member/subscription`.
4. **Member VIP (`vip`)**: Eksklusif kasta tertinggi VIP. Member di bawah VIP diarahkan ke `/member/subscription`.

---

## 3. Skema Database & Migrasi SQL

### File Migrasi:
- `github_repos.sql` (Root convenience copy)
- `supabase/migrations/20260919120000_create_github_repos.sql`

### Definisi DDL:
```sql
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'prompt_access_tier') THEN
    CREATE TYPE public.prompt_access_tier AS ENUM ('public','free','premium','vip');
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS public.github_repos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  repo_url text NOT NULL,
  demo_url text,
  language text,
  tech_stack text[] DEFAULT '{}'::text[],
  stars_count integer DEFAULT 0,
  order_index integer NOT NULL DEFAULT 0,
  is_active boolean DEFAULT true,
  access_tier public.prompt_access_tier NOT NULL DEFAULT 'public',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE public.github_repos ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins can do everything on github_repos" ON public.github_repos;
CREATE POLICY "Admins can do everything on github_repos"
  ON public.github_repos FOR ALL USING (public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "Public can view active github_repos" ON public.github_repos;
CREATE POLICY "Public can view active github_repos"
  ON public.github_repos FOR SELECT USING (is_active = true);

DROP TRIGGER IF EXISTS update_github_repos_updated_at ON public.github_repos;
CREATE TRIGGER update_github_repos_updated_at
  BEFORE UPDATE ON public.github_repos
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
```

---

## 4. Rincian File yang Dibuat & Dimodifikasi

### File Baru:
1. **`github_repos.sql`**: Skrip SQL untuk dijalankan di Supabase SQL Editor.
2. **`supabase/migrations/20260919120000_create_github_repos.sql`**: Berkas migrasi database standar Supabase.
3. **`src/hooks/useGithubRepos.ts`**: TanStack Query hook untuk mengambil data repositori dari Supabase terurut `order_index`.
4. **`src/pages/AdminGithubRepos.tsx`**: Halaman manajemen admin CRUD lengkap (dialog form, toggle active, reorder up/down, filter tier & search).
5. **`src/pages/GithubRepos.tsx`**: Halaman publik modern dengan hero banner, search bar, language chip filter, tier filter, card gradient, badge membership, live demo button, dan tombol copy URL repo.

### File Dimodifikasi:
1. **`src/App.tsx`**:
   - Menambahkan routing `/github-repos` dan alias `/repos`.
   - Menambahkan route admin `/admin/github-repos`.
2. **`src/components/public/PublicSidebar.tsx`**:
   - Menambahkan navigasi `GitHub Repos` pada grup *Sumber Belajar*.
   - Menambahkan tautan GitHub (`https://github.com/husnul234`) pada `SOCIAL_LINKS` footer sidebar.
3. **`src/components/member/MemberLayout.tsx`**:
   - Menambahkan menu `GitHub Repos` pada grup *Sumber Belajar* di dashboard member.
4. **`src/components/admin/AdminSidebar.tsx`**:
   - Menambahkan menu `GitHub Repos` pada grup *KONTEN* di sidebar admin.

---

## 5. Hasil Uji & Verifikasi

1. **Build Verification (`npm run build`)**:
   - Berhasil diproses oleh Vite tanpa kesalahan sintaks / tipe TypeScript (`✓ built in 24.76s`).
2. **Git Version Control**:
   - Seluruh perubahan telah ditambahkan (`git add .`), dikomit dengan pesan `"menu repo github"`, dan dipush ke branch `main`.
