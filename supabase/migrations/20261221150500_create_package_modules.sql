-- ============================================================================
-- MIGRATION: Library Modul untuk Paket Produk
-- Jalankan skrip ini di SQL Editor Supabase Anda (atau lewat supabase db push).
-- Idempoten: aman dijalankan ulang.
-- Library modul adalah katalog prompt siap salin di luar progres langkah
-- utama paket. Daftar modul dan isi prompt-nya hanya bisa dibaca admin dan
-- member pemilik paket aktif; publik/etalase terkunci tidak bisa membacanya.
-- Frontend sudah aman sebelum skrip ini dijalankan: query yang gagal
-- membuat bagian Library Modul disembunyikan, halaman paket tetap tampil.
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.package_modules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  package_id uuid NOT NULL REFERENCES public.packages(id) ON DELETE CASCADE,
  title text NOT NULL,
  category text,
  description text,
  thumbnail_url text,
  prompt_content text NOT NULL DEFAULT '',
  preview_url text,
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Bila tabel sudah ada dari percobaan sebelumnya, lengkapi kolom yang kurang.
ALTER TABLE public.package_modules ADD COLUMN IF NOT EXISTS category text;
ALTER TABLE public.package_modules ADD COLUMN IF NOT EXISTS description text;
ALTER TABLE public.package_modules ADD COLUMN IF NOT EXISTS thumbnail_url text;
ALTER TABLE public.package_modules ADD COLUMN IF NOT EXISTS prompt_content text NOT NULL DEFAULT '';
ALTER TABLE public.package_modules ADD COLUMN IF NOT EXISTS preview_url text;
ALTER TABLE public.package_modules ADD COLUMN IF NOT EXISTS sort_order integer NOT NULL DEFAULT 0;
ALTER TABLE public.package_modules ADD COLUMN IF NOT EXISTS is_active boolean NOT NULL DEFAULT true;
ALTER TABLE public.package_modules ADD COLUMN IF NOT EXISTS created_at timestamptz NOT NULL DEFAULT now();
ALTER TABLE public.package_modules ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

CREATE INDEX IF NOT EXISTS idx_package_modules_package
  ON public.package_modules(package_id, sort_order, created_at);

DROP TRIGGER IF EXISTS trg_package_modules_updated_at ON public.package_modules;
CREATE TRIGGER trg_package_modules_updated_at
  BEFORE UPDATE ON public.package_modules
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

ALTER TABLE public.package_modules ENABLE ROW LEVEL SECURITY;

-- Admin: akses penuh (CRUD dari tab Library Modul di menu Paket Produk).
DROP POLICY IF EXISTS "Admins can do everything on package_modules" ON public.package_modules;
CREATE POLICY "Admins can do everything on package_modules"
  ON public.package_modules FOR ALL TO authenticated
  USING (public.is_admin(auth.uid()))
  WITH CHECK (public.is_admin(auth.uid()));

-- Member pemilik paket: hanya modul AKTIF dari paket aktif yang
-- entitlement-nya masih berlaku. Bukan pemilik / publik: tidak ada policy
-- SELECT untuk mereka, jadi daftar modul dan isi prompt tidak terbaca.
DROP POLICY IF EXISTS "Owners can view active package modules" ON public.package_modules;
CREATE POLICY "Owners can view active package modules"
  ON public.package_modules FOR SELECT TO authenticated
  USING (
    is_active = true
    AND EXISTS (
      SELECT 1
      FROM public.package_members pm
      JOIN public.packages p ON p.id = pm.package_id
      WHERE pm.package_id = package_modules.package_id
        AND pm.user_id = auth.uid()
        AND p.is_active = true
        AND (pm.expires_at IS NULL OR pm.expires_at > now())
    )
  );

GRANT SELECT, INSERT, UPDATE, DELETE ON public.package_modules TO authenticated;
GRANT ALL ON public.package_modules TO service_role;
-- Sengaja TIDAK ada GRANT untuk anon: prompt library bukan etalase publik.
REVOKE ALL ON public.package_modules FROM anon;

-- ----------------------------------------------------------------------------
-- Seed modul pertama: Data 01 — Tabel Cari, Filter, Urut & Pagination
-- (kartu-katalog.md + prompt-modul-data-01-tabel.md, versi v1.0.0).
-- Hanya dimasukkan bila paket slug gaspro-web-app-builder ada dan modul
-- berjudul sama belum ada di paket itu, jadi aman dijalankan ulang dan
-- tidak menimpa editan admin. Thumbnail/preview dikosongkan: unggah lewat
-- tab Library Modul di admin bila gambarnya sudah siap.
-- ----------------------------------------------------------------------------
INSERT INTO public.package_modules (
  package_id, title, category, description, thumbnail_url,
  prompt_content, preview_url, sort_order, is_active
)
SELECT
  p.id,
  'Tabel Cari, Filter, Urut & Pagination',
  'Data',
  $desc$Tabel data lengkap untuk data panjang: cari multi-kata di semua kolom, filter status dan kategori bersamaan, klik judul kolom untuk mengurutkan, pilihan 5–25 data per halaman, nomor halaman, dan tombol Reset Filter. Nempel ke Boilerplate GASPro tanpa mengubah backend.

Prasyarat: Boilerplate GASPro varian A atau B.

Cara pakai:
1. Unduh Boilerplate GASPro dari Bonus Template, ekstrak, buka folder varian A atau B di Antigravity IDE.
2. Salin prompt modul ini, tempel ke AI agent, kirim. Lampirkan screenshot halaman Data Bapak/Ibu bila tampilannya sudah diubah, agar agent memahami konteks.
3. Baca ringkasan perubahan agent sebelum Accept. Pastikan tidak ada perubahan pada login PIN, sidebar, dan _worker.js.
4. Uji di Mode Contoh: cari dua kata sekaligus, klik judul kolom Jumlah dua kali, ganti jumlah per halaman, klik nomor halaman, lalu Reset Filter.
5. Push Update ke GitHub, Cloudflare menerbitkan otomatis. Backend tidak berubah, jadi tidak perlu deploy ulang Apps Script.$desc$,
  NULL,
  $prompt$Pasang Modul Library GASPro "Data 01 — Tabel Cari, Filter, Urut &
Pagination" ke aplikasi boilerplate ini. Baca dulu index.html dan
Code.gs yang ada, lalu ubah seperlunya saja.

ATURAN FONDASI (tidak boleh dilanggar):
- Jangan menulis ulang fondasi. Login PIN, sidebar, dashboard,
  modal tambah/ubah, toast, dan Mode Contoh tetap seperti sekarang.
- PIN tidak disimpan di browser, kolom PIN selalu kosong.
- _worker.js dan env APPS_SCRIPT_URL tidak diubah. Semua panggilan
  tetap lewat panggilApi() yang sudah ada.
- Code.gs tidak perlu diubah untuk modul ini; pencarian, filter,
  urut, dan pagination dikerjakan di frontend dari cacheData.
  Kolom sheet tidak ditambah, tidak digeser.
- Tandai semua tambahan dengan komentar "MODUL Data 01".
- Tanpa alert()/confirm()/prompt() native, tanpa emoji sebagai ikon.
- Tampilan mengikuti gaya yang ada, mobile 390px tanpa overflow
  horizontal, target sentuh minimal 44px.

YANG DIBANGUN di halaman Data:
1. Pencarian multi-kata: semua kata yang diketik harus cocok, boleh
   di kolom mana pun (nama, kategori, status, keterangan, jumlah).
   Contoh: mengetik "inventaris aktif" hanya menampilkan baris
   kategori Inventaris berstatus Aktif.
2. Filter status dan filter kategori tetap, bisa dipakai bersamaan
   dengan pencarian.
3. Urut kolom: klik judul kolom Nama, Kategori, Status, Jumlah
   untuk mengurutkan naik, klik lagi untuk turun. Kolom aktif
   ditandai panah ▲/▼. Jumlah diurutkan sebagai angka.
4. Pilihan jumlah per halaman: 5, 8, 15, 25.
5. Pagination lengkap: tombol Sebelumnya/Berikutnya, nomor halaman
   (jendela maksimal 5 nomor), dan info "Menampilkan X-Y dari Z
   data · halaman A dari B".
6. Tombol Reset Filter: mengosongkan pencarian, kedua filter, dan
   urutan, kembali ke halaman 1. Nonaktif bila tidak ada filter.
7. Keadaan kosong yang jelas: bedakan "belum ada data sama sekali"
   dan "tidak ada yang cocok, klik Reset Filter".
8. Setiap pencarian/filter/urut/per-halaman berubah, kembali ke
   halaman 1. Halaman tidak boleh melewati halaman terakhir.

SELESAI bila: di Mode Contoh, cari "inventaris aktif" menghasilkan
1 baris, urut Jumlah turun menaruh angka terbesar di atas, ganti
5 per halaman menampilkan 5 baris, nomor halaman bisa diklik,
Reset Filter mengembalikan semua data, dan tampilan HP tidak
meluber. Laporkan ringkasan perubahan dan cara mengujinya.$prompt$,
  NULL,
  0,
  true
FROM public.packages p
WHERE p.slug = 'gaspro-web-app-builder'
  AND NOT EXISTS (
    SELECT 1 FROM public.package_modules m
    WHERE m.package_id = p.id
      AND m.title = 'Tabel Cari, Filter, Urut & Pagination'
  );

-- Cek akhir: tabel_ada, rls_aktif, jumlah_policy, anon_boleh_baca harus
-- true/true/2/false; modul_data_01 = 1 bila paket gaspro-web-app-builder ada.
SELECT
  to_regclass('public.package_modules') IS NOT NULL AS tabel_ada,
  (SELECT relrowsecurity FROM pg_class WHERE oid = 'public.package_modules'::regclass) AS rls_aktif,
  (SELECT count(*) FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'package_modules') AS jumlah_policy,
  has_table_privilege('anon', 'public.package_modules', 'SELECT') AS anon_boleh_baca,
  (SELECT count(*) FROM public.package_modules m
    JOIN public.packages p ON p.id = m.package_id
    WHERE p.slug = 'gaspro-web-app-builder'
      AND m.title = 'Tabel Cari, Filter, Urut & Pagination') AS modul_data_01;
