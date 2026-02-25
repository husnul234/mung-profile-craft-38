

# Tambah Menu "Free Apps" di Admin Panel

## Ringkasan
Menambahkan fitur CRUD "Free Apps" di sidebar admin kategori KONTEN. Setiap app memiliki **link URL** yang bisa diklik pengunjung untuk langsung menggunakan aplikasi tersebut.

## 1. Tabel Database: `free_apps`

| Kolom | Tipe | Keterangan |
|-------|------|------------|
| id | uuid (PK) | Auto-generated |
| title | text (wajib) | Nama aplikasi |
| description | text | Deskripsi singkat |
| **url** | **text (wajib)** | **Link ke aplikasi -- pengunjung klik untuk pakai** |
| image_url | text | Screenshot/icon aplikasi |
| order_index | integer (default 0) | Urutan tampil |
| is_active | boolean (default true) | Aktif/nonaktif |
| created_at | timestamptz | Otomatis |
| updated_at | timestamptz | Otomatis |

RLS: Admin full CRUD, public read active only.

## 2. File Baru

1. **`src/hooks/useFreeApps.ts`** -- React Query hook fetch data dari tabel `free_apps`
2. **`src/pages/AdminFreeApps.tsx`** -- Halaman CRUD admin (pola sama seperti AdminTutorials): daftar card, tombol tambah/edit/hapus/reorder, dialog form dengan field Title, Description, URL, Image URL, Order Index

## 3. File yang Diubah

1. **`src/components/admin/AdminSidebar.tsx`** -- Tambah item "Free Apps" (icon `AppWindow`) di grup KONTEN setelah "Bank Prompt"
2. **`src/App.tsx`** -- Tambah route `/admin/free-apps` dan import `AdminFreeApps`

## Detail Teknis

### Migration SQL
```sql
CREATE TABLE public.free_apps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  url text NOT NULL,
  image_url text,
  order_index integer NOT NULL DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE public.free_apps ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can do everything on free_apps"
  ON public.free_apps FOR ALL
  USING (is_admin(auth.uid()));

CREATE POLICY "Public can view active free_apps"
  ON public.free_apps FOR SELECT
  USING (is_active = true);

CREATE TRIGGER update_free_apps_updated_at
  BEFORE UPDATE ON public.free_apps
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
```

### Pola UI AdminFreeApps
Mengikuti pola AdminTutorials -- card list responsif mobile, dialog form untuk add/edit, alert dialog untuk delete, tombol reorder naik/turun.
