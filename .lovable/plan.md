

# Tambah CRUD CustomGPT/Gems dan Others

## Ringkasan
Menambahkan dua modul CRUD baru di admin panel, masing-masing dengan tabel database, halaman admin, halaman publik, dan integrasi di Curated Resources -- mengikuti pola yang sama seperti Free Apps.

## 1. CustomGPT/Gems

Koleksi link custom GPT yang sudah kamu buat. Pengunjung bisa klik untuk langsung menggunakan GPT tersebut.

### Database: Tabel `custom_gpts`
| Kolom | Tipe | Keterangan |
|-------|------|------------|
| id | uuid (PK) | Auto-generated |
| title | text (wajib) | Nama GPT |
| description | text | Deskripsi singkat |
| url | text (wajib) | Link ke ChatGPT/Gemini |
| image_url | text | Icon/screenshot GPT |
| order_index | integer | Urutan tampil |
| is_active | boolean | Aktif/nonaktif |
| created_at, updated_at | timestamptz | Otomatis |

RLS: Admin full CRUD, public read active only.

### File Baru
- `src/hooks/useCustomGpts.ts` -- React Query hook
- `src/pages/AdminCustomGpts.tsx` -- Halaman CRUD admin
- `src/pages/CustomGpts.tsx` -- Halaman publik galeri GPT (route `/custom-gpts`)

### Halaman Publik
Grid card mirip Free Apps: gambar preview, judul, deskripsi, dan link langsung ke GPT di tab baru.

---

## 2. Others

Resources lain-lain yang tidak masuk kategori Tutorial, Bank Prompt, Free Apps, atau CustomGPT/Gems.

### Database: Tabel `other_resources`
| Kolom | Tipe | Keterangan |
|-------|------|------------|
| id | uuid (PK) | Auto-generated |
| title | text (wajib) | Nama resource |
| description | text | Deskripsi singkat |
| url | text (wajib) | Link ke resource |
| image_url | text | Screenshot/icon |
| order_index | integer | Urutan tampil |
| is_active | boolean | Aktif/nonaktif |
| created_at, updated_at | timestamptz | Otomatis |

RLS: Admin full CRUD, public read active only.

### File Baru
- `src/hooks/useOtherResources.ts` -- React Query hook
- `src/pages/AdminOtherResources.tsx` -- Halaman CRUD admin
- `src/pages/OtherResources.tsx` -- Halaman publik (route `/other-resources`)

---

## 3. Perubahan pada File yang Ada

### `src/components/admin/AdminSidebar.tsx`
Tambah dua menu baru di grup KONTEN:
- "CustomGPT/Gems" (icon: `Sparkles`)
- "Others" (icon: `FolderOpen`)

### `src/App.tsx`
Tambah 4 route baru:
- `/admin/custom-gpts` -- AdminCustomGpts
- `/admin/other-resources` -- AdminOtherResources
- `/custom-gpts` -- halaman publik CustomGpts
- `/other-resources` -- halaman publik OtherResources

### Database: Update `free_resources`
Update link pada record "CustomGPT Gems" menjadi `/custom-gpts` (internal route) dan "Others" menjadi `/other-resources` (internal route), agar navigasi dari Curated Resources mengarah ke halaman internal baru.

---

## Detail Teknis

### Migration SQL (1 migration, 2 tabel)
```sql
-- Tabel custom_gpts
CREATE TABLE public.custom_gpts (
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
ALTER TABLE public.custom_gpts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can do everything on custom_gpts"
  ON public.custom_gpts FOR ALL USING (is_admin(auth.uid()));
CREATE POLICY "Public can view active custom_gpts"
  ON public.custom_gpts FOR SELECT USING (is_active = true);
CREATE TRIGGER update_custom_gpts_updated_at
  BEFORE UPDATE ON public.custom_gpts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Tabel other_resources
CREATE TABLE public.other_resources (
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
ALTER TABLE public.other_resources ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can do everything on other_resources"
  ON public.other_resources FOR ALL USING (is_admin(auth.uid()));
CREATE POLICY "Public can view active other_resources"
  ON public.other_resources FOR SELECT USING (is_active = true);
CREATE TRIGGER update_other_resources_updated_at
  BEFORE UPDATE ON public.other_resources
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
```

### Ringkasan File
| Aksi | File |
|------|------|
| Baru | `src/hooks/useCustomGpts.ts` |
| Baru | `src/hooks/useOtherResources.ts` |
| Baru | `src/pages/AdminCustomGpts.tsx` |
| Baru | `src/pages/AdminOtherResources.tsx` |
| Baru | `src/pages/CustomGpts.tsx` |
| Baru | `src/pages/OtherResources.tsx` |
| Ubah | `src/components/admin/AdminSidebar.tsx` |
| Ubah | `src/App.tsx` |
| Data | Update 2 record di `free_resources` (link internal) |

