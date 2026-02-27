

# Konten Teks Langsung di Materi Promosi (Tanpa Google Docs)

## Masalah
Saat ini materi promosi bertipe teks (Copy Promosi, Prompt Banner) menggunakan link ke Google Docs yang tidak mobile-friendly untuk menyalin konten.

## Solusi
Tambahkan tipe file **"Teks/Copy"** pada materi promosi, sehingga admin bisa langsung menulis konten teks di dalam aplikasi dan member bisa melihat serta menyalin konten tersebut dengan tombol copy -- mirip pengalaman di Bank Prompt.

---

## Perubahan

### 1. Database: Tambah kolom `content` di `promo_material_files`
Kolom `caption` yang ada terlalu pendek untuk konten panjang. Tambahkan kolom `content` (TEXT, nullable) untuk menyimpan teks panjang (copy promosi, prompt, dsb).

```sql
ALTER TABLE promo_material_files ADD COLUMN content text;
```

### 2. Admin UI (`AdminPromoMaterials.tsx`)
Tambahkan mode ketiga **"Teks"** di samping "Upload" dan "Link":
- Tombol mode: Upload | Link | **Teks**
- Saat mode Teks aktif:
  - Input "Judul/Label" (disimpan ke `file_name`)
  - Textarea besar untuk konten teks (disimpan ke `content`)
  - `file_type` = `'text'`, `file_url` = `'#'` (placeholder karena not nullable)
- Berlaku di form tambah file baru maupun staged files di dialog

### 3. Member View (`MemberMaterialDetail.tsx`)
Update tampilan untuk `file_type === 'text'`:
- Tampilkan konten dari kolom `content` (bukan `caption`)
- Styling mirip Bank Prompt: background gelap, font monospace, pre-wrap
- Tombol **"Salin"** yang menyalin seluruh konten ke clipboard
- Tampilkan label/judul file di atas konten

### 4. Hook (`usePromoMaterials.ts`)
Update interface `PromoMaterialFile` untuk menambahkan field `content: string | null`.

---

## Detail Teknis

| Aksi | File |
|------|------|
| Migrasi DB | Tambah kolom `content` ke `promo_material_files` |
| Ubah | `src/hooks/usePromoMaterials.ts` - tambah field `content` di interface |
| Ubah | `src/pages/AdminPromoMaterials.tsx` - tambah mode "Teks" di form file |
| Ubah | `src/pages/MemberMaterialDetail.tsx` - tampilan teks dengan tombol copy |

### Alur Admin
```text
Admin buka materi -> Tambah File -> Pilih mode "Teks"
  -> Isi judul (misal: "Copy Promo WhatsApp")
  -> Isi konten teks di textarea
  -> Simpan
```

### Alur Member
```text
Member buka detail materi -> Lihat konten teks langsung di halaman
  -> Klik "Salin" -> Konten tersalin ke clipboard
  -> Paste di WhatsApp/email/dll
```

