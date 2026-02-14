

# Redesign Bio Page - Mengikuti Template Referensi Baru

## Ringkasan
Redesign total halaman bio page agar sesuai dengan template HTML yang diberikan. Desain baru lebih clean, terstruktur, dengan section headers yang jelas, tombol CTA yang lebih prominent, dan tab-based resources.

## Perubahan Visual Utama

### 1. Profile Header - Lebih Informatif
**File: `src/components/ProfileHeader.tsx`**
- Tambah dark mode toggle button (icon bulan/matahari) di kanan atas
- Tambah badge "Available for projects" (hijau, dengan dot indicator)
- Tambah bio description yang lebih panjang di bawah title
- Social media icons tetap dipertahankan

### 2. CTA Buttons - 2 Tombol Prominent
**File: `src/components/CtaCard.tsx` dan `src/components/GuruMahirCard.tsx`**
- Redesign jadi 2 tombol besar full-width yang bersebelahan
- "Vibe Coding for Teacher" - tombol utama dengan icon play dan subtitle "Build web & apps without coding"
- "Join Community" - tombol sekunder "Gabung WA Group AI Enthusiast"

### 3. Featured Services Section
**File: `src/components/CompactWorkshopCard.tsx` dan `src/components/SesiPrivateCard.tsx`**
- Tambah section header "Featured Services" dengan link "View all"
- Workshop card: clean card dengan thumbnail, badge "Materi", title, description, dan link "Learn more"
- Private AI Session: card dengan badge "HOT", star rating, tag "Paling Diminati", dan tombol "Book Now"

### 4. Digital Products - Carousel Lebih Clean
**File: `src/components/CompactProductsCard.tsx`**
- Tetap carousel, tapi dengan desain card yang lebih clean
- Prev/Next arrows yang lebih visible
- Badge "SALE" untuk produk diskon
- Layout card: image top, title, description, price, dan CTA button

### 5. Coming Soon Section (Baru)
**File baru: `src/components/ComingSoonCard.tsx`**
- Card sederhana dengan icon "+" dan text "Coming Soon - More powerful tools in development"
- Full width, subtle background

### 6. Curated Resources - Tab-Based
**File: `src/components/CompactResourcesCard.tsx`**
- Tambah tab filter: "All Resources", "Tools PM", "Free Assets", "Tutorials"
- List items dengan icon, title, subtitle, dan chevron right
- Item: Product Mgmt Kit, Bank Prompt AI, Custom GPT Guide, Learning Apps

### 7. Latest Tutorials
**File: `src/components/CompactTutorialCard.tsx`**
- Section header "Latest Tutorials" dengan badge jumlah video
- List view (bukan grid) dengan play icon, title, duration, dan platform

### 8. Contact Section
**File: `src/components/CompactContactCard.tsx`**
- Tetap simple: icon chat, title, input field, dan send button
- Styling mengikuti template baru (border lebih halus)

### 9. Footer
**File: `src/components/Footer.tsx`**
- Tambah "Privacy Policy" dan "Terms of Service" links
- Update copyright text

### 10. Index Page Layout
**File: `src/pages/Index.tsx`**
- Ubah urutan section sesuai template:
  1. Profile Header (dengan dark mode toggle)
  2. CTA Buttons (Vibe Coding + Join Community) - side by side
  3. Featured Services (Workshop + Private Session)
  4. Digital Products Carousel
  5. Coming Soon
  6. Curated Resources (dengan tabs)
  7. Latest Tutorials
  8. Contact
  9. Footer
- Hapus Clock component
- Hapus Tools PM / Tools KBC cards (digabung ke tab Resources)

### 11. Styling Global
**File: `src/index.css`**
- Update body background ke animated gradient (dari template)
- Card style lebih clean: bg surface-dark, border lebih halus
- Section headers dengan style konsisten

---

## Detail Teknis

### Komponen yang Dimodifikasi (9 file):
1. `src/pages/Index.tsx` - Layout ulang, hapus Clock, ubah urutan
2. `src/components/ProfileHeader.tsx` - Dark mode toggle, bio description, available badge
3. `src/components/CtaCard.tsx` - Redesign jadi tombol prominent
4. `src/components/GuruMahirCard.tsx` - Redesign jadi tombol Join Community
5. `src/components/CompactWorkshopCard.tsx` - Card style baru dengan description
6. `src/components/SesiPrivateCard.tsx` - Card style baru dengan HOT badge dan Book Now
7. `src/components/CompactResourcesCard.tsx` - Tab-based filtering
8. `src/components/CompactTutorialCard.tsx` - List view dengan duration
9. `src/components/Footer.tsx` - Privacy Policy dan Terms links

### Komponen Baru (1 file):
1. `src/components/ComingSoonCard.tsx` - Coming soon placeholder

### Komponen yang Dihapus dari Layout:
- `Clock` - Dihapus dari Index (komponen tetap ada)
- `CompactToolsCard` - Dihapus dari layout utama (tools digabung ke Resources tabs)

### Data & Hooks:
- Tidak ada perubahan database
- Hooks tetap sama, hanya presentasi UI yang berubah
- Tools PM dan KBC data dipindah ke tab di Resources

### Catatan Penting:
- Semua data tetap dari database (workshop, services, products, resources)
- Admin panel tidak terpengaruh
- Page builder system tetap ada (tidak dihapus)
- Dark mode toggle menggunakan hook `useTheme` yang sudah ada

