## Fitur: HTML Page Builder untuk Member

Member bisa bikin halaman HTML custom (mirip yang di screenshot: editor kode + live preview + publish). Setiap halaman dapat URL public di bawah `pakhusnul.id`.

### 1. Batasan per Tier
| Tier | Limit halaman |
|------|---------------|
| FREE | 1 |
| PREMIUM | 5 |
| VIP | Unlimited |

Enforcement di 2 lapis: UI (tombol "Buat baru" disabled + pesan upgrade) dan RLS/trigger database (anti-bypass).

### 2. Database (tabel baru `member_html_pages`)
- `id` uuid
- `user_id` uuid → auth.users
- `slug` text unique (URL-safe, auto dari title, editable)
- `title` text
- `html_content` text (full HTML, max ~500KB)
- `is_published` boolean
- `published_at` timestamptz
- `view_count` int
- `created_at`, `updated_at`

RLS: owner CRUD sendiri; SELECT publik hanya untuk row `is_published = true` (buat halaman public bisa diakses tanpa login).

Trigger `BEFORE INSERT`: hitung jumlah halaman user, cek tier via `member_profiles`, tolak jika lewat limit (FREE>1, PREMIUM>5, VIP bebas).

### 3. URL Publik
Format: `pakhusnul.id/p/{username-atau-user-slug}/{page-slug}`
Contoh: `pakhusnul.id/p/husnul/lynkidbuilder`

Alternatif lebih pendek: `pakhusnul.id/@{username}/{slug}` — perlu tambahan field `username` di `member_profiles` (auto-generate saat migrate, editable member).

Rekomendasi saya: pakai `/p/{username}/{slug}` — lebih aman dari konflik route.

### 4. Halaman yang dibuat

**Member area:**
- `/member/pages` — list halaman miliknya, badge published/draft, counter `2/5 pages`, tombol "Buat Halaman Baru" (disabled kalau full + CTA upgrade)
- `/member/pages/:id/edit` — split view: editor HTML (Monaco/CodeMirror) di kiri + iframe live preview di kanan (mirip screenshot), toolbar: Simpan, Publish/Unpublish, Copy URL, Buka di tab baru, tombol viewport (desktop/tablet/mobile)

**Public:**
- `/p/:username/:slug` — render HTML dalam iframe sandboxed (`sandbox="allow-scripts allow-forms allow-popups"`, no `allow-same-origin` untuk isolasi). Increment `view_count`.

**Admin:**
- `/admin/member-pages` — list semua halaman member, filter by user/tier, tombol takedown (unpublish paksa), lihat statistik view.

### 5. Editor
Pakai **CodeMirror 6** (`@uiw/react-codemirror` + `@codemirror/lang-html`) — ringan, HTML syntax highlighting, search Ctrl+F, line numbers. Tidak pakai Monaco (bundle terlalu besar).

Preview: `<iframe srcDoc={htmlContent} sandbox="..." />` — update dengan debounce 500ms biar smooth.

### 6. Keamanan HTML Publik
- iframe `sandbox` (no same-origin) → HTML member tidak bisa akses cookie/localStorage pakhusnul.id
- Server-side sanitize opsional: strip `<script src="...">` external ke domain berbahaya? — Saya rekomen **tidak sanitize** (biar member bebas embed apa saja termasuk analytics, form, dsb), tapi iframe sandbox tetap wajib
- Rate limit publish (opsional, bisa nanti)

### 7. Tahapan (hemat kredit)
Karena Anda biasa bertahap, saya bagi jadi 3 fase:

**Fase 1 — Fondasi (hari ini):**
- Migration tabel + RLS + trigger limit
- Hook `useMemberHtmlPages` (CRUD + publish)
- Route `/member/pages` (list + create/delete + limit UI)

**Fase 2 — Editor & Preview:**
- Install CodeMirror
- Route `/member/pages/:id/edit` (split editor + preview + toolbar)
- Publish toggle + copy URL

**Fase 3 — Publik & Admin:**
- Route publik `/p/:username/:slug` (iframe sandbox + view counter)
- Admin `/admin/member-pages` (moderasi + takedown)
- Field `username` di member profile (kalau belum ada)

### Pertanyaan sebelum saya mulai:
1. **Format URL**: `/p/{username}/{slug}` (rekomen), atau `/p/{slug}` global (slug harus unique se-platform, lebih rentan konflik)?
2. **Username member**: apakah `member_profiles` sudah punya field username? Kalau belum, saya tambahkan dan auto-generate dari email.
3. **Sanitasi HTML publik**: bebas total (iframe sandbox saja) atau block tag tertentu (`<script>` external, `<iframe>`, dll)?
4. **Template awal**: saat member bikin halaman baru, kasih template kosong minimal (`<!DOCTYPE html>...`) atau beberapa preset (landing page, bio link, coming soon)?
