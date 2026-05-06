# Plan: External Affiliate Links (Admin CRUD + Tampil di Member)

## Tujuan
Anda punya web manajemen afiliasi sendiri di luar Lovable. Kebutuhan:
- Admin bisa CRUD daftar link (label + URL + deskripsi opsional) dari halaman admin.
- Member melihat link-link itu di halaman `/member/affiliate` sebagai tombol/card yang bisa diklik (membuka URL eksternal di tab baru).

## Arsitektur

### 1. Database (1 migration baru)
Tabel baru `affiliate_external_links`:
- `id` uuid PK
- `label` text NOT NULL — teks tombol (mis. "Dashboard Afiliasi Eksternal")
- `url` text NOT NULL — link tujuan
- `description` text nullable — keterangan singkat di bawah label
- `icon` text nullable — nama lucide icon opsional (default "ExternalLink")
- `order_index` int default 0
- `is_active` bool default true
- `created_at`, `updated_at` timestamptz

RLS:
- SELECT untuk semua authenticated (member perlu lihat) — `USING (is_active = true)` untuk non-admin, full untuk admin
- INSERT/UPDATE/DELETE hanya admin via `is_admin(auth.uid())`

Trigger: `update_updated_at_column` untuk `updated_at`.

### 2. Hook baru `src/hooks/useAffiliateExternalLinks.ts`
- `useAffiliateExternalLinks()` — list aktif untuk member (order by order_index)
- `useAffiliateExternalLinksAdmin()` — list semua untuk admin + mutations: create, update, remove, reorder

### 3. Admin UI
Tambah halaman baru `src/pages/AdminAffiliateExternalLinks.tsx`:
- List card dengan label, url (truncate), badge aktif/non-aktif, tombol edit & hapus
- Tombol "+ Tambah Link" → dialog form (label, url, description, icon opsional, is_active, order_index)
- Tampilkan di sidebar admin di grup "Affiliate" sebagai menu baru "Link Eksternal"
- Route baru di `App.tsx`: `/admin/affiliate-external-links`

### 4. Member UI
Di `src/pages/MemberAffiliate.tsx`, tambah Card baru **"Link Eksternal"** tepat di bawah card "Grup WhatsApp Affiliate":
- Render daftar link sebagai tombol/anchor yang membuka di tab baru (`target="_blank" rel="noopener noreferrer"`)
- Empty state hidden — kalau tidak ada link aktif, card tidak ditampilkan sama sekali
- Setiap item: icon + label besar, description kecil di bawahnya

## File yang akan dibuat/diubah
**Baru:**
- `supabase/migrations/<timestamp>_affiliate_external_links.sql`
- `src/hooks/useAffiliateExternalLinks.ts`
- `src/pages/AdminAffiliateExternalLinks.tsx`
- `src/components/member/AffiliateExternalLinksCard.tsx`

**Diubah:**
- `src/App.tsx` — tambah route admin
- `src/components/admin/AdminSidebar.tsx` — tambah menu
- `src/pages/MemberAffiliate.tsx` — sisipkan komponen card

## Catatan
- Tidak ada tracking klik (kalau perlu bisa ditambah belakangan).
- Link bisa berupa apa saja: dashboard afiliasi eksternal, tutorial, materi promo, dll.
- URL divalidasi di form (harus diawali `http://` atau `https://`).
