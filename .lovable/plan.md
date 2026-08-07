# Rencana v2: Server-Side Resource Access Control

Revisi berdasarkan koreksi Anda. Keputusan sementara D1-D5 sudah diterapkan. Belum ada kode/DB yang diubah.

## 0. Temuan verifikasi yang mengubah rencana

- `anon` saat ini punya SELECT **dan UPDATE** pada `prompts`, `free_apps`, `claude_skills`, `member_profiles` (dicek via `has_table_privilege`). Privilege ini tidak muncul di `information_schema.role_table_grants` untuk grantee `anon`/`authenticated` — artinya diwarisi lewat grant ke pseudo-role `PUBLIC`. Konsekuensi penting: `REVOKE ... FROM anon, authenticated` **tidak akan berefek**; revoke harus menyertakan `FROM PUBLIC`, lalu grant ulang secara eksplisit per role.
- Data langganan saat ini: 97 profil, **semuanya** `subscription_status='active'`. Dari yang berbayar: 15 premium + 1 VIP punya `subscription_expires_at IS NULL`, hanya 3 premium yang punya expiry. Jadi backfill otomatis `NULL -> permanen` akan memberi akses seumur hidup ke 16 akun — ini yang Anda tolak, dan angkanya membenarkan penolakan itu.

## 1. Arsitektur final: Opsi B (public catalog view) + payload table + RPC

Anda memilih B; saya setuju dan menjadikannya inti, dikombinasikan dengan payload table karena keduanya menjawab masalah berbeda.

| | A: pindah+drop atomik | **B: catalog view + revoke base** | C: column-level GRANT |
|---|---|---|---|
| Menutup `select=content` | ya | ya | ya |
| Tahan schema berkembang | tidak — kolom sensitif baru otomatis publik | **ya — view adalah allowlist eksplisit** | tidak — kolom baru perlu grant/revoke manual, mudah lupa |
| Auditability | perlu baca ulang semua kolom | **1 definisi view per kategori** | matriks kolom×role, sulit dibaca |
| Risiko drop kolom | tinggi, tidak reversibel di satu langkah | rendah, drop bisa ditunda | tidak ada |
| PostgREST | normal | normal (view di schema `public` = endpoint `/rest/v1/<view>`) | normal, tapi `select=*` error kalau ada kolom tanpa grant |

**Keputusan:** B sebagai security boundary utama; payload table tetap dipakai agar data sensitif tidak berada di tabel yang punya policy `USING (is_active = true)` sama sekali; A (drop kolom lama) dieksekusi di akhir Fase 1 **dalam migration yang sama**, sehingga tidak ada masa transisi terbuka (koreksi #1 & D5).

Struktur per kategori bertier:

```text
public.prompts            <- base table. RLS on. REVOKE ALL FROM PUBLIC/anon/authenticated.
                             hanya service_role + admin RPC yang menyentuhnya.
public.prompt_catalog     <- VIEW security_invoker=on, hanya kolom aman.
                             GRANT SELECT TO anon, authenticated.
public.prompt_payloads    <- content, sections. RLS on. tanpa grant ke anon/authenticated.
public.get_prompt_payload(uuid)   <- read RPC, SECURITY DEFINER
public.admin_upsert_prompt(...)   <- write RPC, SECURITY DEFINER
```

Pengamanan view: `WITH (security_invoker = on)` sehingga RLS base table tetap dievaluasi sebagai pemanggil — view bukan jalan pintas bypass RLS. Policy SELECT pada base table dipertahankan (`is_active = true`) agar view berfungsi untuk anon; yang dicabut adalah **privilege tabel**, bukan policy. Dengan begitu: policy mengizinkan baris, tapi anon tidak punya handle ke tabelnya, hanya ke view.

> Catatan teknis: `security_invoker` mensyaratkan pemanggil punya privilege pada base table. Karena kita justru mencabutnya, view harus **`security_invoker = off`** (default, berjalan sebagai owner) dengan filter baris ditulis eksplisit di dalam view (`WHERE is_active = true`). Ini disengaja dan didokumentasikan: view = satu-satunya definisi baris+kolom publik, diaudit sebagai satu unit. View owner adalah `postgres`, bukan `authenticator`, dan view tidak memuat kolom sensitif sehingga tidak ada eskalasi.

## 2. Privilege matrix final

| Object | anon | authenticated (member) | authenticated (admin) | service_role |
|---|---|---|---|---|
| `prompts` / `free_apps` / … (base) | — | — | — (lewat RPC) | ALL |
| `prompt_catalog` / `free_app_catalog` / … (view) | SELECT | SELECT | SELECT | SELECT |
| `prompt_payloads` / `free_app_payloads` / … | — | — | — (lewat RPC) | ALL |
| `member_profiles` | — | SELECT/UPDATE own (RLS) | ALL (RLS `is_admin`) | ALL |
| `resource_access_level()` | EXECUTE | EXECUTE | EXECUTE | EXECUTE |
| `get_prompt_payload(uuid)` dll. | EXECUTE | EXECUTE | EXECUTE | EXECUTE |
| `admin_upsert_*()` / `admin_delete_*()` | — | — | EXECUTE (dicek `is_admin` di dalam) | EXECUTE |

Admin dan member berbagi role DB `authenticated`; pembedaan dilakukan di dalam fungsi via `public.is_admin(auth.uid())`, bukan lewat GRANT. Itu sebabnya admin **tidak** mendapat grant langsung ke payload table — **Opsi A pada koreksi #5**.

Semua REVOKE ditulis `REVOKE ALL ON public.<t> FROM PUBLIC, anon, authenticated;` karena privilege sekarang diwarisi dari `PUBLIC` (lihat §0).

## 3. Read RPC: per kategori (bukan generic)

Setuju dengan Anda. `get_resource_payload(kind, id)` dibatalkan. Yang dibuat:

- `get_prompt_payload(p_id uuid) RETURNS TABLE(content text, sections jsonb)`
- `get_free_app_access(p_id uuid) RETURNS TABLE(member_access_url text)`
- `get_tutorial_access(p_id uuid)`, `get_custom_gpt_access(p_id uuid)`, `get_other_resource_access(p_id uuid)`
- `get_claude_skill_payload(p_id uuid) RETURNS TABLE(skill_content text)`

Alasan: return type konkret → tipe TypeScript ter-generate berguna; allowlist kategori = daftar fungsi yang ada, tidak ada dispatch runtime; menambah kategori baru tidak bisa "kebetulan" ikut terekspos.

Penolakan dikembalikan sebagai **exception ber-kode**, bukan kolom payload nullable, agar payload secara struktural tidak mungkin ikut terkirim pada cabang gagal:

```
RAISE EXCEPTION 'ACCESS_DENIED:need_login'   USING ERRCODE = '42501';
... :profile_missing | :suspended | :need_upgrade | :expired | :not_available | :not_found
```

Frontend mem-parse suffix setelah `ACCESS_DENIED:`.

Kontrak keamanan tiap fungsi (koreksi #4):
- `SECURITY DEFINER`, `STABLE`, `SET search_path = pg_catalog, public`, seluruh identifier ditulis fully-qualified (`public.prompts`, `public.prompt_payloads`, `auth.uid()`).
- `REVOKE ALL ON FUNCTION ... FROM PUBLIC;` lalu `GRANT EXECUTE TO anon, authenticated;`.
- Tidak menerima `user_id` dari klien — subjek selalu `auth.uid()`.
- Tanpa dynamic SQL sama sekali.
- Urutan wajib: (1) ambil `access_tier` + `is_active` dari base table; (2) `NOT FOUND` atau `is_active=false` → `not_found`; (3) evaluasi otorisasi; (4) **baru** SELECT dari payload table; (5) payload kosong/NULL → `not_available`. Payload tidak pernah dibaca sebelum langkah 3 lolos.
- Fungsi owner bypass RLS — karena itu otorisasi ditulis eksplisit di badan fungsi, RLS tidak dijadikan pengaman utama.

## 4. Admin write RPC transaksional (koreksi #2)

Per kategori: `admin_upsert_prompt(...)`, `admin_upsert_free_app(...)`, `admin_upsert_tutorial(...)`, `admin_upsert_custom_gpt(...)`, `admin_upsert_other_resource(...)`, `admin_upsert_claude_skill(...)`.

- Parameter `p_id uuid DEFAULT NULL` → NULL = create, terisi = update. Tidak ada mode implisit.
- Baris pertama badan fungsi: `IF NOT public.is_admin(auth.uid()) THEN RAISE EXCEPTION 'FORBIDDEN' USING ERRCODE='42501'; END IF;`
- Tidak ada parameter identitas admin; `created_by`/`updated_by` diisi dari `auth.uid()` di dalam fungsi.
- Metadata + payload ditulis berurutan dalam satu badan fungsi = satu transaksi implisit; exception apa pun me-rollback seluruhnya. Tidak mungkin metadata tersimpan tanpa payload.
- `SECURITY DEFINER`, `VOLATILE`, `SET search_path = pg_catalog, public`, `REVOKE ALL FROM PUBLIC`, `GRANT EXECUTE TO authenticated` (dijaga oleh cek `is_admin`).
- **Delete juga perlu RPC**: `admin_delete_prompt(p_id)` dst. Meskipun FK `ON DELETE CASCADE` sudah menjaga konsistensi parent→payload, admin tidak punya privilege DELETE pada base table (§2), jadi tanpa RPC penghapusan tidak mungkin dilakukan sama sekali. RPC delete juga menjadi tempat audit.

## 5. Model subscription & access level (koreksi #6, #7)

**Pemisahan konsep.** `resource_access_level()` mengembalikan level efektif; alasan penolakan dihitung oleh fungsi pendamping `member_access_state()` yang mengembalikan `(level prompt_access_tier, reason text)` supaya UI bisa menampilkan pesan tepat tanpa menebak.

**Perubahan enum/status minimal.** `subscription_status` sekarang bertipe `text` default `'active'` dan seluruh 97 baris bernilai `active` — jadi belum ada nilai yang perlu dimigrasi. Nilai yang diakui distandarkan menjadi:

| status | arti | akses |
|---|---|---|
| `active` | berjalan normal | sampai `expires_at` |
| `cancelled` | tidak auto-renew | **tetap ada sampai `expires_at`** |
| `expired` | sudah lewat, sudah disinkronkan cron | tidak |
| `revoked` | dicabut admin seketika | **tidak, walau `expires_at` masih jauh** |

`revoked` adalah nilai baru — inilah "aksi revoke segera" yang Anda minta, terpisah dari `cancelled`. Dijaga dengan CHECK constraint pada nilai yang diizinkan.

**Permanent override.** Memakai `access_mode text NOT NULL DEFAULT 'subscription'` dengan nilai `subscription | permanent` — lebih jelas daripada boolean, dan menyediakan ruang nilai ketiga di masa depan. `subscription_expires_at IS NULL` tidak lagi berarti apa pun soal akses.

Aturan konsistensi (constraint yang diusulkan):

```sql
CHECK (subscription_status IN ('active','cancelled','expired','revoked'))
CHECK (access_mode IN ('subscription','permanent'))
CHECK (access_mode = 'subscription' OR tier IN ('premium','vip'))   -- permanen hanya utk berbayar
CHECK (tier = 'free' OR access_mode = 'permanent'
       OR subscription_expires_at IS NOT NULL)                       -- berbayar non-permanen wajib expiry
```
Constraint terakhir baru bisa dipasang **setelah** review legacy (§6) selesai; sebelum itu dipasang sebagai `NOT VALID` agar berlaku untuk baris baru saja.

Transisi state:

| Kejadian | Efek |
|---|---|
| Admin beri akses permanen | `access_mode='permanent'`, `subscription_status='active'`, `expires_at` dibiarkan sebagai catatan |
| Admin cabut akses | `subscription_status='revoked'`, `access_mode='subscription'` |
| Member beli subscription baru | trigger `apply_paid_subscription` **wajib** menulis `access_mode='subscription'` — mencegah pewarisan permanen lama; hanya form admin yang bisa memilih permanen secara eksplisit |
| Perpanjangan | `expires_at` di-extend, `access_mode='subscription'`, status `active` |
| Premium → VIP | tier diubah, `access_mode` diset ulang ke `subscription` kecuali admin memilih permanen |
| Turun ke Free | `tier='free'`, `access_mode='subscription'`, `status='expired'` |

Trigger `apply_paid_subscription()` yang ada sekarang tidak menyentuh `access_mode`, jadi perlu diubah — ini penting agar kasus "transaksi mewarisi permanent override" tidak terjadi.

**Tabel keputusan `member_access_state()`:**

| Kondisi | level | reason |
|---|---|---|
| `auth.uid()` NULL | `public` | `need_login` |
| profil tidak ada | `public` | `profile_missing` |
| `is_admin` | `vip` | — (dicek paling awal setelah uid) |
| `subscription_status='revoked'` | `public` | `suspended` |
| tier `free` | `free` | — (D1: `is_approved` tidak lagi menggerbangi Free) |
| tier premium/vip, `access_mode='permanent'` | tier apa adanya | — |
| tier premium/vip, status `active`/`cancelled`, `expires_at > now()` | tier apa adanya | — |
| tier premium/vip, `expires_at <= now()` (cron belum jalan) | `free` | `expired` |
| tier premium/vip, status `expired` | `free` | `expired` |
| tier premium/vip, `expires_at IS NULL` & bukan permanent | `free` | `expired` (fail-closed) |

**`is_approved` (D1).** Tidak lagi dipakai sebagai gerbang akses. Semantiknya diubah menjadi flag moderasi murni dan **tidak** diperkenalkan field baru — `subscription_status='revoked'` sudah menjadi kanal suspensi. `is_approved` tetap ditampilkan di admin sebagai penanda verifikasi manual. Reason `pending_approval` dihapus dari kontrak frontend.

## 6. Legacy permanent: report dulu, bukan backfill (koreksi #3)

Tidak ada backfill otomatis. Urutan:

1. Tambah `access_mode` dengan default `'subscription'` untuk **semua** baris (fail-closed).
2. Jalankan report kandidat:
   ```sql
   SELECT id, full_name, tier, subscription_status, subscription_expires_at,
          subscription_started_at, created_at,
          (SELECT count(*) FROM public.subscription_transactions t
            WHERE t.member_id = m.id AND t.status='paid') AS paid_tx
     FROM public.member_profiles m
    WHERE tier IN ('premium','vip') AND subscription_expires_at IS NULL;
   ```
   Berdasarkan data sekarang: **16 baris** (15 premium, 1 VIP).
3. Klasifikasi: `paid_tx > 0` → kemungkinan besar langganan nyata yang belum ter-set expiry → **beri expiry**, bukan permanen. `paid_tx = 0` → grant manual admin → **perlu review satu per satu**.
4. Default aman untuk yang ambigu: tetap `subscription` + admin menetapkan `expires_at` (usulan: tanggal tetap yang disepakati, mis. 90 hari sejak go-live) sehingga tidak ada yang kehilangan akses mendadak, tapi juga tidak ada yang dapat akses seumur hidup diam-diam.
5. UI review: tab baru **"Legacy tanpa expiry"** di `AdminSubscriptions.tsx` berisi 16 baris tersebut dengan aksi "Set expiry" atau "Tandai permanen" — aktivasi permanen hanya lewat klik admin eksplisit.
6. Setelah daftar kosong → `VALIDATE CONSTRAINT` untuk CHECK expiry.

## 7. Katalog view: kolom aman per kategori

`prompt_catalog`: id, category_id, title, description, image_url, tags, status, order_index, preview_type, preview_url, access_tier, `public_excerpt`, created_at.
`free_app_catalog`: id, title, description, image_url, pricing_type, price, preview_url, purchase_url, locked_behavior, open_in_new_tab, access_tier, order_index.
`tutorial_catalog`: id, title, duration, platform, thumbnail_url, preview_url, access_tier, order_index.
`custom_gpt_catalog`, `other_resource_catalog`: id, title, description, image_url, preview_url, purchase_url, access_tier, order_index.
`claude_skill_catalog`: id, category_id, title, description, use_case, tags, image_url, segment, access_tier, order_index.

Tidak satu pun memuat `content`, `sections`, `skill_content`, `member_access_url`, atau `url`/`access_url` lama. `public_excerpt` adalah teks yang **ditulis admin**, bukan potongan otomatis dari `content`.

Model URL (tidak ada fallback diam-diam dari terlindungi ke publik):

| Field | Lokasi | Publik | Wajib |
|---|---|---|---|
| `preview_url` | base/catalog | ya | opsional |
| `purchase_url` | base/catalog | ya | opsional |
| `member_access_url` | payload table | tidak | opsional |
| `locked_behavior` (`show_cta`\|`hide`) | catalog | ya | wajib, default `show_cta` |
| `open_in_new_tab` | catalog | ya | wajib, default `true` |
| upgrade | tidak disimpan — selalu `/member/subscription` | — | — |

Perilaku Free Apps per kombinasi (Preview hanya dari `preview_url`; Beli hanya dari `purchase_url`; Akses hanya dari RPC): pricing free+public → Preview bila ada, tanpa Beli, Akses langsung. paid+public → Preview + Beli + Akses langsung. free+premium → Preview + Akses ber-RPC. paid+premium → Preview + Beli + Akses ber-RPC. `preview_url` kosong → tombol Preview tidak dirender. `purchase_url` kosong → tombol Beli tidak dirender. `member_access_url` kosong → tombol Akses **tetap dirender, disabled**, label "Akses belum tersedia".

## 8. Popup blocker (koreksi #8)

Klaim lama salah dan dicabut. Perilaku final:

- **Default: navigasi di tab yang sama** setelah RPC berhasil (`window.location.href = url`) ketika `open_in_new_tab = false`.
- Ketika `open_in_new_tab = true`: pada event click (sinkron, sebelum `await`) buka `const w = window.open('', '_blank')` berisi halaman tunggu minimal. Setelah RPC sukses → `w.location = url`. Jika RPC gagal → `w.close()` dan tampilkan toast di tab asal.
- Jika `w` bernilai `null` (popup diblokir) → jangan gagal diam-diam: setelah RPC sukses tampilkan tautan hasil sebagai tombol "Buka" di dalam dialog, sehingga klik kedua adalah gesture pengguna langsung.

## 9. Urutan deploy backward-compatible (koreksi #9)

Tidak boleh ada jendela di mana frontend lama rusak total **atau** data sensitif terbuka. Urutan dalam satu fase rilis:

1. **DB step 1 (aditif, tak merusak):** buat payload table + backfill dari kolom lama + kolom katalog baru + backfill + helper + read RPC + admin RPC + view katalog + GRANT ke view. Base table **belum** dicabut. Frontend lama masih jalan.
2. **Verifikasi:** hitung `count(payload) = count(parent)`, smoke test RPC untuk tiap role.
3. **Deploy frontend baru:** listing pindah ke view, tombol akses pakai RPC, admin pakai admin RPC. Karena base table masih terbaca, tidak ada downtime.
4. **DB step 2 (satu migration atomik):** `REVOKE ALL ... FROM PUBLIC, anon, authenticated` pada base table + `DROP COLUMN` kolom sensitif lama. Setelah step ini kebocoran tertutup, dan frontend yang sudah di-deploy tidak menyentuh base table sama sekali.

Jendela paparan = antara step 1 dan step 4, sama persis dengan kondisi hari ini (tidak lebih buruk), dan step 4 berada di fase yang sama — bukan ditunda ke Fase 3 (D5).

## 10. Perubahan per file

**Baru:** `src/hooks/useResourceAccess.ts` (wrapper RPC per kategori + parsing `ACCESS_DENIED:*`), `src/hooks/useAccessState.ts`, `src/lib/upgradeCta.ts`, `src/lib/openProtectedUrl.ts` (logika §8), `src/components/ResourceAccessButton.tsx`, tab legacy di `src/pages/AdminSubscriptions.tsx`.

**Diedit:** `src/lib/promptAccess.ts` (expiry+`access_mode`-aware, UX saja); `src/hooks/useMemberAuth.ts` (refetch on focus, expose `access_mode`); `src/hooks/usePrompts.ts`, `useTutorials.ts`, `useCustomGpts.ts`, `useFreeApps.ts`, `useOtherResources.ts`, `useClaudeSkills.ts` (baca dari `*_catalog`); `src/pages/BankPrompt.tsx`, `BankPromptDetail.tsx`, `Tutorials.tsx`, `CustomGpts.tsx`, `FreeApps.tsx`, `OtherResources.tsx`, `ClaudeSkills.tsx`, `ClaudeSkillDetail.tsx`; `src/components/TierGate.tsx`; admin: `AdminPrompts.tsx`, `AdminTutorials.tsx`, `AdminCustomGpts.tsx`, `AdminFreeApps.tsx`, `AdminOtherResources.tsx`, `AdminClaudeSkills.tsx`, `AdminMembers.tsx` (aksi revoke + permanen), `AdminSubscriptions.tsx`.

**WA (D4):** `profiles_config.whatsapp` jadi sumber tunggal. Hardcode yang harus dihapus: `TierGate.tsx` & `BankPromptDetail.tsx` (`6285172385644`); `CompactContactCard.tsx`, `ProfileHeader.tsx`, `MemberDashboard.tsx`, `MemberPrivateClass.tsx`, `MemberSubscription.tsx` (`6288228511309`). Bila konfigurasi kosong → tombol WA tidak dirender dan CTA tetap ke `/member/subscription`.

## 11. Kategori (keputusan terkini)

Digate: `prompts`, `free_apps`, `tutorials`, `custom_gpts`, `other_resources`, `claude_skills` (+`access_tier` baru).
Tidak diubah: `products`, `tools` (D3), `free_resources` (D2 — tetap publik).

## 12. Audit lanjutan terpisah: `section_passwords`

Dicatat, **tidak** dikerjakan di iterasi ini dan tidak digabung ke sistem tier. Yang harus diperiksa nanti: apakah kolom `password` ikut terkirim ke frontend, apakah konten terlindungi ikut dalam response yang sama, apakah validasi hanya di klien, dan apakah satu password dipakai bersama banyak pengguna.

## 13. Fase & acceptance criteria

**Fase 1 — tutup kebocoran (prompts + claude_skills), termasuk revoke & drop.**
AC yang diuji sebagai request nyata:
- `GET /rest/v1/prompts?select=*` sebagai anon → error privilege, bukan data.
- Idem sebagai authenticated Free; idem untuk `select=content`, `select=sections`, dan untuk `prompt_payloads`.
- `GET /rest/v1/prompt_catalog?select=*` → 200, dan tidak ada key `content`/`sections`/`url` pada hasil.
- `get_prompt_payload` premium oleh Free → `ACCESS_DENIED:need_upgrade`, response tidak memuat teks prompt.
- Akun premium yang `expires_at`-nya dimundurkan manual → `ACCESS_DENIED:expired` seketika tanpa menunggu cron.
- Akun `cancelled` dengan `expires_at` di masa depan → **berhasil**.
- Akun `revoked` → `ACCESS_DENIED:suspended`.
- VIP aktif → payload lengkap.
- `admin_upsert_prompt` dengan payload sengaja invalid → tidak ada baris metadata baru tertinggal.
- Non-admin memanggil `admin_upsert_prompt` → `FORBIDDEN`.

**Fase 2 — standardisasi URL + Free Apps, tutorials, custom_gpts, other_resources.**
AC: seluruh kombinasi §7 sesuai tabel; tidak ada `member_access_url` dalam response katalog mana pun; `member_access_url` kosong → tombol disabled dengan penjelasan; popup-blocked path menampilkan tombol "Buka", bukan gagal senyap.

**Fase 3 — subscription semantics.**
`access_mode`, status `revoked`, ubah `apply_paid_subscription()`, tab legacy, constraint `NOT VALID` → `VALIDATE` setelah 16 baris selesai direview.
AC: transaksi paid baru selalu menghasilkan `access_mode='subscription'`; revoke admin memutus akses pada request berikutnya; tidak ada baris berbayar non-permanen tanpa expiry.

**Fase 4 — session/cache & CTA.**
AC: `rg "wa\.me/62"` hanya cocok di `src/lib/upgradeCta.ts`; tab yang dibiarkan terbuka memperbarui state saat difokuskan; RPC yang menolak dengan `expired` memicu invalidasi profil + banner.

## 14. Risiko & rollback

- Rollback Fase 1 setelah DB step 4 memerlukan restore kolom dari payload table (`ALTER TABLE ADD COLUMN` + `UPDATE ... FROM payload` + regrant). Karena itu step 4 dijalankan hanya setelah AC step 2-3 hijau.
- Risiko terbesar: admin form belum sepenuhnya pindah ke RPC saat privilege dicabut → admin tidak bisa menyimpan apa pun. Mitigasi: step 3 (frontend) mendahului step 4, dan smoke test admin create/update/delete masuk gate sebelum step 4.
- `REVOKE` yang lupa menyertakan `PUBLIC` akan tampak berhasil tapi tidak menutup apa pun (§0). Masuk checklist verifikasi via `has_table_privilege('anon', ...)`.

## 15. Yang masih perlu Anda putuskan

- **P1:** default expiry untuk 16 akun legacy ambigu — usulan 90 hari sejak go-live. Setuju, atau tanggal lain?
- **P2:** apakah `is_approved` dipertahankan sebagai flag moderasi non-fungsional, atau dihapus sekalian dari skema?
- **P3:** apakah `tutorials` yang ber-tier `public` tetap menyimpan URL video di `preview_url` (terbuka), atau semua URL tutorial dipindah ke payload apa pun tier-nya?
