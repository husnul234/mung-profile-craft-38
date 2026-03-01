

# 3 Perubahan: Disable Link Referral, Info WA Affiliate, Social Proof Manageable

## 1. Disable Bagian Link Referral di Member Affiliate Dashboard

Bagian "Link Referral" (yang ditandai kotak merah di screenshot) akan disembunyikan/disable sementara karena payment gateway Midtrans belum aktif. Member tidak perlu generate link referral untuk saat ini.

**Perubahan:**
- `src/pages/MemberAffiliate.tsx`: Sembunyikan card "Link Referral" (baris 157-178). Ganti dengan info bahwa fitur link referral sedang dalam proses integrasi payment gateway.

---

## 2. Tambah Info Grup WA Khusus Affiliate

Tambahkan card informasi di halaman Member Affiliate Dashboard yang mengajak member bergabung ke grup WhatsApp khusus affiliate.

**Perubahan:**
- `src/pages/MemberAffiliate.tsx`: Tambah card baru setelah stats, berisi:
  - Judul: "Grup WhatsApp Affiliate"
  - Deskripsi: Ajakan bergabung ke grup untuk koordinasi kontes dan info affiliate
  - Tombol: "Gabung Grup WA" yang mengarah ke `https://chat.whatsapp.com/ElSLVtSnyQy9CrXc1qjA2o`

---

## 3. Social Proof Notification yang Bisa Diatur Admin

Saat ini, `SocialProofNotification` menggunakan data hardcoded (nama random Indonesia + teks tetap "membeli Ecourse Vibe Coding for Teacher"). Komponen ini bahkan belum dipakai di halaman mana pun.

Akan diubah menjadi sistem yang dikelola admin melalui database.

### Database
Buat tabel `social_proof_settings` untuk menyimpan konfigurasi:

| Kolom | Tipe | Keterangan |
|-------|------|------------|
| id | uuid | Primary key |
| is_active | boolean | Aktif/nonaktif notifikasi |
| message_template | text | Template pesan, misal: "{name} baru saja membeli {product}" |
| description | text | Teks deskripsi di bawah judul notifikasi |
| names | text[] | Daftar nama yang akan digunakan secara random |
| products | text[] | Daftar nama produk yang akan digunakan secara random |
| min_interval_seconds | integer | Interval minimum antar notifikasi (detik) |
| max_interval_seconds | integer | Interval maksimum antar notifikasi (detik) |
| initial_delay_seconds | integer | Delay sebelum notifikasi pertama muncul |
| duration_ms | integer | Durasi tampil notifikasi (milidetik) |
| show_on_landing | boolean | Tampilkan di landing page |
| show_on_member | boolean | Tampilkan di member area |

### Admin Panel
Tambah menu **"Social Proof"** di sidebar admin (grup KONTEN) dan halaman `AdminSocialProof.tsx` untuk mengelola:
- Toggle aktif/nonaktif
- Edit template pesan
- Edit daftar nama (textarea, satu nama per baris)
- Edit daftar produk (textarea, satu produk per baris)
- Atur interval minimum/maksimum (dalam detik)
- Atur delay awal dan durasi tampil
- Toggle tampil di landing page / member area

### Komponen
Update `SocialProofNotification.tsx`:
- Fetch konfigurasi dari tabel `social_proof_settings`
- Gunakan template pesan, nama, dan produk dari database
- Gunakan interval dan durasi dari database

### Integrasi
- Pasang di `src/pages/Index.tsx` (landing page)
- Pasang di `src/components/member/MemberLayout.tsx` (member area)
- Komponen membaca setting `show_on_landing` / `show_on_member` untuk menentukan apakah aktif

## Detail Teknis

| File | Aksi |
|------|------|
| Migration SQL | Buat tabel `social_proof_settings` + seed data default |
| `src/pages/MemberAffiliate.tsx` | Sembunyikan card Link Referral, tambah card Grup WA |
| `src/components/SocialProofNotification.tsx` | Refactor: fetch dari database, gunakan template dinamis |
| `src/hooks/useSocialProof.ts` | Hook baru untuk fetch social proof settings |
| `src/pages/AdminSocialProof.tsx` | Halaman admin baru untuk manage social proof |
| `src/components/admin/AdminSidebar.tsx` | Tambah menu "Social Proof" |
| `src/App.tsx` | Tambah route `/admin/social-proof` |
| `src/pages/Index.tsx` | Pasang `SocialProofNotification` dengan context "landing" |
| `src/components/member/MemberLayout.tsx` | Pasang `SocialProofNotification` dengan context "member" |

