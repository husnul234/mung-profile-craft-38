
# Rencana: Kontrol Akses Bank Prompt per Tier

## Tujuan
Setiap prompt di Bank Prompt bisa di-set tingkat aksesnya oleh admin:
- **Publik** (non-member, siapa saja bisa lihat & copy)
- **Member Free** (harus login sebagai member)
- **Member Premium** (Premium & VIP)
- **Member VIP** (VIP saja)

Prompt tetap terlihat di daftar (judul + thumbnail + kategori), tapi isi prompt (dan tombol Copy) di-**lock** jika tier user tidak mencukupi. Ini penting untuk konversi upgrade tier.

## Perubahan Database
Tambah kolom `access_tier` di tabel `prompts`:
- Tipe enum baru `prompt_access_tier` = `('public','free','premium','vip')`
- Default `'public'` supaya prompt lama tetap terbuka
- Update RLS: SELECT tetap public (agar list bisa dilihat semua), tapi kolom `content` di-mask di sisi aplikasi berdasar tier user

Fungsi helper baru `can_access_prompt(_user_id uuid, _required prompt_access_tier)`:
- `public` → selalu true
- `free` → user harus punya `member_profiles` approved
- `premium` → tier user `premium` atau `vip`
- `vip` → tier `vip` saja

## Perubahan Admin
`AdminPrompts.tsx` (form add/edit prompt):
- Tambah dropdown **"Level Akses"** dengan 4 opsi (Publik / Free / Premium / VIP)
- Tampilkan badge tier di list prompt admin agar mudah audit

## Perubahan Frontend Member/Publik
`BankPrompt.tsx` (list):
- Tampilkan **badge tier** di setiap card (warna sesuai TierBadge: emerald/blue/amber, plus grey untuk Publik)
- Filter tambahan "Level Akses" (opsional)

`BankPromptDetail.tsx` (detail):
- Cek session user + tier via `useMemberAuth` / `useProfile`
- Jika user **tidak memenuhi tier**:
  - Blur/mask isi prompt (`content`, contoh output, dsb)
  - Tampilkan overlay CTA: "🔒 Prompt ini khusus untuk member [Tier]" + tombol:
    - Kalau belum login → "Login Member" / "Daftar Gratis"
    - Kalau tier kurang → "Upgrade ke Premium/VIP" (link ke halaman upgrade / WA)
  - Disable tombol Copy
- Jika memenuhi → tampil normal

## Catatan UX
- Prompt lama otomatis jadi `public` (tidak ada breaking change)
- List tetap searchable & kelihatan semuanya → berfungsi sebagai etalase upgrade
- Warna badge konsisten dengan sistem tier yang sudah ada (`TierBadge.tsx`)

## File yang Akan Diubah
1. Migration baru: enum + kolom `access_tier` + helper function
2. `src/integrations/supabase/types.ts` (auto-regen setelah migration)
3. `src/hooks/usePrompts.ts` — return field baru
4. `src/pages/AdminPrompts.tsx` — dropdown akses
5. `src/pages/BankPrompt.tsx` — badge tier di card
6. `src/pages/BankPromptDetail.tsx` — lock/unlock berdasar tier

## Tidak Termasuk (bisa ditambah nanti)
- Bulk-set tier untuk banyak prompt sekaligus
- Halaman upgrade dedicated (sementara pakai link WA / halaman member existing)

Setuju rencana ini? Atau ada opsi tier yang mau ditambah/ubah?
