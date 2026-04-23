
# Reorganisasi Member Area + Kalender Visual Sesi Privat + CTA WhatsApp

## Arah Utama
Saya setuju dengan arah yang Anda inginkan:

1. **`/member/dashboard` jangan lagi berisi Materi Promosi**
2. **Materi Promosi dipindah jadi menu sendiri**
3. **Dashboard member jadi halaman landing utama setelah login**
4. **Sesi Privat untuk member ditingkatkan jadi kalender visual**
5. **Tambahkan tombol “Pesan / Hubungi Admin” ke WhatsApp**
6. **Berikan panduan yang jelas untuk Anda mengisi slot guru**

---

## 1. Ubah Struktur Menu Member

### Struktur baru yang direkomendasikan
Sidebar member di desktop/mobile akan menjadi lebih relevan seperti ini:

- **Dashboard** → halaman pertama setelah login
- **Materi Promosi** → isi lama dari Member Area sekarang
- **Sesi Privat**
- **Affiliate**
- **Bonus**

### Perubahan route
- `/member/dashboard` → jadi **Dashboard**
- buat route baru misalnya `/member/promo-materials` → isi **Materi Promosi**
- semua link sidebar dan redirect login diarahkan ke `/member/dashboard`

### Dampak file
- `src/components/member/MemberLayout.tsx`
- `src/App.tsx`
- `src/pages/MemberDashboard.tsx`
- buat page baru, misalnya `src/pages/MemberPromoMaterials.tsx` atau ekstrak isi lama dari dashboard ke halaman baru

---

## 2. Konsep Dashboard Baru untuk Member

## Tujuan
Dashboard harus jadi halaman ringkas yang menjawab:
- saya member level apa?
- ada sesi privat terdekat atau tidak?
- ada materi promosi terbaru?
- ada bonus/affiliate penting?
- langkah berikutnya apa?

## Isi dashboard yang saya rekomendasikan

### A. Header ringkas
- sapaan user
- badge tier membership
- deskripsi singkat: “Pusat akses member Anda”

### B. Kartu ringkasan cepat
4 kartu kecil:
- **Materi Promosi**: total produk/materi yang tersedia
- **Sesi Privat**: jumlah sesi tersisa / sesi berikutnya
- **Bonus**: jumlah bonus yang bisa diakses
- **Affiliate**: ringkasan klik/komisi atau shortcut ke halaman affiliate

### C. Sesi Privat Terdekat
Jika member punya sesi mendatang:
- tanggal
- jam
- nama program
- tombol **Join Google Meet**
- tombol **Lihat Materi**
- tombol **Lihat Semua Sesi Privat**

Kalau belum ada sesi:
- empty state dengan CTA:
  - **Lihat Kalender Slot**
  - **Hubungi Admin via WhatsApp**

### D. Shortcut utama
Beberapa kartu aksi cepat:
- Buka Materi Promosi
- Booking Sesi Privat
- Lihat Bonus
- Buka Affiliate

### E. Materi Promosi terbaru
Tampilkan 3–6 materi terbaru sebagai preview, bukan seluruh katalog.
Ada tombol:
- **Lihat Semua Materi Promosi**

### F. Info bantuan / kontak admin
Card kecil berisi:
- “Butuh bantuan pilih slot atau tanya materi privat?”
- tombol **Hubungi Admin**

## Kenapa pendekatan ini bagus
- halaman pertama jadi lebih “dashboard”, bukan katalog
- promo materials tetap ada, tapi di tempat yang tepat
- Sesi Privat jadi lebih kelihatan prioritasnya
- user baru tidak bingung saat pertama login

---

## 3. Pisahkan Materi Promosi ke Menu Sendiri

## Pendekatan
Isi `MemberDashboard.tsx` saat ini hampir seluruhnya adalah katalog promo materials. Konten itu akan dipindah ke page baru.

### Opsi implementasi terbaik
- ekstrak logika katalog ke komponen reusable, misalnya:
  - `src/components/member/PromoMaterialsView.tsx`
- lalu:
  - `MemberPromoMaterials.tsx` memanggil komponen itu
  - `MemberDashboard.tsx` cukup menampilkan ringkasan dan preview

Ini mencegah duplikasi kode.

### Label menu
Saya sarankan label sidebar:
- **Dashboard**
- **Materi Promosi**
- **Sesi Privat**
- **Affiliate**
- **Bonus**

---

## 4. Upgrade Sesi Privat Member Menjadi Kalender Visual Guru

## Masalah saat ini
Halaman member sekarang hanya menampilkan:
- sesi saya
- tanggal yang punya slot available

Tetapi Anda ingin member bisa melihat secara visual:
- jadwal guru yang **kosong**
- jadwal guru yang **sudah terisi**
- jamnya
- materi/programnya
- lalu bisa langsung kontak admin

## Solusi yang akan dibangun

### A. Kalender utama untuk member
Di halaman `MemberPrivateClass.tsx`, bagian booking akan diubah menjadi kalender visual yang menunjukkan status slot guru:

- **Hijau** = masih kosong / available
- **Biru** = sudah terisi / booked
- **Abu** = selesai / completed
- **Merah** = dibatalkan / cancelled

### B. Panel detail per tanggal
Ketika member klik tanggal:
akan muncul daftar semua slot hari itu, misalnya:

- 19.00–20.00 — Membuat Aplikasi tanpa Ngoding — **Kosong**
- 20.00–21.00 — Membuat Aplikasi tanpa Ngoding — **Sudah Terisi**
- 21.00–22.00 — Canva / kelas lain — **Kosong**

### C. Visual yang aman
Member **tidak perlu melihat nama siswa lain** yang sudah booking.
Jadi untuk slot yang terisi, member hanya melihat:
- jam
- nama program/materi
- status “Sudah terisi”

Bukan identitas murid lain.

### D. CTA untuk slot kosong
Untuk slot kosong:
- tombol **Book Sesi** jika memang member eligible dan punya kuota
- tombol **Pesan / Hubungi Admin** untuk tanya dulu

### E. CTA global WhatsApp
Tambahkan tombol tetap/menonjol:
- **Pesan / Hubungi Admin**
- link ke WA `088228511309`

Format link:
- `https://wa.me/6288228511309?...`

Dengan pesan prefilled seperti:
“Assalamu’alaikum Pak Husnul, saya ingin tanya slot kosong dan materi sesi privat.”

---

## 5. Panduan Mengisi Slot untuk Anda (akan ditampilkan di UI admin)

Karena Anda minta panduan, saya sarankan bukan hanya dijelaskan di chat, tapi juga dibuat **helper card** di area admin Sesi Privat.

## Panduan alur isi slot
Di tab admin “Jadwal”, tambahkan panel bantuan singkat:

### Cara mengisi jadwal:
1. **Buat / pilih program dulu**  
   Contoh: “Membuat Aplikasi tanpa Ngoding”

2. **Klik tanggal di kalender admin**

3. **Klik “Tambah Slot di tanggal ini”**

4. Isi:
   - jam mulai
   - jam selesai
   - program / materi
   - status:
     - `available` jika masih kosong
     - assign siswa jika slot sudah pasti milik siswa tertentu

5. Jika langsung dijadwalkan ke siswa:
   - pilih **Assign Siswa**
   - status otomatis jadi **booked**

6. Jika sesi sudah siap:
   - isi **Link Google Meet**
   - isi **Link Materi**

7. Simpan

## Contoh konkret
“Pak Herman sesi hari ini jam 20.00 WIB”
- pilih tanggal hari ini
- tambah slot 20.00–21.00
- pilih program
- pilih siswa Pak Herman pada field assign
- isi link Meet jika ada
- simpan

## Bonus UX yang bisa ditambahkan
Di panel tanggal admin, tampilkan ringkasan:
- Kosong: 2 slot
- Terisi: 3 slot
- Selesai: 1 slot

---

## 6. Kebutuhan Backend / Data Access untuk Kalender Member

## Kenapa perlu perhatian
Saat ini member hanya mengambil:
- slot available
- slot miliknya sendiri

Untuk menampilkan kalender visual penuh guru, member perlu bisa membaca **status slot umum** tanpa melihat data sensitif murid lain.

## Implementasi aman yang direkomendasikan
Tambahkan akses read yang aman untuk member, salah satu dari dua cara:

### Opsi terbaik
Buat view/backend query khusus untuk member, yang hanya expose:
- id
- program_id
- program title
- start_time
- end_time
- status

Tanpa:
- `student_id`
- `meet_link` slot orang lain
- `notes`
- data pribadi lainnya

### Hasilnya
Member bisa melihat:
- slot mana kosong
- slot mana terisi
- slot mana selesai/batal

Tapi tetap aman.

---

## 7. Perubahan UI di Halaman Sesi Privat Member

## Struktur baru yang saya rekomendasikan
Urutan halaman:

### 1. Header
- judul “Sesi Privat 1-on-1”
- ringkasan jumlah program aktif & sisa sesi
- tombol **Hubungi Admin**

### 2. Sesi Saya Mendatang
Tetap dipertahankan, karena paling penting.

### 3. Kalender Slot Guru
Bagian baru utama:
- kalender bulanan
- legenda warna status
- penjelasan arti warna
- panel slot per tanggal

### 4. Aksi per slot
- slot kosong → **Book Sesi** / **Hubungi Admin**
- slot terisi → badge “Sudah terisi”
- slot selesai → badge “Selesai”

### 5. Riwayat
Tetap collapsible di bawah

---

## 8. Perubahan Route dan Redirect Login

## Behavior yang diinginkan
Saat member berhasil login:
- diarahkan ke **Dashboard**, bukan ke materi promosi langsung

## Perubahan
- seluruh default redirect menuju `/member/dashboard`
- sidebar item “Member Area” diganti menjadi “Dashboard”
- materi promosi dipindah ke route baru

---

## 9. File yang akan diubah

### Routing & layout
- `src/App.tsx`
- `src/components/member/MemberLayout.tsx`

### Member pages
- `src/pages/MemberDashboard.tsx` → redesign total jadi dashboard
- `src/pages/MemberPrivateClass.tsx` → kalender visual + tombol WA
- page baru untuk materi promosi, misalnya:
  - `src/pages/MemberPromoMaterials.tsx`

### Reusable components
- komponen katalog promo materials reusable, jika diekstrak
- komponen kartu summary dashboard
- komponen helper/CTA WhatsApp
- kemungkinan komponen kalender slot member terpisah

### Hooks
- `src/hooks/usePrivateClassSlots.ts`
  - tambah query khusus untuk kalender publik member
- kemungkinan query agregat ringan untuk dashboard (next session, counts)

### Backend
- migration / policy / view bila diperlukan agar member bisa melihat status slot guru secara aman tanpa membuka data murid lain

---

## 10. Hasil akhir yang akan Anda dapatkan

### Untuk member
- login masuk ke dashboard yang lebih masuk akal
- materi promosi ada menu sendiri
- sesi privat lebih jelas, lebih visual, lebih mudah dipahami
- bisa lihat slot guru yang kosong vs terisi
- bisa langsung hubungi admin via WhatsApp

### Untuk Anda sebagai guru/admin
- alur pengisian slot tetap sederhana
- ada panduan langsung di UI
- member lebih paham jadwal yang tersedia
- pertanyaan member bisa diarahkan lewat tombol WA

## Urutan implementasi
1. pisahkan **Dashboard** dan **Materi Promosi**
2. update sidebar + route + redirect login
3. redesign dashboard member
4. upgrade halaman Sesi Privat member ke kalender visual
5. tambahkan tombol WhatsApp dan helper text
6. jika diperlukan, tambahkan akses backend aman untuk kalender status slot

## Catatan desain
Saya akan menjaga pola visual yang sudah ada:
- dark theme
- sidebar desktop tetap dipakai
- card-based layout
- kalender memakai komponen `Calendar` yang sudah ada
- empty state dibuat lebih komunikatif supaya tidak membingungkan
