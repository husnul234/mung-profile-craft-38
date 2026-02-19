

# Bank Prompt Management - Dengan Halaman Preview Detail

## Ringkasan
Membuat sistem **Bank Prompt** lengkap dengan halaman listing (card grid), halaman detail/preview per prompt, dan admin panel. Tanpa login untuk pengunjung.

## Fitur Utama (Berdasarkan Video)

### Halaman Publik

**1. Halaman Listing `/bank-prompt`**
- Header: logo + judul "Bank Prompt by pakhusnul.id"
- Search bar untuk cari prompt
- Filter dropdown: "All Categories" dan "All Types"
- Grid card 3 kolom (responsive):
  - Gambar/thumbnail prompt
  - Badge kategori (warna ungu seperti di video)
  - Judul prompt
  - Tag platform/tipe (misal: "Gemini", "Image")
  - Tombol "View Details"
- Tanpa login

**2. Halaman Detail `/bank-prompt/:id`**
- Tombol "Back to Dashboard"
- Layout 2 kolom:
  - **Kiri**: Card info prompt (gambar, judul, tags, kategori, tanggal dibuat, status)
  - **Kanan**: Area prompt teks (dark background, font monospace) + tombol **"Copy Prompt"** di pojok kanan atas
- Tombol "Add to Favorites" (opsional, bisa ditambahkan nanti)

### Halaman Admin `/admin/prompts`
- CRUD kategori prompt
- CRUD prompt: judul, konten/teks prompt, kategori, tipe/platform tags, gambar (upload), status (Published/Draft)
- Menu "Bank Prompt" di sidebar admin

---

## Detail Teknis

### Database (Migration SQL)

**Tabel `prompt_categories`:**
| Kolom | Tipe | Keterangan |
|-------|------|------------|
| id | UUID (PK) | Auto-generate |
| name | TEXT | Nama kategori (Writing, Coding, Marketing, SEO, Business, dll) |
| description | TEXT | Deskripsi opsional |
| order_index | INT | Urutan tampil |
| is_active | BOOL | Default true |
| created_at | TIMESTAMPTZ | Auto |

**Tabel `prompts`:**
| Kolom | Tipe | Keterangan |
|-------|------|------------|
| id | UUID (PK) | Auto-generate |
| category_id | UUID (FK) | Referensi ke prompt_categories |
| title | TEXT | Judul prompt |
| content | TEXT | Teks prompt yang bisa di-copy |
| description | TEXT | Deskripsi singkat (opsional) |
| image_url | TEXT | URL gambar/thumbnail |
| tags | TEXT[] | Array tag seperti ["Gemini", "Image"] |
| status | TEXT | 'published' atau 'draft' |
| order_index | INT | Urutan |
| is_active | BOOL | Default true |
| created_at | TIMESTAMPTZ | Auto |

**RLS Policies:**
- Public: SELECT pada prompt_categories dan prompts yang `is_active = true` dan `status = 'published'`
- Admin: ALL access (menggunakan fungsi `is_admin` yang sudah ada)

**Storage bucket:** `prompt-images` untuk upload gambar prompt

### File Baru

1. **`src/pages/BankPrompt.tsx`** - Halaman listing publik
   - Search + filter kategori + filter tipe
   - Grid card dengan gambar, badge kategori, judul, tags, tombol "View Details"
   - Dark/light theme mengikuti tema situs

2. **`src/pages/BankPromptDetail.tsx`** - Halaman detail/preview
   - Layout 2 kolom: info card (kiri) + prompt text area (kanan)
   - Tombol "Copy Prompt" untuk salin teks
   - Tombol back ke listing
   - Responsive (stack di mobile)

3. **`src/pages/AdminPrompts.tsx`** - Admin CRUD
   - Tab/section untuk kelola kategori dan prompt
   - Form: judul, konten prompt (textarea besar), pilih kategori, input tags, upload gambar, status
   - Tabel daftar prompt dengan edit/delete

4. **`src/hooks/usePrompts.ts`** - Hook untuk data
   - `usePromptCategories()` - fetch kategori
   - `usePrompts(categoryId?, search?)` - fetch prompt dengan filter
   - `usePromptDetail(id)` - fetch satu prompt untuk halaman detail
   - Mutasi: create, update, delete untuk admin

### File yang Diubah

- **`src/App.tsx`** - Tambah 3 route: `/bank-prompt`, `/bank-prompt/:id`, `/admin/prompts`
- **`src/components/admin/AdminSidebar.tsx`** - Tambah menu "Bank Prompt"

### Tidak Berubah
- Database tabel lain
- Halaman admin lain
- Hook/komponen yang sudah ada
- RLS policies tabel lain

