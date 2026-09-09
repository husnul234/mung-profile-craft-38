# Tampilan Desktop Full-Page dengan Sidebar

Di layar lebar (≥ 1024px) semua halaman publik memakai kerangka baru: sidebar tetap di kiri + area konten lega. Di HP dan tablet kecil tampilan tetap 100% seperti sekarang (kartu sempit di tengah, tanpa sidebar).

## Rekomendasi yang saya ambil

- **Sidebar = profil + navigasi.** Foto, nama, tagline pendek, badge "Available for projects", ikon sosial, lalu daftar menu, dan di paling bawah tombol Member Area + ganti tema. Ini membuat identitas selalu terlihat di semua halaman, bukan cuma di halaman depan.
- **Area utama = grid beberapa kolom.** Halaman depan memakai dua/tiga kolom supaya ruang layar terpakai; urutan prioritas tetap sama (Portfolio & CTA di atas, lalu Layanan, Produk, Resource, Tutorial, Kontak).

## Wireframe desktop (≥ 1024px)

```text
+---------------------+-----------------------------------------------------------+
|  [foto]             |  Portfolio (kartu lebar, penuh)                           |
|  Husnul Khuluq      +---------------------------+-------------------------------+
|  No-Code & AI ...   |  Vibe Coding for Teacher  |  Grup Komunitas               |
|  * Available        +---------------------------+-------------------------------+
|  o o o o o o        |  Featured Services                          View all      |
|---------------------|  +-----------------------+ +-----------------------+      |
|  Beranda            |  | Workshop              | | Sesi Privat           |      |
|  Portfolio          |  +-----------------------+ +-----------------------+      |
|  Produk             |  Produk Digital                                            |
|  Bank Prompt        |  +--------+ +--------+ +--------+                          |
|  Claude Skills      |  | prod 1 | | prod 2 | | prod 3 |                          |
|  Tutorial           |  +--------+ +--------+ +--------+                          |
|  CustomGPT / Gems   |  Resource Gratis            |  Tutorial Terbaru            |
|  Free Apps          |  +--------+ +--------+      |  +------------------------+  |
|  Others             |  | res 1  | | res 2  |      |  | video 1                |  |
|---------------------|  +--------+ +--------+      |  +------------------------+  |
|  [ Member Area ]    |  Bank Prompt | Claude Skills|  Kontak                      |
|  [ tema ]           |                                                           |
+---------------------+-----------------------------------------------------------+
```

Halaman publik lain (Bank Prompt, Tutorial, Portfolio, Free Apps, CustomGPT, Others):

```text
+---------------------+-----------------------------------------------------------+
|  sidebar sama       |  Judul halaman + filter/pencarian                          |
|  (menu aktif        |  +--------+ +--------+ +--------+ +--------+               |
|   ditandai)         |  | kartu  | | kartu  | | kartu  | | kartu  |               |
|                     |  +--------+ +--------+ +--------+ +--------+               |
+---------------------+-----------------------------------------------------------+
```

## Wireframe HP (< 1024px) — tidak berubah

```text
+-------------------+
|  [foto] nama      |
|  tagline, sosial  |
|  Portfolio        |
|  Vibe Coding      |
|  Grup Komunitas   |
|  Featured Service |
|  ... satu kolom   |
+-------------------+
```
Sidebar disembunyikan total; navigasi lewat isi halaman seperti sekarang (tidak ada hamburger baru supaya tampilan awal benar-benar utuh).

## Yang dikerjakan

1. Kerangka baru `PublicLayout` berisi sidebar profil+menu (hanya muncul di `lg:`), area konten dengan lebar maksimum lega, dan Footer.
2. Sidebar publik baru: profil ringkas, daftar menu halaman publik dengan penanda halaman aktif, tombol Member Area, pemilih tema. Klik 3x pada foto tetap jadi jalan masuk admin.
3. Halaman depan: susunan sekarang dipertahankan untuk HP; di desktop kartu-kartu ditata dua/tiga kolom. Blok profil di tengah hanya tampil di HP (di desktop sudah ada di sidebar).
4. Enam halaman publik lain dibungkus kerangka yang sama dan jumlah kolom kartunya dinaikkan di layar lebar.
5. Halaman member dan admin tidak disentuh — keduanya sudah punya sidebar sendiri.

## Catatan teknis

- Layout baru: `src/components/public/PublicLayout.tsx` + `PublicSidebar.tsx`; dipakai membungkus konten di `Index.tsx`, `Portfolio.tsx`, `BankPrompt.tsx`, `ClaudeSkills.tsx`, `Tutorials.tsx`, `CustomGpts.tsx`, `FreeApps.tsx`, `OtherResources.tsx`, `AllProducts.tsx`.
- Responsif murni CSS (`hidden lg:flex`, `grid-cols-1 lg:grid-cols-2 xl:grid-cols-3`) tanpa cek JavaScript, jadi tidak ada perubahan perilaku di HP dan tidak ada layout shift.
- Ikut aturan proyek: tanpa `transition-all`, `backdrop-blur` hanya di `md:`, warna memakai token semantik tema yang ada (emerald sebagai aksen).
- Tidak ada perubahan database, query, hook, atau logika akses tier. Murni presentasi.
- Halaman detail (`/bank-prompt/:id`, `/claude-skill/:id`) tetap seperti sekarang agar fokus baca tidak terganggu.
