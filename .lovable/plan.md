

# Enhanced Media Preview di Bank Prompt

## Ringkasan
Menambahkan kemampuan preview media di halaman detail prompt:
- **Gambar**: Klik untuk melihat ukuran penuh (lightbox/modal)
- **Video**: Bisa diputar langsung di halaman
- **Website**: Ada tombol link untuk membuka preview website hasil prompt

## Perubahan Database

Tambah 2 kolom baru di tabel `prompts`:
- `preview_url` (TEXT, nullable) - URL untuk preview hasil prompt (video URL / website URL)
- `preview_type` (TEXT, default 'image') - Tipe preview: `image`, `video`, atau `website`

Jika `preview_type = image`, gambar yang sudah ada di `image_url` bisa diklik untuk dilihat full size.
Jika `preview_type = video`, `preview_url` berisi link video (YouTube/embed) yang ditampilkan sebagai player.
Jika `preview_type = website`, `preview_url` berisi link website yang bisa diklik.

## Perubahan File

### 1. `src/pages/BankPromptDetail.tsx`
- Tambah lightbox modal: klik gambar di info card membuka dialog full-size
- Jika `preview_type = video`: tampilkan video player (iframe YouTube/embed) di area kiri
- Jika `preview_type = website`: tampilkan tombol "Lihat Website" dengan link ke `preview_url`
- Import Dialog dari UI components

### 2. `src/pages/BankPrompt.tsx`  
- Klik gambar di card bisa langsung buka lightbox (opsional, bisa juga hanya di detail page)

### 3. `src/pages/AdminPrompts.tsx`
- Tambah field "Tipe Preview" (select: Image / Video / Website)
- Tambah field "Preview URL" (muncul jika tipe = video atau website)
- Update form save logic

### 4. `src/hooks/usePrompts.ts`
- Update interface `Prompt` dengan `preview_url` dan `preview_type`

## Detail Teknis

### Lightbox untuk Gambar
Menggunakan Dialog dari Radix UI yang sudah terinstall. Klik gambar membuka modal dengan gambar full-size dan tombol close.

### Video Player
Deteksi YouTube URL dan konversi ke embed URL. Tampilkan dalam iframe dengan aspect ratio 16:9.

### Website Preview
Tombol "Buka Website" dengan icon ExternalLink yang membuka tab baru.

