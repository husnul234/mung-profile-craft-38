# Rencana v3 (final draft) — Resource Access Control & Entitlement Hardening

## 1. Perubahan dari v2

| # | v2 | v3 |
|---|---|---|
| Koreksi fakta | "privilege diwarisi dari pseudo-role `PUBLIC`" | **Salah, dicabut.** `aclexplode(relacl)` menunjukkan `anon` dan `authenticated` punya grant **langsung** `INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN` pada **seluruh 60 tabel** `public`. Tidak ada grant lewat `PUBLIC`. REVOKE harus menyasar `anon, authenticated` langsung. |
| Temuan baru | — | **Self-upgrade entitlement dapat dieksekusi hari ini** (§2.1). Ini menggeser prioritas: bukan lagi kebocoran baca, tapi eskalasi tulis. |
| Revoke `member_profiles` UPDATE | tidak dibahas | Opsi **B**: cabut UPDATE langsung, ganti `update_my_profile()` allowlist |
| `revoked` | → level `public`, reason `suspended` | → **effective tier `free`**, reason `subscription_revoked`. Suspensi akun jadi konsep terpisah `account_status` |
| `is_approved` | "diubah semantiknya" | **Deprecated, dipertahankan apa adanya**, tidak dipakai untuk access control, dihapus belakangan (P2) |
| Kontrak RPC | exception `ACCESS_DENIED:<reason>` di-parse frontend | **Return type terstruktur** `(granted, reason, payload)` dengan enum `resource_access_reason` |
| Urutan fase | subscription semantics di Fase 3 | **Fase 0 Foundation** mendahului seluruh enforcement resource |
| Legacy 16 akun | backfill + review | grace 90 hari + tabel audit terpisah, helper fail-closed **baru diaktifkan setelah** grace diberikan |
| Tutorial URL | `preview_url` untuk tier public | **Semua URL konten tutorial di payload** sebagai `content_url`; `preview_url` hanya trailer (P3) |
| Catalog view | `security_invoker=off` | + `security_barrier=true`, allowlist kolom eksplisit, owner `postgres` (non-login dari aplikasi) |
| Drop kolom lama | atomik bersama revoke | **dipisah**: revoke dulu, drop satu rilis kemudian; payload = kanonik sejak revoke |
| Privilege matrix | mencampur "authenticated admin" sebagai baris grant | Dua dimensi terpisah: DB privilege vs application authorization |

## 2. Arsitektur final

### 2.1 Threat analysis: self-upgrade `member_profiles` (blocker #1)

Policy aktual:

```
Users can update own profile [UPDATE]  USING (auth.uid() = user_id)  WITH CHECK = (tidak ada)
```

Ketika `WITH CHECK` kosong, Postgres memakai ekspresi `USING` sebagai check. Artinya baris hasil hanya wajib tetap milik pemanggil — **tidak ada satu pun batasan kolom**. Digabung dengan grant `UPDATE` langsung untuk `authenticated`, request berikut berhasil hari ini bagi member Free mana pun yang punya access token:

```http
PATCH /rest/v1/member_profiles?user_id=eq.<uid-sendiri>
Authorization: Bearer <access_token member biasa>
Content-Type: application/json

{"tier":"vip","subscription_status":"active",
 "subscription_expires_at":"2099-01-01T00:00:00Z","is_approved":true}
```

Hasil: member menjadi VIP permanen tanpa transaksi. Variasi lain yang sama-sama lolos: memundurkan `auto_downgraded_at`, memalsukan `subscription_started_at`, atau mengosongkan `previous_tier` untuk menghapus jejak downgrade. Sistem tier resource yang sedang kita rancang **tidak ada gunanya** selama lubang ini terbuka — inilah alasan urutan fase diubah.

Kolom lain yang perlu dicatat: `user_roles` juga memberi `authenticated` grant `INSERT/UPDATE/DELETE`, tetapi tabel itu **tidak punya policy** untuk ketiga command tersebut, sehingga RLS menolaknya. Eskalasi ke admin tidak mungkin lewat jalur itu. Yang bocor spesifik adalah `member_profiles` karena punya policy UPDATE permisif.

Matriks kolom `member_profiles` (13 kolom aktual) sesudah perbaikan:

| Kolom | Baca | Tulis |
|---|---|---|
| `id`, `user_id`, `created_at`, `updated_at` | pemilik + admin | sistem |
| `full_name`, `whatsapp` | pemilik + admin | **pemilik via `update_my_profile()`**, admin |
| `tier`, `previous_tier` | pemilik + admin | trigger pembayaran, `expire_subscriptions()`, admin RPC |
| `subscription_started_at`, `subscription_expires_at`, `subscription_status` | pemilik + admin | trigger pembayaran, cron, admin RPC |
| `auto_downgraded_at` | pemilik + admin | cron |
| `access_mode` (baru) | pemilik + admin | admin RPC saja |
| `account_status` (baru) | pemilik + admin | admin RPC saja |
| `is_approved` (deprecated) | pemilik + admin | admin RPC saja; tidak dibaca oleh logika akses |

Sebelum → sesudah:

```sql
-- SEBELUM
GRANT INSERT,SELECT,UPDATE,DELETE,... ON public.member_profiles TO anon, authenticated;
POLICY "Users can update own profile" FOR UPDATE USING (auth.uid() = user_id);

-- SESUDAH
REVOKE ALL ON public.member_profiles FROM anon, authenticated;
GRANT SELECT ON public.member_profiles TO authenticated;   -- RLS tetap membatasi ke baris sendiri
DROP POLICY "Users can update own profile";
DROP POLICY "Anyone can insert own member profile";        -- insert ditangani trigger handle_new_member (SECURITY DEFINER)
-- policy admin & self-select dipertahankan
public.update_my_profile(p_full_name text, p_whatsapp text)  -- SECURITY DEFINER, allowlist 2 kolom
```

`update_my_profile` menulis **hanya** `full_name` dan `whatsapp` pada baris `user_id = auth.uid()`. Kolom baru di masa depan tidak otomatis dapat ditulis — inilah keunggulan opsi B yang Anda pilih.

### 2.2 Boundary resource

Per kategori bertier (`prompts`, `free_apps`, `tutorials`, `custom_gpts`, `other_resources`, `claude_skills`):

```text
public.<t>              base table   REVOKE ALL FROM anon, authenticated. RLS tetap on.
public.<t>_catalog      VIEW         security_barrier=true, kolom allowlist eksplisit,
                                     filter aktif/published ditulis di dalam view,
                                     owner=postgres. GRANT SELECT TO anon, authenticated.
public.<t>_payloads     TABLE        RLS on, tanpa grant ke anon/authenticated.
public.get_<t>_access(uuid)          read RPC, SECURITY DEFINER, return terstruktur
public.admin_upsert_<t>(...)         write RPC transaksional
public.admin_delete_<t>(uuid)        delete RPC (admin tidak punya DELETE langsung)
```

**Konsekuensi view berjalan sebagai owner.** `security_invoker=off` berarti RLS base table tidak dievaluasi untuk pemanggil; view-lah yang menentukan baris. Ini aman **karena tiga hal sekaligus**: (a) daftar kolom adalah allowlist eksplisit, tidak pernah `SELECT *`, sehingga kolom sensitif secara struktural tak bisa keluar; (b) filter baris (`is_active = true`, dan untuk `prompts` juga `status = 'published'`) ditulis di dalam view, menduplikasi persis predikat policy publik yang ada sekarang; (c) owner `postgres` bukan role yang dipakai aplikasi untuk login — `authenticator` tidak dapat menjadi owner view ini, jadi tidak ada jalur eskalasi. `security_barrier=true` mencegah fungsi murah buatan pengguna dievaluasi sebelum filter view (kebocoran lewat error message / side channel).

Setiap penambahan kolom ke base table **tidak** otomatis masuk view. Ini dijadikan checklist review skema, bukan sekadar harapan.

### 2.3 Kontrak read RPC (blocker #8)

Dipilih: **return terstruktur**, bukan exception ber-string.

```sql
CREATE TYPE public.resource_access_reason AS ENUM
  ('granted','need_login','profile_missing','account_suspended',
   'subscription_revoked','need_upgrade','expired','not_available','not_found');

public.get_prompt_access(p_id uuid)
  RETURNS TABLE(granted boolean, reason public.resource_access_reason,
                content text, sections jsonb)

public.get_free_app_access(p_id uuid)
  RETURNS TABLE(granted boolean, reason public.resource_access_reason,
                member_access_url text)

public.get_tutorial_access(p_id uuid)
  RETURNS TABLE(granted boolean, reason public.resource_access_reason,
                content_url text)
-- idem: get_custom_gpt_access, get_other_resource_access, get_claude_skill_access
```

Alasan menang atas exception: tipe TypeScript ter-generate stabil dan nullable-nya jelas; `reason` adalah enum DB sehingga nilai baru tidak bisa diketik sembarangan; frontend tidak pernah menyentuh `error.message`; error sistem (koneksi, bug SQL) tetap muncul sebagai exception sehingga penolakan bisnis dan kegagalan teknis tidak tercampur.

Urutan wajib di dalam setiap RPC — payload variable **tidak diisi** sebelum langkah 4 lolos:
1. baca `access_tier` + filter aktif dari base table; tidak ada → `(false,'not_found',NULL...)`
2. `v_state := public.member_access_state()`
3. state menghasilkan reason non-`granted` yang bersifat akun (`need_login`, `profile_missing`, `account_suspended`) → langsung kembalikan
4. `public.tier_gte(v_state.level, v_access_tier)` gagal → `need_upgrade` atau `expired`/`subscription_revoked` sesuai state
5. baru SELECT payload; NULL/kosong → `(false,'not_available',NULL...)`
6. `(true,'granted', <payload>)`

Semua fungsi: `SECURITY DEFINER`, `STABLE`, `SET search_path = pg_catalog, public`, identifier fully-qualified, tanpa dynamic SQL, tanpa parameter identitas user. REVOKE/GRANT ditulis **dengan signature lengkap** (`REVOKE ALL ON FUNCTION public.get_prompt_access(uuid) FROM PUBLIC;`) agar overload tidak terlewat.

### 2.4 Tutorial (P3)

`tutorials.url` yang sekarang publik dipindah ke `tutorial_payloads.content_url` **untuk semua tier, termasuk `public`**. `get_tutorial_access` mengembalikan `content_url` kepada anon bila `access_tier='public'`. Efeknya: mengubah satu tutorial dari public ke premium tidak meninggalkan URL apa pun di response katalog. `preview_url` di katalog hanya diisi trailer/demo yang memang boleh publik, dan kosong secara default (tidak di-backfill dari `url`).

### 2.5 CTA & popup

`src/lib/upgradeCta.ts` jadi sumber tunggal WA (dari `profiles_config.whatsapp`); hardcode dihapus dari `TierGate.tsx`, `BankPromptDetail.tsx` (`6285172385644`) dan `CompactContactCard.tsx`, `ProfileHeader.tsx`, `MemberDashboard.tsx`, `MemberPrivateClass.tsx`, `MemberSubscription.tsx` (`6288228511309`). Konfigurasi kosong → tombol WA tidak dirender, CTA tetap `/member/subscription`.

Popup: default navigasi tab yang sama; bila `open_in_new_tab` → `window.open('','_blank')` sinkron saat click, isi `location` setelah RPC sukses, `close()` bila ditolak; bila hasil `window.open` `null` (diblokir) → tampilkan dialog berisi tombol "Buka" agar klik kedua menjadi gesture langsung.

## 3. State machine akun & subscription

Dua sumbu terpisah (blocker #2).

**Sumbu A — `account_status` (`active` | `suspended`).** Kolom baru, default `active`. Hanya admin RPC yang mengubahnya. Migrasi nilai lama: **tidak ada nilai yang dipetakan dari `is_approved`** — seluruh 97 baris mulai dari `active`, karena `is_approved=false` selama ini berarti "belum diverifikasi", bukan "dilarang". Suspended user **tetap boleh login** (memblokir login butuh perubahan di layer auth Supabase yang di luar cakupan ini) tetapi semua RPC resource mengembalikan `account_suspended`, dan member area menampilkan halaman status. `is_approved` dipertahankan, ditandai deprecated di komentar kolom + tipe TS, dan referensinya di `AdminMembers.tsx` (tombol "Aktif/Diblokir") diberi label baru agar tidak lagi menyiratkan kontrol akses; penghapusan kolom menunggu audit referensi selesai.

**Sumbu B — subscription.** `subscription_status ∈ {active, cancelled, expired, revoked}`, `access_mode ∈ {subscription, permanent}`.

| Kondisi (urut evaluasi) | effective level | reason |
|---|---|---|
| `auth.uid()` NULL | `public` | `need_login` |
| `is_admin(auth.uid())` | `vip` | `granted` |
| profil tidak ada | `public` | `profile_missing` |
| `account_status='suspended'` | `public` | `account_suspended` |
| tier `free` | `free` | `granted` |
| `access_mode='permanent'` + `account_status='active'` | tier apa adanya | `granted` |
| `subscription_status='revoked'` | **`free`** | `subscription_revoked` |
| `subscription_status='expired'` | **`free`** | `expired` |
| `subscription_status IN ('active','cancelled')` + `expires_at > now()` | tier apa adanya | `granted` |
| `subscription_status IN ('active','cancelled')` + `expires_at <= now()` | **`free`** | `expired` |
| berbayar, `expires_at IS NULL`, bukan permanent | **`free`** | `expired` (fail-closed) |

`cancelled` = tidak auto-renew, akses tetap sampai `expires_at`. `revoked` = pencabutan langganan seketika, member **tetap member Free** dan tetap bisa membuka resource tier Free. Tidak ada kondisi di mana subscription revoked disebut suspended.

Transisi yang harus ditulis di kode:

| Event | Efek |
|---|---|
| `apply_paid_subscription()` (trigger, perlu diubah) | set `access_mode='subscription'` **secara eksplisit**, `subscription_status='active'`, extend/`starts_at` seperti sekarang. Mencegah pewarisan permanent lama. |
| Admin beri permanen | `access_mode='permanent'`, `subscription_status='active'` |
| Admin cabut langganan | `subscription_status='revoked'`, `access_mode='subscription'` |
| Admin suspend akun | `account_status='suspended'` (tidak menyentuh tier/subscription) |
| `expire_subscriptions()` cron | hanya sinkronisasi administratif; wajib menambahkan `AND access_mode='subscription'` pada WHERE-nya agar akun permanen tidak ikut diturunkan |
| Premium → VIP | tier diubah + `access_mode` di-reset ke `subscription` kecuali admin memilih permanen |
| Turun ke Free | `tier='free'`, `access_mode='subscription'`, `previous_tier` diisi |

Constraint yang diusulkan (yang terakhir dipasang `NOT VALID`, di-`VALIDATE` setelah legacy selesai):

```sql
CHECK (subscription_status IN ('active','cancelled','expired','revoked'))
CHECK (account_status IN ('active','suspended'))
CHECK (access_mode IN ('subscription','permanent'))
CHECK (access_mode = 'subscription' OR tier IN ('premium','vip'))
CHECK (tier = 'free' OR access_mode = 'permanent' OR subscription_expires_at IS NOT NULL) NOT VALID
```

**Legacy (P1).** 16 baris berbayar tanpa expiry (15 premium, 1 VIP; seluruhnya `status='active'`). Penanganan: tabel audit terpisah `subscription_legacy_reviews(member_id, detected_at, granted_expires_at, resolution, resolved_at, resolved_by, notes)` — bukan kolom flag di `member_profiles`, karena review adalah peristiwa dengan jejak waktu dan pelaku, dan tabel terpisah otomatis "hilang" saat selesai tanpa meninggalkan kolom mati. "Belum direview" = baris dengan `resolution IS NULL`.

Prosesnya: saat migration foundation, setiap baris kandidat diberi `subscription_expires_at = <go-live> + 90 hari`, `access_mode='subscription'`, dan satu baris di tabel audit. Tab baru di `AdminSubscriptions.tsx` menampilkan jumlah yang belum direview dan dua aksi: "Set expiry final" atau "Tandai permanen". Banner peringatan muncul di dashboard admin mulai H-30 sebelum grace habis. Helper fail-closed baru diaktifkan **setelah** langkah ini, sehingga tidak ada akun yang kehilangan akses mendadak.

## 4. Privilege matrix final (dua dimensi)

**Dimensi 1 — DB privilege.** PostgreSQL tidak bisa membedakan member dan admin; keduanya adalah role `authenticated`.

| Object | anon | authenticated | service_role |
|---|---|---|---|
| `member_profiles` | — | SELECT (RLS: baris sendiri / admin) | ALL |
| base table resource (6 kategori) | — | — | ALL |
| `*_catalog` view | SELECT | SELECT | SELECT |
| `*_payloads` | — | — | ALL |
| `subscription_legacy_reviews` | — | — | ALL |
| `resource_access_level()`, `member_access_state()` | EXECUTE | EXECUTE | EXECUTE |
| `get_*_access(uuid)` | EXECUTE | EXECUTE | EXECUTE |
| `update_my_profile(text,text)` | — | EXECUTE | EXECUTE |
| `admin_upsert_*`, `admin_delete_*`, `admin_set_*` | — | EXECUTE | EXECUTE |

**Dimensi 2 — application authorization** (dievaluasi di dalam fungsi):

| Fungsi | non-admin authenticated | admin authenticated |
|---|---|---|
| `get_*_access` | dijawab sesuai tier efektif | selalu `granted` (admin = level vip) |
| `update_my_profile` | boleh, terbatas 2 kolom, baris sendiri | sama |
| `admin_*` | ditolak `FORBIDDEN` oleh `public.is_admin(auth.uid())` | boleh |

Grant EXECUTE ke seluruh `authenticated` pada fungsi admin adalah **disengaja**; penegakan ada di badan fungsi, bukan di GRANT.

## 5. Urutan migration & deployment

**Fase 0 — Foundation entitlement (tidak menyentuh resource).**
M0.1 `account_status`, `access_mode` (default aman), komentar deprecated pada `is_approved`, CHECK constraint (yang terakhir `NOT VALID`).
M0.2 `subscription_legacy_reviews` + isi 16 baris + set grace 90 hari.
M0.3 ubah `apply_paid_subscription()` dan `expire_subscriptions()`.
M0.4 `member_access_state()` + `resource_access_level()` (belum dipakai siapa pun).
M0.5 **Tutup self-upgrade:** `update_my_profile()`, drop policy UPDATE/INSERT permisif, `REVOKE ALL ... FROM anon, authenticated` + `GRANT SELECT TO authenticated` pada `member_profiles`.
Deploy FE bersamaan dengan M0.5 (tidak ada tempat lain di kode yang menulis `member_profiles` selain `AdminMembers.tsx`, yang harus lebih dulu pindah ke admin RPC — ini dependensi keras).
UI: tab legacy + banner grace + aksi revoke/suspend/permanen di `AdminMembers.tsx`.

**Fase 1 — Keamanan resource (prompts + claude_skills).**
M1.1 enum `resource_access_reason`; payload table + backfill; `access_tier` untuk `claude_skills`; `public_excerpt`.
M1.2 catalog view + GRANT; read RPC; admin upsert/delete RPC.
M1.3 deploy frontend baru (list dari view, akses dari RPC, admin dari RPC) — base table masih terbaca, jadi tidak ada downtime.
M1.4 `REVOKE ALL ON <base> FROM anon, authenticated`. **Kolom lama belum di-drop.**

**Fase 2 — free_apps, tutorials, custom_gpts, other_resources.** Pola sama M1.1→M1.4, termasuk `content_url` untuk tutorial, `preview_url`/`purchase_url`/`locked_behavior`/`open_in_new_tab`, dan `ResourceAccessButton`.

**Fase 3 — Cleanup.** Drop kolom lama (`prompts.content`, `prompts.sections`, `free_apps.access_url`, `tutorials.url`, dst.), `VALIDATE CONSTRAINT` expiry, hapus `is_approved` bila audit referensi bersih.

**Strategi retain-vs-drop (blocker #11).** Dipilih **retain one release cycle**. Setelah M1.4 kolom lama tidak dapat dibaca siapa pun kecuali `service_role`, jadi menyimpannya tidak menimbulkan kebocoran, sementara rollback jadi murah (cukup regrant). Aturan wajib selama masa simpan: **payload table adalah sumber kanonik sejak M1.4**; admin RPC hanya menulis ke payload dan tidak lagi menyentuh kolom lama; kolom lama otomatis jadi basi dan diperlakukan read-only. Rollback setelah Fase 3 berarti merekonstruksi kolom dari payload (`ADD COLUMN` + `UPDATE ... FROM payload` + regrant). Tanggal drop ditetapkan satu rilis setelah Fase 2 lulus AC.

**Audit privilege schema (blocker #10)** dijalankan sebagai laporan read-only sebelum Fase 0, dengan klasifikasi:
- *Critical* — `member_profiles` UPDATE untuk `authenticated` (§2.1). Sudah dikonfirmasi eksploitabel.
- *Needs migration* — grant `UPDATE/DELETE/INSERT` `anon`+`authenticated` pada 60 tabel; RLS menahan sebagian besar, tapi setiap policy permisif baru langsung menjadi lubang. Dicabut bertahap per fase, bukan sekaligus.
- *Expected* — `SELECT` publik pada tabel katalog & `service_role ALL`.
- *Unused* — `TRUNCATE/REFERENCES/TRIGGER/MAINTAIN` untuk `anon`/`authenticated` di seluruh tabel: tidak ada kegunaan aplikatif, aman dicabut.
Laporan juga mencakup sequence, function EXECUTE, schema USAGE/CREATE, default privileges, 18 fungsi `SECURITY DEFINER` yang ada, dan konfirmasi RLS (saat ini **60/60 tabel sudah RLS-enabled**). Tidak ada revoke massal tanpa impact analysis.

Audit lanjutan terpisah, tidak dikerjakan di iterasi ini: `section_passwords` (apakah password terkirim ke frontend, validasi hanya di klien, password dipakai bersama). Tools tidak diubah.

## 6. Acceptance tests

**Fase 0**
- `PATCH /rest/v1/member_profiles` dengan body `{"tier":"vip"}` sebagai member Free → **ditolak privilege**, dan `tier` di DB tidak berubah. Ulangi untuk `subscription_expires_at`, `subscription_status`, `access_mode`, `account_status`, `is_approved`.
- `update_my_profile('Nama Baru','0812...')` → nama & WA berubah; kolom entitlement tidak berubah sedikit pun.
- `GET /rest/v1/member_profiles` sebagai member → hanya baris sendiri; sebagai anon → ditolak.
- Transaksi paid baru pada akun yang sebelumnya `access_mode='permanent'` → hasilnya `subscription`.
- `expire_subscriptions()` dijalankan manual → tidak menurunkan akun `permanent`.
- 16 akun legacy punya `expires_at` = go-live+90h dan satu baris `subscription_legacy_reviews` dengan `resolution IS NULL`; hitungan "belum direview" tampil di admin.
- State transition: active→cancelled (akses tetap), cancelled+expiry lewat (free/`expired`), revoked (free/`subscription_revoked`, resource Free **masih** bisa dibuka), suspended (semua ditolak `account_suspended`), permanent (tetap penuh), admin (selalu granted).

**Fase 1/2**
- `GET /rest/v1/prompts?select=*` sebagai anon → error privilege. Idem `select=content`, `select=sections`, dan sebagai authenticated Free. Idem `prompt_payloads`, `tutorial_payloads`.
- `GET /rest/v1/prompt_catalog?select=*` → 200; response tidak memuat `content`, `sections`, `url`, `access_url`, `content_url`, `member_access_url`.
- Prompt `status='draft'`, `is_active=false`, tutorial nonaktif → tidak muncul di view.
- `get_prompt_access` premium oleh Free → `granted=false`, `reason='need_upgrade'`, kolom payload NULL.
- Akun premium yang `expires_at`-nya dimundurkan manual → `reason='expired'` seketika, tanpa menunggu cron.
- Akun `cancelled` dengan expiry masa depan → `granted=true`.
- Tutorial `access_tier='public'` oleh anon → `granted=true` + `content_url`; setelah diubah ke `premium`, anon → `need_upgrade` dan katalog tetap tidak memuat URL.
- `admin_upsert_prompt` dengan payload invalid → tidak ada baris metadata tertinggal.
- Non-admin memanggil `admin_upsert_prompt`/`admin_delete_prompt` → `FORBIDDEN`.
- Setelah M1.4, ulangi seluruh direct-SELECT test pada base table → tetap ditolak meski kolom lama masih ada.
- `rg "wa\.me/62"` hanya cocok di `src/lib/upgradeCta.ts`.

## 7. Risiko yang masih tersisa

- **Dependensi keras Fase 0:** `AdminMembers.tsx` saat ini meng-`UPDATE` `member_profiles` langsung (tier, `is_approved`). Bila M0.5 dijalankan sebelum halaman itu pindah ke admin RPC, admin kehilangan kemampuan mengubah tier. Mitigasi: admin RPC + deploy FE masuk gate wajib sebelum revoke.
- **Suspended user tetap bisa login.** Pemblokiran di layer auth tidak dicakup; yang dijamin hanyalah penolakan di seluruh RPC resource. Jika Anda ingin login benar-benar ditolak, itu pekerjaan terpisah.
- **Grace 90 hari bergantung pada tindakan admin.** Bila 16 akun tidak direview sampai grace habis, mereka turun ke Free otomatis. Banner H-30 mengurangi, tidak menghilangkan, risiko ini.
- **Kolom lama tersimpan satu siklus.** Aman dari sisi privilege, tapi menciptakan dua salinan data. Dijaga aturan "payload kanonik, kolom lama read-only"; kalau aturan itu dilanggar oleh perubahan lain, bisa muncul divergensi.
- **View sebagai owner** memindahkan tanggung jawab filter baris dari policy ke definisi view. Perubahan policy di masa depan tidak otomatis tercermin di view — masuk checklist review skema.
- **57 tabel lain** masih memberi `authenticated` grant tulis penuh dan hanya dilindungi RLS. Rencana ini hanya mencabut pada tabel yang disentuh; sisanya masuk backlog audit *needs migration*.
- **Enum `resource_access_reason`** menambah nilai di masa depan memerlukan `ALTER TYPE ... ADD VALUE` yang tidak bisa dijalankan dalam transaksi bersama pemakaiannya — perlu migration terpisah.
