# Rencana: Server-Side Resource Access Control

Tujuan: katalog tetap publik, payload sensitif tidak pernah dikirim ke browser yang tidak berhak, dan expiry langganan berlaku instan di sisi server.

## 1. Arsitektur yang direkomendasikan

**Opsi C (hybrid): kolom sensitif dipindah ke tabel payload 1:1 + akses via RPC `SECURITY DEFINER`.**

Perbandingan:

| Kriteria | A: tabel payload + RLS | B: view publik + RPC | C: payload table + RPC (pilihan) |
|---|---|---|---|
| Keamanan | Baik, tapi RLS harus memanggil helper tier per baris | Baik, tapi tabel dasar tetap harus dicabut dari `anon` — kalau lupa, bocor | Terbaik: kolom sensitif fisik terpisah, `anon`/`authenticated` tanpa GRANT sama sekali, satu-satunya jalan masuk lewat RPC |
| Kompleksitas migration | Sedang (5-9 tabel baru + backfill) | Rendah di DB, tapi revoke kolom sensitif tidak bisa granular via PostgREST tanpa view | Sedang, sama seperti A |
| Perubahan frontend | Kecil (join manual) | Sedang (semua list ganti sumber ke view) | Sedang: list tetap dari tabel asli, tombol akses jadi async |
| Kemudahan admin | Perlu edit 2 tabel | Sama seperti sekarang | Payload di-upsert lewat form yang sama (admin punya GRANT penuh) |
| Performa | 1 extra join | View murah | Katalog = 1 query seperti sekarang; RPC hanya saat klik |
| Risiko data lama | Backfill wajib, reversibel | Rendah | Backfill wajib, reversibel (kolom lama disimpan 1 fase) |
| Konsisten semua kategori | Ya | Ya | Ya — pola identik per kategori |

Alasan memilih C: `prompts.content` NOT NULL dan sekarang terbaca `anon` lewat policy `Public can view published prompts`. Selama kolom masih ada di tabel yang dibaca `anon`, satu policy salah = bocor lagi. Memindahkan kolom secara fisik membuat kebocoran mustahil, bukan sekadar tidak terjadi. RPC dipakai untuk pengambilan payload agar validasi tier/expiry terpusat di satu fungsi dan bisa mengembalikan **alasan penolakan** yang dipakai UI (`need_login`, `pending_approval`, `need_upgrade`, `expired`, `not_available`) — sesuatu yang RLS murni tidak bisa lakukan (RLS hanya mengembalikan 0 baris).

## 2. Diagram alur akses

```text
Katalog (publik)                 Klik "Dapatkan Akses" / buka prompt
------------------               ------------------------------------
SELECT * FROM prompts            supabase.rpc('get_resource_payload',
  (metadata + public_excerpt)      { kind:'prompt', id })
        |                                    |
   render kartu + badge tier                 v
        |                          resource_access_level(auth.uid())
   canAccessTier() -> UX saja        - is_admin -> 'vip'
                                     - profil? approved? tier?
                                     - premium/vip valid HANYA jika
                                       status='active' AND
                                       (is_permanent OR expires_at > now())
                                            |
                                  tier_gte(level, required)?
                                     ya -> { ok, payload }
                                   tidak -> { ok:false, reason }
                                            |
                                  UI: buka link / tampilkan CTA sesuai reason
```

## 3. Access matrix final

| Level user | required=public | free | premium | vip |
|---|---|---|---|---|
| Anon | ✅ | ❌ need_login | ❌ need_login | ❌ need_login |
| Member belum approved | ✅ | ⚠️ keputusan D1 | ❌ need_upgrade | ❌ need_upgrade |
| Free approved | ✅ | ✅ | ❌ need_upgrade | ❌ need_upgrade |
| Premium aktif | ✅ | ✅ | ✅ | ❌ need_upgrade |
| Premium expired/status≠active | ✅ | ✅ | ❌ expired | ❌ expired |
| VIP aktif | ✅ | ✅ | ✅ | ✅ |
| Admin (`user_roles.role='admin'`) | ✅ | ✅ | ✅ | ✅ |

## 4. Schema sebelum → sesudah

**Sekarang:** `access_tier` ada di `prompts`, `tutorials`, `custom_gpts`, `free_apps`, `other_resources` (enum `prompt_access_tier`, NOT NULL default `public`). Semua punya policy SELECT `USING (is_active = true)` untuk role `public`, jadi `content`, `sections`, `url`, `access_url` terkirim ke anon. `claude_skills`, `free_resources`, `tools`, `products` tanpa `access_tier`.

**Sesudah:**

- `member_profiles`: + `is_permanent boolean NOT NULL DEFAULT false` (penanda admin override permanen yang eksplisit — menggantikan makna ambigu `expires_at IS NULL`).
- Tabel payload baru, satu per kategori bertier, PK = FK ke induk (1:1), **tanpa GRANT ke `anon`/`authenticated`**:
  - `prompt_payloads(prompt_id, content, sections)`
  - `free_app_payloads(free_app_id, member_access_url)`
  - `tutorial_payloads(tutorial_id, member_access_url)`
  - `custom_gpt_payloads(custom_gpt_id, member_access_url)`
  - `other_resource_payloads(other_resource_id, member_access_url)`
  - `claude_skill_payloads(claude_skill_id, skill_content)`
- Tabel induk: kolom sensitif di-drop di fase akhir; ditambah kolom katalog aman:
  - `preview_url text NULL` — demo publik
  - `purchase_url text NULL` — link beli
  - `locked_behavior text NOT NULL DEFAULT 'show_cta'` (`show_cta` | `hide`)
  - `open_in_new_tab boolean NOT NULL DEFAULT true`
  - `prompts`: + `public_excerpt text NULL` (kutipan aman, ditulis admin; bukan potongan otomatis dari `content`)
- `upgrade_url` **tidak** jadi kolom: selalu rute internal `/member/subscription`.

Pemetaan field lama → baru (tanpa fallback diam-diam dari terlindungi ke publik):

| Lama | Baru | Publik? | Wajib? |
|---|---|---|---|
| `url` (free_apps) | `preview_url` | ya | opsional |
| `access_url` (free_apps) | `free_app_payloads.member_access_url` | tidak | opsional |
| `url` (tutorials/custom_gpts/other_resources) | `preview_url` jika `access_tier='public'`, selain itu `*_payloads.member_access_url` | tergantung | lihat §9 |
| — | `purchase_url` | ya | opsional |
| `prompts.content`/`sections` | `prompt_payloads.*` | tidak | wajib |
| — | `prompts.public_excerpt` | ya | opsional |

## 5. Migration yang diperlukan (belum dijalankan)

1. `member_profiles.is_permanent` + backfill `true` untuk baris tier premium/vip yang `subscription_expires_at IS NULL`.
2. Helper: `resource_access_level()`, `can_access_resource(prompt_access_tier)`.
3. Tabel payload + GRANT (hanya `service_role`) + RLS + policy admin-only + trigger `updated_at`.
4. Backfill payload dari kolom lama (`INSERT ... SELECT`), kolom lama **dibiarkan** dulu.
5. Kolom katalog baru (`preview_url`, `purchase_url`, `locked_behavior`, `open_in_new_tab`, `public_excerpt`) + backfill dari `url`/`access_url` sesuai tabel di §4.
6. RPC `get_resource_payload(kind text, id uuid)` + `GRANT EXECUTE` ke `anon, authenticated`.
7. `access_tier` untuk `claude_skills` (dan `free_resources` bila disetujui — keputusan D2).
8. Drop kolom lama (`prompts.content`, `prompts.sections`, `free_apps.access_url`, dst.) — **fase terpisah setelah verifikasi**.

## 6. Desain helper / RPC / RLS

```sql
-- STABLE, SECURITY DEFINER, SET search_path = public
resource_access_level() RETURNS prompt_access_tier
```
- Membaca `auth.uid()` **di dalam** fungsi; tidak menerima parameter user_id → user secara struktural tidak bisa memeriksa akses orang lain.
- Urutan: `is_admin(auth.uid())` → `vip`; tanpa `auth.uid()` → `public`; profil tidak ada → `public`; `is_approved=false` → sesuai D1; tier `premium`/`vip` hanya diakui bila `subscription_status='active' AND (is_permanent OR subscription_expires_at > now())`, kalau tidak → `free`.
- `can_access_resource(required)` = `tier_gte(resource_access_level(), required)` (memakai fungsi `tier_gte` yang sudah ada, IMMUTABLE).
- **Recursion:** aman. `member_profiles` punya policy self-select `auth.uid() = user_id` dan `user_roles` dibaca lewat `is_admin` yang sudah `SECURITY DEFINER`; helper tidak dipakai di policy `member_profiles` itu sendiri.
- **Privilege:** `REVOKE EXECUTE ... FROM public`, lalu `GRANT EXECUTE TO anon, authenticated`. Owner = postgres. `search_path` dipatok `public` (mencegah schema-shadowing).
- **RPC** `get_resource_payload(kind, id)` → `jsonb`: validasi `kind` terhadap allowlist literal (bukan SQL dinamis dari input), baca `access_tier`+`is_active` induk, evaluasi akses, kembalikan `{ok:true, payload:{...}}` atau `{ok:false, reason:'need_login'|'pending_approval'|'need_upgrade'|'expired'|'not_available'|'not_found'}`. Tidak pernah membocorkan payload pada cabang penolakan.
- Tabel payload: RLS on, policy `ALL` hanya `is_admin(auth.uid())`; GRANT ke `service_role` (+admin lewat `authenticated` GRANT terbatas untuk form admin). Klien biasa tidak punya jalur SELECT.

## 7. Kontrak data frontend

- Hook baru `useResourcePayload()` (mutation, bukan query auto-fetch) → `{ ok, payload?, reason? }`.
- `canAccessTier()` tetap ada untuk UX, ditambah cek expiry lokal (`subscription_status`, `is_permanent`, `expires_at`) agar UI tidak menjanjikan akses yang akan ditolak server.
- Reason → aksi UI: `need_login` → `/member/login`; `pending_approval` → badge "menunggu approval"; `need_upgrade`/`expired` → `/member/subscription`; `not_available` → state "akses belum tersedia" (CTA tetap tampil, disabled + penjelasan).

## 8. Perubahan per file

**Baru:** `src/hooks/useResourcePayload.ts`, `src/hooks/useAccessLevel.ts`, `src/lib/upgradeCta.ts` (satu-satunya sumber nomor WA + template, dari `profiles_config.whatsapp`), `src/components/ResourceAccessButton.tsx`.

**Diedit:**
- `src/lib/promptAccess.ts` — tambah expiry-aware check.
- `src/hooks/useMemberAuth.ts` — refetch on window focus + expose field langganan.
- `src/components/TierGate.tsx` — hapus `wa.me/6285172385644`, CTA utama ke `/member/subscription`.
- `src/pages/BankPromptDetail.tsx` — hapus `wa.me` hardcoded; render `public_excerpt`, panggil RPC untuk konten.
- `src/pages/BankPrompt.tsx`, `Tutorials.tsx`, `CustomGpts.tsx`, `FreeApps.tsx`, `OtherResources.tsx`, `ClaudeSkills.tsx`, `ClaudeSkillDetail.tsx` — pakai `ResourceAccessButton`.
- `src/pages/AdminPrompts.tsx`, `AdminTutorials.tsx`, `AdminCustomGpts.tsx`, `AdminFreeApps.tsx`, `AdminOtherResources.tsx`, `AdminClaudeSkills.tsx` — field baru + upsert payload.
- `src/hooks/usePrompts.ts`, `useTutorials.ts`, `useCustomGpts.ts`, `useFreeApps.ts`, `useOtherResources.ts`, `useClaudeSkills.ts` — buang kolom sensitif dari tipe & select.
- `src/pages/MemberSubscription.tsx`, `MemberDashboard.tsx`, `MemberBonus.tsx`, `MemberMaterialDetail.tsx`, `MemberPrivateClass.tsx`, `CompactContactCard.tsx`, `ProfileHeader.tsx`, `components/member/PromoMaterialsView.tsx` — semua ambil WA dari `upgradeCta.ts` (saat ini ada 2 nomor berbeda tersebar: `6288228511309` dan `6285172385644`).
- `src/pages/AdminProfile.tsx` — pastikan `whatsapp` terisi; tampilkan peringatan bila kosong (fallback: sembunyikan tombol WA, CTA tetap ke `/member/subscription`).

## 9. Keputusan per kategori

| Kategori | Metadata publik | Payload sensitif | Perlu tier? | Migration | Catatan |
|---|---|---|---|---|---|
| `prompts` | title, description, image, tags, kategori, badge, `public_excerpt` | `content`, `sections` | sudah ada | payload + excerpt | **Prioritas #1 — bocor sekarang** |
| `free_apps` | title, desc, image, `pricing_type`, `price`, `preview_url`, `purchase_url` | `member_access_url` | sudah ada | payload + rename URL | lihat §10 |
| `tutorials` | title, duration, platform, thumbnail | `member_access_url` (jika tier≠public) | sudah ada | payload + `preview_url` | URL video publik tetap `preview_url` |
| `custom_gpts` | title, desc, image | `member_access_url` | sudah ada | payload | — |
| `other_resources` | title, desc, image | `member_access_url` | sudah ada | payload | — |
| `claude_skills` | title, desc, use_case, tags | `skill_content` | **belum ada → tambah** | `access_tier` + payload | isi skill = aset utama, sekarang 100% publik |
| `free_resources` | title, image, link | — | **keputusan D2** | opsional | namanya "free"; mungkin memang publik |
| `tools` | semua | — | **tidak** (D3) | tidak ada | `content` adalah materi tool, ada `section_passwords` sebagai mekanisme terpisah |
| `products` | semua | — | **tidak** | tidak ada | katalog jualan; menggate = merugikan konversi |

## 10. Matriks perilaku Free Apps

| pricing | access_tier | Preview | Beli | Dapatkan Akses |
|---|---|---|---|---|
| free | public | tampil jika `preview_url` ada | sembunyi | buka `member_access_url` langsung (semua boleh) |
| paid | public | tampil | tampil (`purchase_url`) | buka langsung |
| free | premium | tampil | sembunyi | RPC; tidak berhak → CTA sesuai reason |
| paid | premium | tampil | tampil | RPC; tidak berhak → CTA + opsi beli |
| — | — | `preview_url` kosong → tombol Preview tidak dirender | `purchase_url` kosong → tombol Beli tidak dirender | `member_access_url` kosong → tombol disabled "Akses belum tersedia" (bukan hilang) |

Preview **tidak pernah** memakai `member_access_url`. Tombol Beli **tidak pernah** memakai `member_access_url`.

## 11. Subscription expiry

- Server: `resource_access_level()` mengevaluasi `now()` setiap panggilan → expired kehilangan akses instan, cron `expire-subscriptions-hourly` (aktif, `0 * * * *`) tetap jalan hanya untuk sinkronisasi kolom `tier`/`subscription_status` demi laporan admin.
- Kasus "tier masih premium tapi expiry lewat" dan "status expired tapi tier belum berubah" → keduanya jatuh ke `free` oleh helper.
- Admin override permanen → `is_permanent = true` (eksplisit), bukan `expires_at IS NULL`.
- Frontend: `refetchOnWindowFocus`, invalidasi `['profile']`/member profile setelah perubahan langganan, cek expiry lokal untuk UX, dan bila RPC menolak dengan `expired` → invalidasi profil lalu tampilkan banner + arahkan ke `/member/subscription`.

## 12. Strategi data lama, risiko & rollback

- Backfill copy (bukan move): kolom lama tetap ada sepanjang Fase 1-3. Verifikasi `count(payload) = count(induk)` sebelum drop.
- Rollback Fase 1-3: revert kode + hentikan pemakaian RPC; data lama masih utuh. Rollback setelah drop kolom: restore dari tabel payload (`UPDATE ... FROM payload`).
- Risiko: (a) admin form lupa menulis payload → konten hilang di UI; dimitigasi validasi wajib di form prompt; (b) RPC jadi single point of failure → tambahkan error state jelas, bukan silent fail; (c) `open_in_new_tab` + popup blocker karena RPC async → buka tab setelah respons dengan `window.open` di handler yang sama.

## 13. Fase & acceptance criteria

**Fase 1 — tutup kebocoran prompt & skill**
Helper, `prompt_payloads`, `claude_skill_payloads`, `public_excerpt`, `access_tier` untuk `claude_skills`, RPC, update Bank Prompt + Claude Skills + admin-nya.
AC: request anon ke `/rest/v1/prompts` tidak lagi memuat `content`/`sections`; prompt premium mengembalikan `need_upgrade` untuk akun Free; VIP mendapat konten; akun premium yang `expires_at` dimundurkan manual langsung ditolak tanpa menunggu cron.

**Fase 2 — standardisasi URL & Free Apps**
`preview_url`/`purchase_url`/`locked_behavior`/`open_in_new_tab`, payload untuk apps/tutorials/gpts/others, `ResourceAccessButton`.
AC: semua kombinasi di §10 berperilaku sesuai tabel; tidak ada `member_access_url` di payload publik; `member_access_url` kosong menampilkan state "belum tersedia".

**Fase 3 — kategori tambahan + drop kolom lama**
Terapkan keputusan D2/D3; drop kolom sensitif lama setelah verifikasi count.
AC: audit ulang seluruh response anon bersih; tidak ada regresi di Products/Tools.

**Fase 4 — session refresh & polishing**
Refetch on focus, invalidasi cache, `upgradeCta.ts`, banner expiry.
AC: `rg "wa\.me/62"` hanya menemukan `src/lib/upgradeCta.ts`; tab yang dibiarkan terbuka >1 jam memperbarui tier saat difokuskan; `profiles_config.whatsapp` kosong tidak memunculkan link WA rusak.

## 14. Test cases

Anon, Free-approved, Free-unapproved, Premium aktif, Premium expired (status masih active + expires lewat), Premium status `cancelled`, VIP aktif, VIP `is_permanent`, Admin — masing-masing terhadap resource `public/free/premium/vip`. Plus: payload kosong, `is_active=false`, id tidak ada, `kind` tidak valid, RPC dipanggil tanpa JWT, dan percobaan SELECT langsung ke tabel payload sebagai `anon`/`authenticated` (harus permission denied).

## 15. Keputusan yang perlu Anda jawab

- **D1 — `is_approved` untuk tier Free:** (1) Free aktif otomatis setelah registrasi — onboarding mulus, `is_approved` hanya jadi flag moderasi; helper mengabaikannya untuk `free` tapi tetap wajib untuk premium/vip. (2) Free tetap butuh approval admin — kontrol penuh, tapi setiap pendaftar baru melihat "menunggu approval" di semua resource dan admin harus memproses manual. Perilaku saat ini = opsi 2.
- **D2 — `free_resources`:** tambahkan `access_tier` atau biarkan publik?
- **D3 — `tools`:** biarkan tanpa tier (mengandalkan `section_passwords`) atau ikut digate?
- **D4 — nomor WhatsApp kanonik:** sekarang ada `6288228511309` dan `6285172385644`. Mana yang benar, dan ambil dari `profiles_config.whatsapp` saja?
- **D5 — urutan drop kolom lama:** langsung di Fase 3 atau tunda sampai satu siklus verifikasi penuh?
