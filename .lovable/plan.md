

# Hapus Page Builder & Tambah Menu Admin Tutorials

## Ringkasan
Menghapus fitur Page Builder dari admin panel (sidebar, route, page) dan membuat menu admin baru "Tutorials" di sidebar untuk mengelola data tutorial YouTube yang saat ini masih hardcoded.

---

## Yang Dihapus

### 1. Hapus dari Sidebar
**File: `src/components/admin/AdminSidebar.tsx`**
- Hapus item `{ label: 'Page Builder', path: '/admin/page-builder', icon: Blocks }` dari array `adminNavItems`

### 2. Hapus Route
**File: `src/App.tsx`**
- Hapus `import AdminPageBuilder` (line 17)
- Hapus `<Route path="/admin/page-builder" ...>` (line 41)

### 3. Hapus Index.tsx referensi Block System
**File: `src/pages/Index.tsx`**
- Hapus import `BlockRenderer`, `useContentBlocks`, `useLayoutPreferences`, `SlotRenderer`
- Hapus logic `useDynamicBlocks` dan semua `SlotRenderer` calls
- Pertahankan semua komponen statis (CtaCard, WorkshopCard, dst.) karena ini yang dipakai

### File Page Builder TIDAK dihapus (aman dibiarkan):
- `src/pages/AdminPageBuilder.tsx` -- tidak di-route lagi, jadi tidak bisa diakses
- `src/components/blocks/` folder -- tidak di-import lagi dari public page

---

## Yang Ditambah

### 4. Tabel Database `tutorials`
Buat tabel baru untuk menyimpan data tutorial YouTube:
- `id` (uuid, primary key)
- `title` (text, not null)
- `url` (text, not null)
- `duration` (text, nullable) -- misal "10 min"
- `platform` (text, default 'YouTube')
- `thumbnail_url` (text, nullable)
- `is_active` (boolean, default true)
- `order_index` (integer, default 0)
- `created_at` (timestamptz)
- RLS: public SELECT, admin-only INSERT/UPDATE/DELETE

### 5. Admin Tutorials Page
**File baru: `src/pages/AdminTutorials.tsx`**
- CRUD interface untuk tutorial YouTube
- Form: title, URL YouTube, duration, platform, thumbnail URL
- List view mengikuti pattern mobile-first yang sudah ada (seperti AdminTools)
- Drag/reorder atau tombol move up/down

### 6. Tambah Route & Sidebar
**File: `src/App.tsx`**
- Tambah `import AdminTutorials`
- Tambah `<Route path="/admin/tutorials" element={<AdminTutorials />} />`

**File: `src/components/admin/AdminSidebar.tsx`**
- Tambah item `{ label: 'Tutorials', path: '/admin/tutorials', icon: Youtube }` (dari lucide-react)

### 7. Hook `useTutorials`
**File baru: `src/hooks/useTutorials.ts`**
- Fetch tutorials dari tabel `tutorials` (is_active = true, order by order_index)
- Digunakan oleh `CompactTutorialCard`

### 8. Update CompactTutorialCard
**File: `src/components/CompactTutorialCard.tsx`**
- Hapus data hardcoded `defaultItems`
- Gunakan `useTutorials()` hook untuk ambil data dari database
- Tampilkan loading skeleton saat fetching

---

## Struktur Sidebar Setelah Perubahan

```text
Admin Menu
-----------
Dashboard
Profile Settings
Pengumuman
Services & CTA
Free Resources
Products
Workshop & Training
Tutorials          <-- BARU
Tools
Analytics Details
```

---

## Teknis

### Database Migration:
```sql
CREATE TABLE public.tutorials (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  title text NOT NULL,
  url text NOT NULL,
  duration text,
  platform text DEFAULT 'YouTube',
  thumbnail_url text,
  is_active boolean DEFAULT true,
  order_index integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE public.tutorials ENABLE ROW LEVEL SECURITY;

-- Public read
CREATE POLICY "Anyone can view active tutorials"
  ON public.tutorials FOR SELECT
  USING (is_active = true);

-- Admin write
CREATE POLICY "Admins can manage tutorials"
  ON public.tutorials FOR ALL
  USING (public.is_admin(auth.uid()));

-- Seed existing hardcoded data
INSERT INTO public.tutorials (title, url, duration, platform, order_index) VALUES
  ('Custom GPT Setup Guide', 'https://www.youtube.com/@miztergood4473', '10 min', 'YouTube', 0),
  ('Gemini Game Gen', 'https://www.youtube.com/@miztergood4473', '15 min', 'YouTube', 1);
```

### Files yang Diubah (4):
1. `src/components/admin/AdminSidebar.tsx` -- hapus Page Builder, tambah Tutorials
2. `src/App.tsx` -- hapus route page-builder, tambah route tutorials
3. `src/pages/Index.tsx` -- hapus block system logic
4. `src/components/CompactTutorialCard.tsx` -- gunakan data dari DB

### Files Baru (3):
1. `src/pages/AdminTutorials.tsx` -- admin CRUD page
2. `src/hooks/useTutorials.ts` -- data hook
3. Database migration -- tabel tutorials

### Tidak Berubah:
- Semua komponen public page lainnya tetap
- Admin pages lain tidak terpengaruh
- Tabel `content_blocks` tetap ada di DB (tidak dihapus, hanya tidak dipakai)
