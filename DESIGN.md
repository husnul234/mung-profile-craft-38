# DESIGN.md — Biopage Husnul
**Single source of truth** untuk semua halaman dan surface.
Tidak ada warna, font, radius, atau token baru tanpa update file ini terlebih dahulu.

---

## 1. Prinsip Desain

Sistem ini melayani tiga role berbeda (publik, member, admin) dalam satu visual language.
Satu token → pakai di semua surface. Tidak ada "tema khusus" per halaman.

**Prinsip utama:**
- **Konsistensi dulu, ekspresif kemudian.** Jika ragu antara variasi baru vs token yang sudah ada, pakai yang sudah ada.
- **Warna fungsional, bukan dekoratif.** Warna aksen hanya untuk status dan CTA, bukan hiasan section.
- **Struktur adalah informasi.** Border, divider, dan indentasi menyampaikan hierarki — bukan shadow berlapis.
- **Motion jawab aksi, bukan promosi.** Animasi hanya saat user melakukan sesuatu, bukan saat halaman load.

---

## 2. CSS Custom Properties (Token Resmi)

Deklarasikan di `:root` sebelum semua style lain. **Ini satu-satunya sumber nilai.**
Dilarang hardcode hex di komponen — selalu pakai `var(--token)` atau `hsl(var(--token))`.

> Implementasi saat ini pakai dua layer yang saling map:
> - **HSL shadcn** (`--background`, `--foreground`, `--card`, `--border` ...) — sudah ada di `src/index.css`, dipakai `hsl(var(--background))` di seluruh UI.
> - **Portfolio hex** (`portfolio.bg/surface/accent/highlight`) — di `tailwind.config.ts` sebagai `colors.portfolio.*` (`#222831`, `#393E46`, `#948979`, `#DFD0B8`), dipakai via `bg-portfolio-*`.
> Alias `--bg/--surface` di bawah map ke nilai yang sama agar DESIGN dan kode sinkron tanpa rewrite besar.

```css
:root {
  /* === HSL SHADCN (existing, tetap dipakai) === */
  --background: 0 0% 100%;
  --foreground: 222.2 84% 4.9%;
  --card: 0 0% 100%;
  --card-foreground: 222.2 84% 4.9%;
  --border: 214.3 31.8% 91.4%;
  --input: 214.3 31.8% 91.4%;
  --ring: 222.2 84% 4.9%;
  --radius: 0.5rem; /* 8px */

  /* === PORTFOLIO ALIAS (map ke tailwind portfolio.*) === */
  --bg:        #222831;   /* = portfolio.bg */
  --surface:   #393E46;   /* = portfolio.surface */
  --surface-2: #2E3340;   /* nested card */
  --accent:    #948979;   /* = portfolio.accent */
  --highlight: #DFD0B8;   /* = portfolio.highlight */

  /* === WARNA SEMANTIC (status) — baru, pakai hex langsung === */
  --clr-success:  #4CAF82;
  --clr-warning:  #E8A838;
  --clr-danger:   #E05252;
  --clr-info:     #5B8DEF;

  /* === TEKS (turunan highlight) === */
  --text-primary:   #DFD0B8;
  --text-secondary: rgba(223,208,184,.6);
  --text-muted:     rgba(223,208,184,.35);
  --text-on-light:  #222831;

  /* === BORDER ALIAS === */
  --border-subtle: rgba(255,255,255,.06);
  --border-hover:  rgba(255,255,255,.12);
  --border-focus:  var(--highlight);

  /* === SPASI === */
  --radius-sm:   4px;
  --radius-card: 8px;
  --radius-pill: 999px;
  --gap-grid:    0.75rem;
  --pad-card:    0.75rem;

  /* === SHADOW === */
  --shadow-card:  0 1px 3px rgba(0,0,0,.25);
  --shadow-modal: 0 8px 32px rgba(0,0,0,.45);

  /* === MOTION === */
  --dur-fast: 150ms;
  --dur-base: 200ms;
  --ease:     ease;
}
```

> **Warna semantic (success, warning, danger, info)** adalah token resmi — bukan "warna liar".
> Gunakan hanya untuk status dan feedback. Tidak boleh dipakai sebagai aksen dekoratif section/hero.

---

## 3. Tipografi

### Font yang dipakai
```html
<!-- Wajib ada di <head> sebelum CSS lain. No @import di CSS. -->
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Sora:wght@400;600&family=Manrope:wght@400;500;600&display=swap" rel="stylesheet">
```

| Role         | Font       | Weight | Ukuran default |
|--------------|------------|--------|----------------|
| Heading H1   | Sora       | 600    | 2rem           |
| Heading H2   | Sora       | 600    | 1.5rem         |
| Heading H3   | Sora       | 600    | 1.125rem       |
| Body         | Manrope    | 400    | 1rem           |
| Label/UI     | Manrope    | 500    | 0.875rem       |
| Small/Meta   | Manrope    | 400    | 0.75rem        |

```css
body {
  font-family: 'Manrope', sans-serif;
  font-size: 1rem;
  line-height: 1.6;
  color: var(--text-primary);
  background: var(--bg);
}

h1, h2, h3, h4 {
  font-family: 'Sora', sans-serif;
  font-weight: 600;
  line-height: 1.25;
  color: var(--text-primary);
}
```

**Anti-pattern tipografi:**
- ❌ Satu kata di heading diberi warna berbeda (accent injection)
- ❌ Label ALL CAPS dengan letter-spacing lebar
- ❌ Font ketiga untuk kode/monospace — pakai `font-family: monospace` system

---

## 4. Breakpoint

```css
/* Mobile-first */
/* xs  : default   — < 480px  */
/* sm  : 480px+    — sebagian besar hp */
/* md  : 768px+    — tablet */
/* lg  : 1024px+   — desktop */
/* xl  : 1280px+   — wide desktop */

@media (min-width: 480px)  { /* sm  */ }
@media (min-width: 768px)  { /* md  */ }
@media (min-width: 1024px) { /* lg  */ }
@media (min-width: 1280px) { /* xl  */ }
```

---

## 5. Layout per Surface

### 5a. Public Biopage (`/`, `/portfolio`, `/produk`, dll.)
```
┌──────────────────────────────────────────────────────┐
│  SIDEBAR (fix, 220px)  │  CONTENT (max-w: 1100px)   │
│  ─ foto, nama, nav     │  ─ hero / featured          │
│                        │  ─ grid konten              │
└────────────────────────┴─────────────────────────────┘
```
- Desktop: sidebar fix kiri, content scroll
- Mobile: sidebar collapse → hamburger atau tab nav bawah
- Grid card: `repeat(auto-fill, minmax(240px, 1fr))`, gap `var(--gap-grid)`
- Max-width konten: `1100px`, centered

### 5b. Member Dashboard & LMS (`/member/*`)
```
┌──────────────────────────────────────────────────────┐
│  SIDEBAR (fix, 200px)  │  CONTENT (fluid)            │
│  ─ menu utama          │  ─ header halaman           │
│  ─ sumber belajar      │  ─ stat cards (grid 4 col)  │
│  ─ promosi             │  ─ main panel 2 kolom       │
│  ─ akun                │                             │
└────────────────────────┴─────────────────────────────┘
```
- Stat card grid: 4 kolom desktop, 2 tablet, 1 mobile
- Main panel: 60/40 split desktop, stack mobile

### 5c. Admin Panel (`/admin/*`)
```
┌──────────────────────────────────────────────────────┐
│  SIDEBAR (fix, 220px)  │  CONTENT (fluid)            │
│  ─ grouped nav         │  ─ page title + actions     │
│                        │  ─ list / table / editor    │
└────────────────────────┴─────────────────────────────┘
```
- Tidak ada grid card di admin — pakai list row atau table
- Editor split: tree kiri (sidebar dalam) + form kanan

### 5d. Halaman lain (error, 404, empty state)
- Pakai semua token warna dan font
- Layout bebas — tidak wajib sidebar
- Pesan error: jelaskan apa yang terjadi + satu CTA keluar

---

## 6. Komponen

### Card
```css
.card {
  background: rgba(255,255,255,.03);
  border: 1px solid var(--border);
  border-radius: var(--radius-card);
  padding: var(--pad-card);
  transition: border-color var(--dur-fast) var(--ease);
}
.card:hover {
  border-color: var(--border-hover);
}
```

**Varian card:**
| Varian       | Kegunaan                              | Catatan tambahan               |
|--------------|---------------------------------------|-------------------------------|
| `card`       | Default — konten umum                 | —                             |
| `card-featured` | Hero item di biopage              | Aspek 16/10, gambar dominan   |
| `card-product`  | Produk digital — grid produk      | Aspek 4/3, max 2 tag, harga   |
| `card-stat`     | Angka metric di dashboard         | Border lebih tebal `white/.1` |
| `card-list-row` | Item list di admin                | Flex row, no gambar           |

### Button
```css
/* Primary — aksi utama halaman */
.btn-primary {
  background: rgba(255,255,255,.10);
  border: 1px solid rgba(255,255,255,.10);
  color: var(--text-primary);
  border-radius: var(--radius-card);
  padding: 0.5rem 1rem;
  min-height: 44px; /* touch target */
  font-family: 'Manrope', sans-serif;
  font-weight: 500;
  font-size: 0.875rem;
  transition: background var(--dur-fast) var(--ease),
              border-color var(--dur-fast) var(--ease);
}
.btn-primary:hover { background: rgba(255,255,255,.16); }

/* Highlight — CTA paling penting per halaman (max 1 per view) */
.btn-highlight {
  background: var(--highlight);
  border: 1px solid var(--highlight);
  color: var(--text-on-light);
  font-weight: 600;
}
.btn-highlight:hover { filter: brightness(1.06); }

/* Danger — aksi destruktif */
.btn-danger {
  background: transparent;
  border: 1px solid var(--clr-danger);
  color: var(--clr-danger);
}
.btn-danger:hover { background: rgba(224,82,82,.12); }

/* Ghost — aksi sekunder, navigasi */
.btn-ghost {
  background: transparent;
  border: 1px solid var(--border);
  color: var(--text-secondary);
}
.btn-ghost:hover { border-color: var(--border-hover); color: var(--text-primary); }
```

### Filter Pill / Tab
```css
.pill {
  display: inline-flex;
  align-items: center;
  padding: 0.25rem 0.75rem;
  border-radius: var(--radius-pill);
  font-size: 0.75rem;
  font-weight: 500;
  font-family: 'Manrope', sans-serif;
  transition: background var(--dur-fast) var(--ease),
              color var(--dur-fast) var(--ease);
  cursor: pointer;
}
.pill-active {
  background: var(--highlight);
  color: var(--text-on-light);
}
.pill-passive {
  background: var(--surface);
  color: var(--highlight);
}
```

### Badge Status
```css
/* Pakai warna semantic, bukan aksen dekoratif */
.badge { border-radius: var(--radius-pill); padding: 0.15rem 0.5rem; font-size: 0.7rem; font-weight: 600; }
.badge-success { background: rgba(76,175,130,.18); color: var(--clr-success); }
.badge-warning { background: rgba(232,168,56,.18); color: var(--clr-warning); }
.badge-danger  { background: rgba(224,82,82,.18);  color: var(--clr-danger);  }
.badge-info    { background: rgba(91,141,239,.18);  color: var(--clr-info);    }
.badge-neutral { background: var(--surface); color: var(--text-secondary); }
```

### Input / Form
```css
.input {
  background: var(--surface-2);
  border: 1px solid var(--border);
  border-radius: var(--radius-card);
  padding: 0.5rem 0.75rem;
  color: var(--text-primary);
  font-family: 'Manrope', sans-serif;
  font-size: 0.875rem;
  width: 100%;
  transition: border-color var(--dur-fast) var(--ease);
}
.input::placeholder { color: var(--text-muted); }
.input:focus {
  outline: none;
  border-color: var(--border-focus);
  box-shadow: 0 0 0 2px rgba(223,208,184,.15);
}
```

### Progress Bar
```css
.progress-track {
  height: 4px;
  background: var(--surface);
  border-radius: var(--radius-pill);
  overflow: hidden;
}
.progress-fill {
  height: 100%;
  background: var(--clr-info); /* biru — konsisten dengan LMS */
  border-radius: var(--radius-pill);
  transition: width var(--dur-base) var(--ease);
}
```

### Sidebar
```css
.sidebar {
  width: 220px;
  min-height: 100vh;
  background: var(--surface);
  border-right: 1px solid var(--border);
  padding: 1rem 0;
  position: fixed;
  left: 0; top: 0;
}
.sidebar-nav-item {
  display: flex; align-items: center; gap: 0.5rem;
  padding: 0.5rem 1rem;
  border-radius: var(--radius-card);
  margin: 0 0.5rem;
  font-size: 0.875rem;
  color: var(--text-secondary);
  transition: background var(--dur-fast) var(--ease),
              color var(--dur-fast) var(--ease);
}
.sidebar-nav-item:hover  { background: rgba(255,255,255,.05); color: var(--text-primary); }
.sidebar-nav-item.active { background: rgba(255,255,255,.08); color: var(--text-primary); }
.sidebar-nav-group {
  font-size: 0.7rem;
  font-weight: 600;
  color: var(--text-muted);
  padding: 1rem 1rem 0.25rem;
  letter-spacing: 0.04em; /* satu-satunya pengecualian all-caps diizinkan: nav group label */
  text-transform: uppercase;
}
```

---

## 7. States Interaktif

| State      | Properti yang berubah                              |
|------------|---------------------------------------------------|
| hover      | `border-color` → `var(--border-hover)`, atau `background` +6% opacity |
| focus      | `border-color: var(--highlight)` + shadow `rgba(highlight,.15)` |
| active     | `transform: scale(0.97)` — hanya tombol, bukan card |
| disabled   | `opacity: 0.4`, `pointer-events: none`, `cursor: not-allowed` |
| loading     | Skeleton shimmer dengan `var(--surface-2)` → `var(--surface)` |
| empty state | Ilustrasi/ikon + 1 kalimat deskriptif + 1 CTA     |

---

## 8. Motion

```css
/* Default transition — apply per komponen, bukan global * */
transition: <property> var(--dur-fast) var(--ease);

/* Reduced motion — wajib di semua file CSS */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    transition-duration: 0.01ms !important;
    animation-duration: 0.01ms !important;
  }
}
```

**Yang diizinkan:**
- `opacity`, `border-color`, `background`, `transform: scale(1.02)` — hover card
- `width` pada progress bar — saat data load
- `transform: translateX` pada sidebar mobile — saat buka/tutup

**Yang dilarang:**
- Fade-and-slide-up per section saat halaman load
- Stagger animation antar card
- Hover effect lebih dari 1 properti yang berubah drastis
- `transition: all` — selalu spesifikkan propertynya

---

## 9. Anti-Pattern (Dilarang)

```
❌ backdrop-filter: blur() — di luar komponen yang sudah ada (modal/overlay saja)
❌ Warna di luar token: biru, hijau, oranye tidak boleh muncul sebagai aksen dekoratif
❌ Font selain Sora/Manrope — termasuk font system untuk heading
❌ border-radius lebih dari 8px untuk card (pill = 999px adalah pengecualian)
❌ box-shadow dengan opacity > 0.45 atau spread > 8px
❌ transition: all
❌ Hardcode hex di komponen — selalu var(--token)
❌ @import font di CSS — pakai <link> di HTML
❌ Token baru sebelum cek & update DESIGN.md
❌ Warna semantic (success/warning/danger/info) untuk dekorasi non-status
❌ Lebih dari 1 btn-highlight per view (CTA utama harus satu)
❌ Animasi masuk per-section saat page load
```

---

## 10. Scope per Surface

| Surface               | Route          | Scope class       | Catatan                                     |
|-----------------------|----------------|-------------------|---------------------------------------------|
| Public Biopage        | `/`, `/p/*`    | `.public-layout`  | Sidebar + max-w 1100                        |
| Portfolio             | `/portfolio`   | `.portfolio-theme` | Grid asimetris, card-featured + card-product |
| Produk Digital        | `/produk`      | `.public-layout`  | Grid 4 kolom desktop, filter pill           |
| Member Dashboard      | `/member/dashboard` | `.member-layout` | Sidebar 200px, stat card 4-col grid     |
| Member LMS            | `/member/lms`  | `.member-layout`  | Progress bar pakai `--clr-info`             |
| Admin Panel           | `/admin/*`     | `.admin-layout`   | Sidebar 220px, list-row card, no glassmorphism |
| Error / 404           | —              | —                 | Token penuh, layout bebas, 1 CTA            |

---

## 11. Checklist Sebelum Commit

Sebelum push komponen atau halaman baru, cek semua ini:

- [ ] Semua warna pakai `var(--token)`, tidak ada hardcode hex
- [ ] Font Sora/Manrope di-load via `<link>`, bukan `@import`
- [ ] `border-radius` card ≤ 8px (atau `var(--radius-pill)` untuk pill)
- [ ] Touch target tombol ≥ 44px (min-height)
- [ ] `prefers-reduced-motion` sudah ada di CSS file
- [ ] Tidak ada `transition: all`
- [ ] Warna semantic hanya untuk status (badge, progress, alert)
- [ ] Hanya 1 `btn-highlight` per view
- [ ] Mobile layout dicek di 375px
- [ ] Empty state punya teks deskriptif + 1 CTA

---

*Terakhir diperbarui: 2026-09 | Maintainer: Pak Husnul*
*Update file ini setiap kali ada token, komponen, atau halaman baru yang ditambahkan ke sistem.*
