

# Fitur Affiliate Produk Lengkap

## Ringkasan
Sistem affiliate 1-level di mana semua member otomatis bisa menjadi affiliate. Setiap member mendapat kode referral unik, bisa generate link per produk, dan mendapat komisi persentase dari setiap konversi. Admin bisa input konversi manual (dan di masa depan via webhook).

---

## 1. Database

### Tabel Baru

**`affiliate_settings`** (1 row, konfigurasi global)
| Kolom | Tipe | Keterangan |
|-------|------|------------|
| id | uuid PK | |
| commission_percent | numeric (default 10) | Komisi global (%) |
| cookie_days | integer (default 30) | Durasi tracking cookie (hari) |
| min_payout | numeric (default 50000) | Minimum pencairan |
| is_active | boolean (default true) | Fitur affiliate aktif/tidak |
| updated_at | timestamptz | |

RLS: Admin ALL, Member SELECT

**`affiliate_profiles`** (1 per member)
| Kolom | Tipe | Keterangan |
|-------|------|------------|
| id | uuid PK | |
| user_id | uuid UNIQUE NOT NULL | FK ke auth.users |
| referral_code | text UNIQUE NOT NULL | Kode unik (auto-generate) |
| custom_alias | text UNIQUE nullable | Alias custom opsional |
| total_clicks | integer (default 0) | Counter denormalisasi |
| total_conversions | integer (default 0) | Counter denormalisasi |
| total_earned | numeric (default 0) | Total komisi earned |
| total_paid | numeric (default 0) | Total komisi sudah dibayar |
| created_at | timestamptz | |

RLS: Admin ALL, User SELECT/UPDATE own row

**`product_commissions`** (override komisi per produk, opsional)
| Kolom | Tipe | Keterangan |
|-------|------|------------|
| id | uuid PK | |
| product_id | uuid NOT NULL | FK ke products |
| commission_percent | numeric NOT NULL | Override % untuk produk ini |
| created_at | timestamptz | |

RLS: Admin ALL, Member SELECT

**`affiliate_clicks`** (tracking klik)
| Kolom | Tipe | Keterangan |
|-------|------|------------|
| id | uuid PK | |
| affiliate_id | uuid NOT NULL | FK ke affiliate_profiles |
| product_id | uuid nullable | Produk yang diklik |
| clicked_at | timestamptz (default now) | |
| ip_address | text nullable | |
| user_agent | text nullable | |

RLS: Admin ALL, Affiliate SELECT own rows

**`affiliate_conversions`** (penjualan via referral)
| Kolom | Tipe | Keterangan |
|-------|------|------------|
| id | uuid PK | |
| affiliate_id | uuid NOT NULL | FK ke affiliate_profiles |
| product_id | uuid NOT NULL | FK ke products |
| buyer_name | text nullable | Nama pembeli |
| buyer_contact | text nullable | WA/email pembeli |
| sale_amount | numeric NOT NULL | Harga jual |
| commission_percent | numeric NOT NULL | % komisi saat konversi |
| commission_amount | numeric NOT NULL | Nominal komisi |
| status | text (default 'pending') | pending / approved / rejected / paid |
| notes | text nullable | Catatan admin |
| created_at | timestamptz | |
| approved_at | timestamptz nullable | |

RLS: Admin ALL, Affiliate SELECT own rows

**`affiliate_payouts`** (riwayat pembayaran)
| Kolom | Tipe | Keterangan |
|-------|------|------------|
| id | uuid PK | |
| affiliate_id | uuid NOT NULL | FK ke affiliate_profiles |
| amount | numeric NOT NULL | Jumlah dibayar |
| method | text nullable | Transfer bank / e-wallet |
| reference | text nullable | No. referensi transfer |
| notes | text nullable | |
| paid_at | timestamptz (default now) | |

RLS: Admin ALL, Affiliate SELECT own rows

### Trigger / Function
- **Auto-generate referral code**: Trigger on `member_profiles` INSERT yang otomatis membuat row di `affiliate_profiles` dengan kode unik (format: 8 karakter alfanumerik)
- **Update counters**: Function untuk update `total_clicks`, `total_conversions`, `total_earned`, `total_paid` di `affiliate_profiles` saat ada insert/update di tabel terkait

---

## 2. Halaman Member (Affiliate Dashboard)

### `MemberAffiliate.tsx` (route: `/member/affiliate`)
Ditambahkan di MemberLayout sebagai tab/menu baru.

**Konten:**
- **Statistik ringkasan**: 4 kartu (Total Klik, Total Konversi, Komisi Pending, Total Dibayar)
- **Link Referral Generator**: Dropdown pilih produk, tampilkan link referral, tombol salin
- **Link umum** (tanpa produk spesifik): `https://domain.com/?ref=KODE`
- **Tabel riwayat konversi**: produk, tanggal, jumlah, komisi, status (badge warna)
- **Tabel riwayat pembayaran**: tanggal, jumlah, metode, referensi

---

## 3. Admin Panel Affiliate

### `AdminAffiliateSettings.tsx` (route: `/admin/affiliate-settings`)
- Form setting: komisi global (%), cookie days, min payout, aktif/nonaktif
- Tabel override komisi per produk (pilih produk, set %)
- Tombol tambah/hapus override

### `AdminAffiliateMembers.tsx` (route: `/admin/affiliates`)
- Tabel semua affiliate: nama, kode referral, total klik, konversi, komisi earned/paid
- Klik row -> detail affiliate
- Filter & search

### `AdminAffiliateConversions.tsx` (route: `/admin/affiliate-conversions`)
- Tabel semua konversi: affiliate, produk, pembeli, jumlah, status
- Tombol **"Tambah Konversi Manual"**: pilih affiliate (by kode/nama), pilih produk, isi jumlah, info pembeli
- Tombol approve / reject per konversi
- Bulk approve

### `AdminAffiliatePayouts.tsx` (route: `/admin/affiliate-payouts`)
- Tabel affiliate yang punya saldo cukup (>= min payout)
- Tombol **"Bayar Komisi"**: isi jumlah, metode, referensi -> otomatis update saldo
- Riwayat semua pembayaran

---

## 4. Tracking Referral di Homepage

### Modifikasi `Index.tsx` atau global layout:
- Saat halaman dimuat, cek query param `?ref=KODE`
- Jika ada, simpan ke `localStorage` dengan expiry (sesuai cookie_days dari settings)
- Saat user klik tombol beli produk, kirim `affiliate_click` ke database (jika ada referral code aktif)

### Hook `useAffiliateTracking.ts`:
- Baca referral code dari URL atau localStorage
- Function `trackClick(productId)` -> insert ke `affiliate_clicks`
- Expose referral code agar bisa dikirim bersama data konversi

---

## 5. Navigasi

### Admin Sidebar
Grup baru **"AFFILIATE"**:
- Pengaturan Affiliate (`/admin/affiliate-settings`)
- Daftar Affiliate (`/admin/affiliates`)
- Konversi (`/admin/affiliate-conversions`)
- Pembayaran (`/admin/affiliate-payouts`)

### Member Layout
- Tambah menu **"Affiliate"** di header member area (icon: `Link` atau `Share2`)

---

## 6. Hooks & Utilities

| File | Fungsi |
|------|--------|
| `src/hooks/useAffiliate.ts` | Query affiliate profile, stats, conversions, payouts untuk member |
| `src/hooks/useAffiliateAdmin.ts` | Query & mutation untuk admin (settings, conversions, payouts) |
| `src/hooks/useAffiliateTracking.ts` | Tracking referral code di homepage, simpan ke localStorage, track clicks |

---

## 7. Alur Lengkap

```text
1. Member login -> buka /member/affiliate
2. Lihat kode referral unik & generate link per produk
3. Share link ke calon pembeli

4. Calon pembeli buka link -> ?ref=KODE tersimpan di localStorage
5. Calon pembeli klik tombol beli produk -> klik tercatat di affiliate_clicks

6. Pembeli beli produk (di platform eksternal)
7. Admin input konversi manual di /admin/affiliate-conversions
   -> Pilih affiliate, produk, jumlah -> komisi otomatis dihitung
   -> Status: pending

8. Admin review & approve konversi -> status: approved
9. Saldo komisi affiliate bertambah

10. Saat saldo >= min payout, admin bisa bayar
    -> Input jumlah, metode, referensi di /admin/affiliate-payouts
    -> Status konversi: paid, saldo terpotong
```

---

## Ringkasan File

| File | Aksi |
|------|------|
| Migration SQL | 6 tabel baru + trigger auto-create affiliate profile |
| `src/hooks/useAffiliate.ts` | Buat - hook member affiliate |
| `src/hooks/useAffiliateAdmin.ts` | Buat - hook admin affiliate |
| `src/hooks/useAffiliateTracking.ts` | Buat - tracking referral |
| `src/pages/MemberAffiliate.tsx` | Buat - dashboard affiliate member |
| `src/pages/AdminAffiliateSettings.tsx` | Buat - settings affiliate |
| `src/pages/AdminAffiliateMembers.tsx` | Buat - list affiliate |
| `src/pages/AdminAffiliateConversions.tsx` | Buat - kelola konversi |
| `src/pages/AdminAffiliatePayouts.tsx` | Buat - kelola pembayaran |
| `src/components/admin/AdminSidebar.tsx` | Update - tambah grup Affiliate |
| `src/components/member/MemberLayout.tsx` | Update - tambah menu Affiliate |
| `src/pages/Index.tsx` | Update - tracking referral code |
| `src/App.tsx` | Update - tambah routes baru |

