
## Tujuan

Ubah tier **Premium** dan **VIP** dari permanen menjadi **langganan berbasis periode** (1 / 3 / 6 / 12 bulan) yang dikelola admin. Saat expired → tier otomatis turun ke **Free**. Member melihat banner reminder H-7 dan H-1 di area member. Pembayaran manual dulu (transfer + konfirmasi admin), struktur DB disiapkan agar mudah dihubungkan ke payment gateway nanti.

Tier **Free** tetap permanen (tidak punya expired).

## Perubahan Database

**1. Tambah kolom pada `member_profiles`:**
- `subscription_started_at timestamptz NULL`
- `subscription_expires_at timestamptz NULL` — NULL = permanen (untuk Free / admin override)
- `subscription_status text NOT NULL DEFAULT 'active'` — `active | expired | cancelled`
- `auto_downgraded_at timestamptz NULL` — jejak kapan terakhir turun tier

**2. Tabel baru `subscription_transactions`** (riwayat + siap untuk gateway):
- `member_id`, `tier` (`premium|vip`), `duration_months` (1/3/6/12 atau custom int)
- `amount`, `currency` (default `IDR`)
- `payment_method` (`manual_transfer|gateway`), `payment_reference` (nomor invoice / txn id gateway)
- `status` (`pending|paid|rejected|refunded`)
- `starts_at`, `expires_at`
- `notes`, `created_by` (admin user_id yang approve), `paid_at`
- RLS: member baca miliknya sendiri, admin full akses.

**3. Tabel baru `subscription_plans`** (biar admin bisa atur harga per durasi tanpa hardcode):
- `tier` (`premium|vip`), `duration_months` (1/3/6/12), `price`, `is_active`, `display_order`
- Seed default: Premium & VIP × 4 durasi = 8 baris (harga awal = 0, admin isi).

**4. Function + Cron `expire_subscriptions()`** (SECURITY DEFINER, dijalankan pg_cron tiap jam):
- Cari member dengan `tier IN ('premium','vip') AND subscription_expires_at < now() AND subscription_status='active'`
- Set `tier='free'`, `subscription_status='expired'`, `auto_downgraded_at=now()`.

**5. Trigger `on_subscription_paid`:** saat `subscription_transactions.status` berubah jadi `paid`, otomatis update `member_profiles`:
- `tier` = tier transaksi
- `subscription_started_at` = `starts_at` (kalau member sudah punya langganan aktif tier sama → extend dari `subscription_expires_at` lama)
- `subscription_expires_at` = `starts_at + duration_months`
- `subscription_status = 'active'`

Semua tabel baru dilengkapi GRANT untuk `authenticated` + `service_role`, RLS, dan trigger `updated_at`.

## Admin Dashboard

**Halaman baru `/admin/subscriptions`** (link di `AdminSidebar`):

1. **Tab "Plans"** — CRUD `subscription_plans` (harga per tier × durasi, aktif/nonaktif).
2. **Tab "Transaksi"** — list semua `subscription_transactions`:
   - Filter status (`pending / paid / rejected`), tier, tanggal.
   - Aksi utama: **Approve** (set `status='paid'`, `paid_at=now()`, isi `created_by`) → trigger otomatis update member.
   - Aksi: Reject, tambah catatan.
   - Tombol **"Tambah transaksi manual"** — admin bisa mencatatkan pembayaran offline (pilih member, tier, durasi, jumlah, referensi transfer).
3. **Tab "Member aktif"** — tabel member dengan langganan aktif: nama, tier, expired_at, sisa hari, tombol **"Perpanjang"** (buat transaksi paid langsung) & **"Cabut akses"** (set expired = now).

**Update `AdminMembers.tsx`:**
- Kolom baru: **Expired at** + badge sisa hari (hijau >7, kuning ≤7, merah expired).
- Saat admin edit tier ke Premium/VIP secara manual → muncul field `duration_months` (default 1) supaya `expires_at` ikut ke-set. Opsi "Permanen (tanpa expired)" tersedia untuk kasus khusus (mis. tim internal).

## Member Area

**Banner reminder** di `MemberLayout.tsx` (muncul di semua halaman member):
- `daysLeft ≤ 7` → banner kuning "Langganan {tier} Anda berakhir dalam N hari. Perpanjang sekarang."
- `daysLeft ≤ 1` → banner merah.
- `expired` → banner merah "Langganan Anda sudah berakhir, akses telah diturunkan ke Free." + tombol perpanjang.
- Tombol CTA: buka halaman baru `/member/subscription`.

**Halaman baru `/member/subscription`:**
- Tampilkan status langganan sekarang (tier, tanggal mulai, expired, sisa hari).
- Tampilkan `subscription_plans` yang aktif (Premium & VIP × 4 durasi) dengan harga.
- Tombol "Perpanjang / Upgrade" → buka WhatsApp admin dengan template pesan berisi tier + durasi + nominal (pola sama seperti tombol upgrade yang sudah ada).
- Riwayat transaksi milik member (dari `subscription_transactions`).

**Update `TierBadge` / dashboard member:** kalau expired, tampilkan badge "FREE (turun dari {tier})" selama 30 hari.

## Yang TIDAK termasuk sekarang
- Integrasi payment gateway (Stripe/Paddle/Midtrans). Struktur `payment_method` + `payment_reference` sudah menampung, tinggal diaktifkan di iterasi berikutnya.
- Email/WA notifikasi otomatis (hanya banner in-app sesuai jawaban Anda).
- Auto-renew (semua perpanjangan lewat approval admin dulu).

## File yang Diubah / Dibuat

**Baru:**
- `supabase/migrations/<ts>_subscription_system.sql` (kolom baru + 2 tabel + function expire + trigger + cron + seed plans)
- `src/hooks/useSubscriptionPlans.ts`
- `src/hooks/useSubscriptionTransactions.ts`
- `src/pages/AdminSubscriptions.tsx` (3 tab)
- `src/pages/MemberSubscription.tsx`
- `src/components/member/SubscriptionBanner.tsx`

**Diedit:**
- `src/App.tsx` (route baru admin & member)
- `src/components/admin/AdminSidebar.tsx` (menu "Langganan")
- `src/components/member/MemberLayout.tsx` (mount banner + link sidebar "Langganan Saya")
- `src/pages/AdminMembers.tsx` (kolom expired + field durasi saat set tier berbayar)
- `src/hooks/useMemberAuth.ts` (expose `subscription_expires_at`, `subscription_status`)
- `src/integrations/supabase/types.ts` (auto-regen)
