
# Tambah Tema "Light Clean" (Background Putih)

## Ringkasan
Menambahkan opsi tema baru **"Light Clean"** pada Theme Selector. Tema ini menggunakan background putih/abu-abu sangat muda dengan card putih, teks gelap, dan border abu-abu halus -- persis seperti di screenshot referensi.

---

## Tantangan Utama
Semua komponen public page saat ini menggunakan warna dark-theme yang di-hardcode langsung (contoh: `text-white`, `bg-white/[0.03]`, `border-white/[0.08]`). Untuk tema light, kita perlu **menimpa** warna-warna ini via CSS class `.light-clean` pada parent container, sehingga tidak perlu mengubah setiap komponen satu per satu.

---

## Perubahan

### 1. Tambah tipe `'light-clean'` ke Theme system
**File: `src/hooks/useTheme.ts`**
- Tambah `'light-clean'` ke union type `Theme`
- Tambah background: `'#f8fafc'` (slate-50, warna putih keabu-abuan)
- Update `applyThemeClass` untuk menambah class `light-clean` ke `document.documentElement`

### 2. Tambah opsi di Theme Selector
**File: `src/components/ThemeSelector.tsx`**
- Tambah `'light-clean'` ke union type
- Tambah entry: `{ name: 'Light Clean', value: 'light-clean', gradient: 'from-gray-100 to-white' }`

### 3. CSS overrides untuk tema light
**File: `src/index.css`**
- Tambah class `.light-clean` dengan CSS variables (background putih, foreground gelap, card putih, border abu-abu)
- Tambah **override rules** `.light-clean` yang menimpa warna hardcoded di komponen:
  - `.light-clean .text-white` -> color: dark (slate-900)
  - `.light-clean .text-slate-400` -> color: slate-500
  - `.light-clean .text-slate-500` -> color: slate-600
  - `.light-clean .bg-white\/\[0\.03\]` -> background: white
  - `.light-clean .border-white\/\[0\.08\]` -> border-color: slate-200
  - `.light-clean .bg-white\/\[0\.05\]` -> background: slate-50
  - Dan seterusnya untuk elemen-elemen glassmorphism lainnya

### 4. Update komponen-komponen utama untuk mendukung light theme
**File-file yang perlu sedikit penyesuaian:**
- `src/pages/Index.tsx` -- container background dan text color menggunakan CSS variable
- `src/components/ProfileHeader.tsx` -- toggle theme sekarang bisa cycle ke light-clean; warna nama dan bio mengikuti foreground variable
- `src/components/GuruMahirCard.tsx` -- teks dan border mengikuti theme
- `src/components/CompactWorkshopCard.tsx` -- teks mengikuti theme
- `src/components/SesiPrivateCard.tsx` -- teks mengikuti theme
- `src/components/CompactProductsCard.tsx` -- teks dan button mengikuti theme
- `src/components/CompactResourcesCard.tsx` -- teks mengikuti theme
- `src/components/CompactTutorialCard.tsx` -- teks mengikuti theme
- `src/components/CompactContactCard.tsx` -- input dan teks mengikuti theme
- `src/components/Footer.tsx` -- teks mengikuti theme
- `src/components/ComingSoonCard.tsx` -- teks mengikuti theme

### 5. Profile Header toggle update
**File: `src/components/ProfileHeader.tsx`**
- Update `toggleTheme` agar cycle: `dark-blue` -> `light-clean` -> `dark-grey` -> `dark-blue`
- Icon: Sun untuk light, Moon untuk dark

---

## Pendekatan Teknis

Daripada refactor seluruh codebase untuk CSS variables (terlalu besar), kita akan:

1. **Mengganti warna hardcoded di komponen** dari `text-white` menjadi `text-foreground`, `text-slate-400` menjadi `text-muted-foreground`, dst. Ini memanfaatkan CSS variable system yang sudah ada di `:root`.
2. **Menambah `.light-clean` CSS variable block** di `index.css` yang set foreground/card/border ke warna light.
3. **Background body** di-set via JavaScript (`useTheme`) ke `#f8fafc` saat light-clean aktif.

Dengan cara ini, saat tema `light-clean` dipilih:
- Background halaman: putih/abu-abu muda
- Card: background putih, border abu-abu halus
- Teks: gelap (slate-900)
- Aksen: Emerald tetap (CTA button hijau)
- Overall feel: bersih, profesional, seperti di screenshot

---

## Files yang Diubah (13):
1. `src/hooks/useTheme.ts`
2. `src/components/ThemeSelector.tsx`
3. `src/index.css`
4. `src/pages/Index.tsx`
5. `src/components/ProfileHeader.tsx`
6. `src/components/CtaCard.tsx`
7. `src/components/GuruMahirCard.tsx`
8. `src/components/CompactWorkshopCard.tsx`
9. `src/components/SesiPrivateCard.tsx`
10. `src/components/CompactProductsCard.tsx`
11. `src/components/CompactResourcesCard.tsx`
12. `src/components/CompactTutorialCard.tsx`
13. `src/components/CompactContactCard.tsx`
14. `src/components/Footer.tsx`
15. `src/components/ComingSoonCard.tsx`

## Tidak Ada Perubahan:
- Database
- Admin panel styling
- Hooks / data fetching
