

# Analisis & Rekomendasi Struktur Admin

## Temuan: Apa yang Sudah Ada & Apa yang Membingungkan

### 1. "Workshop Offline Optimalisasi AI untuk Pembelajaran" -- YA, HARDCODED
Di `CompactWorkshopCard.tsx` baris 45-49, judul dan deskripsi workshop di-hardcode langsung:
```
Workshop Offline Optimalisasi AI untuk Pembelajaran
Pelatihan hands-on bagi guru untuk mengintegrasikan AI...
```
Padahal data training items dan gallery sudah dinamis dari database (`workshop_items`). Hanya judul/deskripsi utama workshop yang masih hardcoded.

### 2. Menu Admin yang Membingungkan

Saat ini ada overlap dan penamaan yang kurang jelas:

| Menu Saat Ini | Isi Sebenarnya | Masalah |
|---|---|---|
| **Services & CTA** | CTA cards (Vibe Coding) + Service cards (Private AI Session, Grup) | Nama "Services" ambigu -- bisa berarti jasa |
| **Workshop & Training** | Daftar modul pelatihan + foto gallery | Hanya kelola item workshop, bukan info utama workshop |

User ingin:
- Menu **Workshop & Kelas** -- untuk kelola info workshop (judul, deskripsi, dll) + modul training
- Menu **Jasa** -- untuk kelola layanan (pembuatan website, aplikasi, Asisten AI, dll)

### 3. Rekomendasi: Tidak Perlu Tabel Baru

Kedua kebutuhan bisa dipenuhi dengan yang sudah ada:

**A. Workshop (hardcoded -> dinamis)**
- Tambah kolom `workshop_title` dan `workshop_description` di tabel `service_items` ATAU lebih simpel: gunakan `layout_preferences` untuk menyimpan judul & deskripsi workshop utama
- Menu "Workshop & Training" sudah ada, tinggal tambah field untuk edit judul/deskripsi utama workshop

**B. Jasa (pembuatan website, dll)**
- Tabel `service_items` sudah bisa menampung ini. Tinggal tambah type baru: `'jasa'`
- Atau rename menu "Services & CTA" menjadi lebih jelas

## Rencana Implementasi

### Perubahan Database
- Tambah migration: `ALTER TABLE service_items` -- tambah constraint agar type bisa `'cta' | 'service' | 'jasa'` (sebenarnya sudah text, jadi cukup di kode saja)
- Tidak perlu tabel baru

### Perubahan Kode

**1. `CompactWorkshopCard.tsx`** -- Ambil judul & deskripsi workshop dari `layout_preferences` (key: `workshop_header`) bukan hardcode. Fallback ke teks default jika belum diset.

**2. `AdminWorkshops.tsx`** -- Tambah section di atas "Training Items" untuk edit judul & deskripsi workshop utama (simpan di `layout_preferences` key `workshop_header`).

**3. `AdminServices.tsx`** -- Rename + tambah section ketiga untuk type `'jasa'`:
- CTA Cards (seperti sekarang)
- Featured Services (Private AI, Grup -- seperti sekarang)
- **Jasa & Layanan** (baru: Website, Aplikasi, Asisten AI, dll)

**4. `AdminSidebar.tsx`** -- Rename menu:
- "Services & CTA" -> "Services, CTA & Jasa"
- "Workshop & Training" tetap

**5. `useServices.ts`** -- Tambah hook `useJasaItems()` yang filter type `'jasa'`

**6. Landing page** -- Tampilkan section "Jasa & Layanan" di halaman utama (bisa di bawah Featured Services atau sebagai section terpisah). Buat komponen baru `JasaCards.tsx` atau integrasikan ke existing layout.

### File yang Diubah

| File | Aksi |
|---|---|
| `src/components/CompactWorkshopCard.tsx` | Ambil judul/deskripsi dari DB, bukan hardcode |
| `src/pages/AdminWorkshops.tsx` | Tambah form edit judul & deskripsi workshop utama |
| `src/pages/AdminServices.tsx` | Tambah section "Jasa & Layanan" (type: jasa) |
| `src/hooks/useServices.ts` | Tambah `useJasaItems()` |
| `src/components/admin/AdminSidebar.tsx` | Rename label menu |
| `src/pages/Index.tsx` | Tampilkan jasa di landing page |

