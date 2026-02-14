

# Redesign Premium Bio Page - High-End Tech Portfolio

## Ringkasan

Redesign total bio page menjadi tampilan premium, minimalis, dan modern mengikuti referensi screenshot yang diberikan. Fokus pada: background yang lebih lembut (radial gradient gelap), glassmorphism cards, tipografi yang lebih besar dan bernapas, serta hover effects premium.

---

## Perubahan Detail per Komponen

### 1. Global Styling (`src/index.css`)

- Ubah `body` background dari `linear-gradient(135deg, ...)` menjadi `radial-gradient(circle at top left, #1e293b, #0f172a)` -- lebih lembut, tidak bikin pusing
- Tambah utility class `.glass-card` untuk glassmorphism standar:
  - `background: rgba(255, 255, 255, 0.03)`
  - `backdrop-filter: blur(10px)`
  - `border: 1px solid rgba(255, 255, 255, 0.08)`
  - `border-radius: 16px`
- Tambah `.animated-bg` keyframe untuk subtle gradient animation
- Tambah scrollbar hide utility

### 2. BentoCard (`src/components/ui/BentoCard.tsx`)

- Update `border-radius` dari `rounded-xl` ke `rounded-2xl` (16px)
- Update default variant: `bg-white/[0.03]` + `backdrop-blur-md` + `border-white/[0.08]`
- Tambah hover effect: `hover:border-white/[0.15]` + `hover:translate-y-[-2px]` (kartu sedikit terangkat)
- Tambah `hover:shadow-lg hover:shadow-emerald-500/5` untuk glow effect halus

### 3. Profile Header (`src/components/ProfileHeader.tsx`)

Sesuai referensi screenshot:
- Avatar: border lebih halus (`border border-white/10`), ukuran tetap `w-24 h-24`
- Nama: font lebih besar `text-2xl font-bold` (dari `text-xl`)
- Title/subtitle: warna `text-slate-400` (bukan `text-white/60`), `text-sm`
- Bio description: `text-slate-500`, `text-sm`, `leading-relaxed`, max-width lebih lebar
- Social icons: opacity 50% normal, 100% saat hover (sesuai instruksi)
- Available badge: tetap seperti sekarang (sudah bagus)
- Tambah dark mode toggle icon di pojok kanan atas (menggunakan `useTheme`)

### 4. CTA Cards (`src/components/CtaCard.tsx` dan `src/components/GuruMahirCard.tsx`)

Sesuai referensi:
- **CtaCard (Vibe Coding)**: Full-width card dengan background emerald gradient, teks putih besar, icon play di kanan. Bukan side-by-side lagi, tapi **stack vertikal** (full width masing-masing)
- **GuruMahirCard (Join Community)**: Card putih/glass dengan border, icon groups, teks "Join Community", tombol "Join" hijau di kanan

### 5. Index Layout (`src/pages/Index.tsx`)

- Ubah CTA dari `grid-cols-2` menjadi **stack vertikal** (`space-y-3`) sesuai referensi
- Section header "Featured Services" tetap dengan "View all" link
- Gap antar section: `space-y-4` (dari `space-y-3`) untuk lebih bernapas
- Outer container: ubah `bg-white/[0.02]` ke `bg-transparent` atau `bg-white/[0.01]` agar lebih subtle

### 6. Workshop Card (`src/components/CompactWorkshopCard.tsx`)

Sesuai referensi (card besar dengan image di atas):
- Ubah layout dari horizontal (image kiri, text kanan) ke **vertikal** (image atas, text bawah)
- Image: full-width dengan aspect ratio 16:9, rounded-xl, badge "Materi" di pojok kanan atas
- Label "WORKSHOP" di bawah kiri image
- Title: `text-base font-bold text-emerald-500`
- Description: `text-sm text-slate-400`
- Link "Learn more" dengan icon external link

### 7. Sesi Private Card (`src/components/SesiPrivateCard.tsx`)

Sesuai referensi:
- Layout vertikal: image atas (portrait/character), text bawah
- Badge "HOT" merah di pojok kanan atas image
- Title: `text-base font-bold`
- Star icon kuning + rating
- Tag "Paling Diminati" dengan icon bolt
- Link "Book Now" di kanan bawah

### 8. Digital Products (`src/components/CompactProductsCard.tsx`)

- Section header: "Digital Products" dengan navigasi chevron
- Card product: image atas, harga overlay di pojok kiri bawah image (badge hijau gelap)
- Title dan description di bawah
- Full-width CTA button emerald "Beli Sekarang" dengan shopping cart icon
- Badge "SALE" untuk produk diskon

### 9. Resources Card (`src/components/CompactResourcesCard.tsx`)

Sesuai referensi:
- Title "Curated Resources" dengan font serif/bold
- Tab pills: "All Resources" (aktif, bg emerald), "Tools PM", "Free Assets", "Tutorials"
- List items: icon berwarna di kiri (bukan monokrom), title bold, subtitle grey, chevron kanan
- Spacing lebih lega antar items

### 10. Tutorial Card (`src/components/CompactTutorialCard.tsx`)

Sesuai referensi:
- Header: icon play merah + "Latest Tutorials" + badge "2 Videos"
- List items: thumbnail hijau/gradient kecil dengan play icon, title, duration + platform
- Hover effect subtle

### 11. Contact Card (`src/components/CompactContactCard.tsx`)

Sesuai referensi:
- Icon chat hijau + "Hubungi Saya"
- Input field rounded dengan placeholder "Ketik pesan..."
- Tombol send emerald bulat di kanan

### 12. Footer (`src/components/Footer.tsx`)

- Copyright text: "© 2024 Husnul Khuluq. All rights reserved."
- Links: "Privacy Policy" dan "Terms of Service"
- Styling sudah sesuai, hanya perlu minor tweaks

---

## Detail Teknis

### Files yang Dimodifikasi (11 files):

1. `src/index.css` -- Background radial gradient, glass-card utility
2. `src/components/ui/BentoCard.tsx` -- Rounded-2xl, hover translate, glow
3. `src/components/ProfileHeader.tsx` -- Font sizes, dark mode toggle, social opacity
4. `src/components/CtaCard.tsx` -- Full-width emerald gradient card
5. `src/components/GuruMahirCard.tsx` -- Glass card with Join button
6. `src/pages/Index.tsx` -- Stack layout, spacing, container styling
7. `src/components/CompactWorkshopCard.tsx` -- Vertical layout, image top
8. `src/components/SesiPrivateCard.tsx` -- Vertical layout, HOT badge
9. `src/components/CompactProductsCard.tsx` -- Price badge, full CTA button
10. `src/components/CompactResourcesCard.tsx` -- Colored icons, better spacing
11. `src/components/CompactTutorialCard.tsx` -- Thumbnail with play overlay

### Tidak Ada Perubahan:
- Database / backend
- Admin panel
- Hooks / data fetching
- Page Builder system

### Prinsip Desain:
- Gap: 16-20px antar section
- Border radius: 16px (rounded-2xl)
- Glassmorphism: `backdrop-blur-md` + `bg-white/[0.03]` + `border-white/[0.08]`
- Aksen: Emerald Green (#10B981) untuk CTA dan aksen utama
- Hover: translate-y -2px + border glow
- Tipografi: Inter font, name 2rem bold, body relaxed leading

