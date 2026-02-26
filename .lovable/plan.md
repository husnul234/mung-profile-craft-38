

# Tambah Fitur Portfolio di Biopage

## Ringkasan
Menambahkan halaman Portfolio untuk menampilkan semua karya kamu -- baik web, web app, CustomGPT, maupun Custom Gems -- dengan kategori yang jelas (Client Work, Paid Product, Free, Personal). Portfolio ini bisa dikelola dari admin dan ditampilkan di halaman publik.

## Kenapa Portfolio Penting?
Portfolio berbeda dari Free Apps atau CustomGPT/Gems karena Portfolio adalah **showcase semua karya** dalam satu tempat, termasuk yang berbayar dan untuk client. Ini menjadi bukti kredibilitas dan profesionalisme.

---

## 1. Database: Tabel `portfolios`

| Kolom | Tipe | Keterangan |
|-------|------|------------|
| id | uuid (PK) | Auto-generated |
| title | text (wajib) | Nama karya |
| description | text | Deskripsi singkat |
| url | text | Link ke karya (opsional, karena personal project mungkin tidak punya link publik) |
| image_url | text | Screenshot/preview |
| category | text (wajib) | Kategori: `client`, `paid`, `free`, `personal` |
| type | text (wajib) | Jenis karya: `website`, `web_app`, `custom_gpt`, `custom_gem`, `other` |
| tags | text[] | Tag tambahan untuk filtering (misal: "education", "AI", "productivity") |
| is_featured | boolean | Tampil di bagian atas / highlight |
| order_index | integer | Urutan tampil |
| is_active | boolean | Aktif/nonaktif |
| created_at, updated_at | timestamptz | Otomatis |

### RLS
- Admin: full CRUD
- Public: read active only

---

## 2. File Baru

### `src/hooks/usePortfolios.ts`
React Query hook untuk fetch data portfolio, dengan opsi filter by category/type.

### `src/pages/AdminPortfolios.tsx`
Halaman admin CRUD mengikuti pola AdminFreeApps:
- Form: Title, Description, URL, Image URL, Category (dropdown), Type (dropdown), Tags (comma-separated input), Is Featured (checkbox), Order Index
- Card list dengan badge kategori dan tipe
- Reorder naik/turun

### `src/pages/Portfolio.tsx`
Halaman publik `/portfolio` dengan:
- Header dengan judul dan deskripsi singkat
- Filter tabs berdasarkan kategori (All / Client Work / Paid Product / Free / Personal)
- Grid card responsif dengan:
  - Preview image
  - Badge kategori (warna berbeda per kategori) dan badge tipe
  - Judul dan deskripsi
  - Link "Lihat Karya" jika ada URL
- Item yang `is_featured` tampil lebih besar atau punya badge khusus

---

## 3. File yang Diubah

### `src/components/admin/AdminSidebar.tsx`
Tambah "Portfolio" (icon: `Briefcase`) di grup KONTEN.

### `src/App.tsx`
Tambah 2 route:
- `/admin/portfolios` -- AdminPortfolios
- `/portfolio` -- halaman publik

### `src/pages/Index.tsx`
Tambah tombol/link ke Portfolio di biopage (mirip tombol Member Area yang sudah ada), ditempatkan setelah Curated Resources.

---

## Detail Teknis

### Migration SQL
```sql
CREATE TABLE public.portfolios (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  url text,
  image_url text,
  category text NOT NULL DEFAULT 'personal',
  type text NOT NULL DEFAULT 'other',
  tags text[] DEFAULT '{}',
  is_featured boolean DEFAULT false,
  order_index integer NOT NULL DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE public.portfolios ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can do everything on portfolios"
  ON public.portfolios FOR ALL
  USING (is_admin(auth.uid()));

CREATE POLICY "Public can view active portfolios"
  ON public.portfolios FOR SELECT
  USING (is_active = true);

CREATE TRIGGER update_portfolios_updated_at
  BEFORE UPDATE ON public.portfolios
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
```

### Kategori dan Warna Badge
| Kategori | Label | Warna |
|----------|-------|-------|
| client | Client Work | blue |
| paid | Paid Product | emerald/green |
| free | Free | amber/yellow |
| personal | Personal | purple |

### Tipe Karya
| Value | Label |
|-------|-------|
| website | Website |
| web_app | Web App |
| custom_gpt | Custom GPT |
| custom_gem | Custom Gem |
| other | Lainnya |

### Ringkasan File
| Aksi | File |
|------|------|
| Baru | `src/hooks/usePortfolios.ts` |
| Baru | `src/pages/AdminPortfolios.tsx` |
| Baru | `src/pages/Portfolio.tsx` |
| Ubah | `src/components/admin/AdminSidebar.tsx` |
| Ubah | `src/App.tsx` |
| Ubah | `src/pages/Index.tsx` |

