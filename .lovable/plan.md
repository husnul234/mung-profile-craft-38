## Perbaikan Auto-Prompt System

### 1. Buang "Slot Pagi/Siang/Sore" dari judul
- Update meta-prompt di `supabase/functions/auto-generate-prompt/index.ts`: tambah instruksi eksplisit **"DILARANG sebut slot/waktu (pagi/siang/sore) di title/description"**.
- Tambah sanitizer post-parse: regex strip `(slot pagi|slot siang|slot sore|pagi|siang|sore)` dari `title` (hanya yang di dalam tanda kurung di akhir, dan kata "slot ...") agar tetap aman.

### 2. Thumbnail default per kategori (bukan ikon otak)
Tambah 4 gambar default di `src/assets/auto-prompt/`:
- `thumb-guru.jpg` — papan tulis / kelas
- `thumb-content.jpg` — kamera / sosmed
- `thumb-product.jpg` — laptop / digital product
- `thumb-image.jpg` — kanvas desain / poster

Update `src/pages/BankPrompt.tsx` & `src/pages/BankPromptDetail.tsx`:
- Fallback ketika `image_url` kosong: pakai mapping dari `prompt_categories.name` → gambar default (Guru/Pendidikan → guru, Copywriting/Marketing → content, Digital Product → product, Poster/Image/Foto → image). Default akhir tetap ikon kalau tidak match.

### 3. Tambah segment baru: Image/Visual Creator
- Migration: tambah value `image_creator` ke enum `auto_prompt_segment`.
- Update rotasi di edge function: `SEGMENT_CYCLE = [guru, content_creator, digital_product_creator, image_creator]`, modulo 4. Tetap deterministic per `dayOfYear + slot`.
- Update label & UI di `src/hooks/useAutoPromptTopics.ts` (`SEGMENT_LABELS`) + `src/pages/AdminAutoPromptTopics.tsx` (`SEGMENTS` array, counts grid).
- Seed beberapa topik default segmen baru (poster edukasi, flyer promosi produk digital, photo manipulation thumbnail YouTube, dll).

### 4. Auto-generated prompt wajib punya kategori
- Mapping segment → `category_id` di edge function (hardcoded UUID dari tabel `prompt_categories`):
  - `guru` → MPI (atau buat kategori "Pendidikan" baru jika diinginkan)
  - `content_creator` → Copywriting
  - `digital_product_creator` → Marketing
  - `image_creator` → Poster
- Saat insert ke `prompts`, isi `category_id` sesuai segment.
- Backfill: update existing rows `is_auto_generated = true AND category_id IS NULL` dengan mapping yg sama (via migration).

### Pertanyaan kecil (opsional)
Untuk segment `guru`, kategori mana yang dipakai? Opsi:
- (A) MPI (sudah ada)
- (B) Buat kategori baru "Pendidikan"

Default plan: pakai MPI agar tidak menambah kategori baru. Konfirmasi jika ingin (B).