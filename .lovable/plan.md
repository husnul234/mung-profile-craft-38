

# Fix Bank Prompt: Multi-Prompt Support + Link di Halaman Publik

## 2 Masalah yang Ditemukan

### 1. Link "Bank Prompt" di Curated Resources masih mengarah ke situs eksternal
Di database `free_resources`, item "Bank Prompt" masih memiliki link `https://bankpromptpakhusnulid.netlify.app/`. Perlu diubah ke `/bank-prompt` (internal) dan dibuka di tab yang sama (bukan `target="_blank"`).

### 2. Satu judul hanya bisa 1 prompt
Saat ini kolom `content` di tabel `prompts` hanya menyimpan 1 teks prompt. Perlu diubah agar 1 judul bisa memiliki beberapa prompt, masing-masing dengan tombol "Copy" sendiri.

---

## Solusi

### A. Update link Bank Prompt di database
- Update record di tabel `free_resources` agar link "Bank Prompt" mengarah ke `/bank-prompt`

### B. Update CompactResourcesCard untuk handle link internal
- Deteksi link yang dimulai dengan `/` dan gunakan React Router `Link` (tanpa `target="_blank"`) alih-alih `<a>` tag biasa

### C. Multi-prompt per judul
Tambah kolom baru `sections` (JSONB) di tabel `prompts` untuk menyimpan array prompt:
```
[
  { "label": "Prompt 1", "text": "Isi prompt pertama..." },
  { "label": "Prompt 2", "text": "Isi prompt kedua..." }
]
```

Jika `sections` kosong/null, fallback ke kolom `content` yang sudah ada (backward compatible).

### D. Update halaman detail (`BankPromptDetail.tsx`)
- Jika ada `sections`, tampilkan setiap prompt sebagai blok terpisah dengan label dan tombol "Copy" masing-masing
- Jika tidak ada sections, tampilkan `content` seperti sekarang (fallback)

### E. Update admin form (`AdminPrompts.tsx`)
- Tambahkan UI untuk menambah/hapus beberapa section prompt dalam satu judul
- Setiap section punya field label dan textarea konten

---

## Detail Teknis

### Database Migration
- `ALTER TABLE prompts ADD COLUMN sections JSONB DEFAULT NULL`

### File yang diubah:
1. **`src/components/CompactResourcesCard.tsx`** - Handle link internal vs eksternal
2. **`src/pages/BankPromptDetail.tsx`** - Render multi-section prompts dengan tombol copy per section
3. **`src/pages/AdminPrompts.tsx`** - Form dinamis untuk tambah/hapus prompt sections
4. **`src/hooks/usePrompts.ts`** - Update tipe Prompt untuk include `sections`

### Tidak berubah:
- Tabel/data lain
- Halaman publik listing (`BankPrompt.tsx`)
- RLS policies

