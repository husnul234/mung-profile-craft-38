## Tujuan

1. Menampilkan **Bank Prompt, Tutorial, CustomGPT Gems, Free Apps, Others** di dalam Member Area (sidebar member).
2. Menerapkan sistem **Level Akses (Publik / Free / Premium / VIP)** yang sama seperti Bank Prompt ke keempat konten lainnya (saat ini hanya `prompts` yang punya `access_tier`).
3. **Non-member tetap bisa melihat** kartu/daftar konten (judul, gambar, badge tier) di halaman publik & member area, tapi kalau tier tidak cukup → tombol aksi (Copy / Buka / Download / Link) dikunci dengan overlay CTA login / upgrade (pola sama dengan `LockedPromptCard`).

## Perubahan Database

Tambah kolom `access_tier prompt_access_tier NOT NULL DEFAULT 'public'` (reuse enum yang sudah ada: `public|free|premium|vip`) ke tabel:

- `tutorials`
- `custom_gpts`
- `free_apps`
- `other_resources`

Default `public` → data lama tetap terbuka untuk semua.

## Admin (CRUD Level Akses)

Tambah dropdown **Level Akses** di form + badge di list untuk:

- `src/pages/AdminTutorials.tsx`
- `src/pages/AdminCustomGpts.tsx`
- `src/pages/AdminFreeApps.tsx`
- `src/pages/AdminOtherResources.tsx`

Pakai `ACCESS_TIER_LABELS` & `ACCESS_TIER_BADGE_CLASS` dari `src/lib/promptAccess.ts` supaya konsisten dengan Bank Prompt.

## Sidebar Member Area

Tambah grup baru **"Sumber Belajar"** di `src/components/member/MemberLayout.tsx`:

- Bank Prompt → `/bank-prompt`
- Tutorial → `/tutorials`
- CustomGPT Gems → `/custom-gpts`
- Free Apps → `/free-apps`
- Others → `/other-resources`

Menu ini mengarah ke halaman publik yang sudah ada (tidak perlu duplikasi route). Karena user sudah login, komponen otomatis mendeteksi tier via `useMemberAuth` → item yang boleh diakses langsung terbuka.

## Halaman Konten (Publik + Member)

Untuk tiap halaman list & detail:

- Tambah **Badge tier** di kartu list (ikon gembok bila bukan `public`), pakai style Bank Prompt.
- Filter tampilan: **semua item selalu ditampilkan** (non-member bisa lihat). Yang dikunci adalah aksinya.
- Gunakan helper `canAccessPrompt` (di-generalisasi jadi `canAccessTier` — nama & lokasi tetap `src/lib/promptAccess.ts`).
- Kalau tier tidak cukup:
  - Tutorial: tombol "Tonton" di-disable + overlay lock kecil di thumbnail; klik → toast/CTA upgrade.
  - CustomGPT Gems: tombol "Buka GPT" jadi tombol "Login / Upgrade".
  - Free Apps: tombol "Akses" jadi lock CTA.
  - Others: link download / akses jadi lock CTA.
- Detail Bank Prompt sudah punya `LockedPromptCard` → tidak berubah.

## File yang Diubah

Baru:
- `supabase/migrations/<ts>_add_access_tier_to_resources.sql`

Diedit (frontend, setelah migrasi disetujui):
- `src/lib/promptAccess.ts` (export alias `canAccessTier`)
- `src/hooks/useTutorials.ts`, `useCustomGpts.ts`, `useFreeApps.ts`, `useOtherResources.ts` (expose `access_tier`)
- `src/integrations/supabase/types.ts` (auto-regen)
- `src/pages/AdminTutorials.tsx`, `AdminCustomGpts.tsx`, `AdminFreeApps.tsx`, `AdminOtherResources.tsx`
- `src/pages/Tutorials.tsx`, `CustomGpts.tsx`, `FreeApps.tsx`, `OtherResources.tsx` (badge + lock CTA)
- `src/components/member/MemberLayout.tsx` (grup sidebar "Sumber Belajar")

## Yang TIDAK Termasuk

- Tidak menghapus akses publik halaman (URL `/tutorials` dll tetap publik).
- Tidak mengubah skema izin RLS untuk baca (semua tetap bisa `SELECT` supaya kartu tampil untuk non-member); gating dilakukan di frontend seperti Bank Prompt sekarang.
- Tidak menambahkan halaman upgrade khusus (pakai tombol WhatsApp yang sudah ada).