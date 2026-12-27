import type { PackageModule } from '@/hooks/usePackages';

/**
 * GASPro Fase 1 — logika murni Prompt Composer + Brainstorm Wizard.
 * Tanpa OAuth, tanpa LLM: pemetaan aturan dari jawaban wizard ke resep
 * modul, deteksi konflik antar modul, dan penyusunan satu prompt proyek
 * utuh dari katalog Library Modul yang sudah dimuat halaman paket.
 * Modul dicocokkan berdasarkan kategori + kata kunci judul (bukan ID),
 * supaya seed ulang katalog tidak mematahkan resep.
 */

export type BoilerplateVariant = 'admin' | 'publik-admin';

/** Gaya visual resmi Fase 2: dipilih di Preview Mock/Composer, masuk prompt. */
export type VisualStyle = 'sekolah-rapi' | 'umkm-cerah' | 'neobrutalism' | 'gelap-premium';

export interface VisualStyleInfo {
  id: VisualStyle;
  label: string;
  hint: string;
  /** Arahan gaya singkat yang masuk ke prompt gelombang 1. */
  promptRule: string;
}

export const VISUAL_STYLES: VisualStyleInfo[] = [
  {
    id: 'sekolah-rapi', label: 'Sekolah Rapi',
    hint: 'bersih, terang, formal untuk sekolah/instansi',
    promptRule: 'tampilan terang bersih, kartu putih radius sedang (12px), bayangan sangat halus, judul semibold, aksen warna identitas dipakai hemat untuk tombol utama dan menu aktif',
  },
  {
    id: 'umkm-cerah', label: 'UMKM Cerah',
    hint: 'hangat, membulat, ramah untuk toko/usaha',
    promptRule: 'tampilan terang hangat, kartu membulat besar (20px), bayangan lembut berwarna, tombol besar membulat penuh, aksen warna identitas berani di header dan tombol utama',
  },
  {
    id: 'neobrutalism', label: 'Neobrutalism',
    hint: 'tegas, border hitam, bayangan keras',
    promptRule: 'gaya neobrutalism: border hitam 2px, bayangan keras offset tanpa blur, radius kecil (6px), judul extrabold, warna identitas sebagai blok aksen kontras tinggi',
  },
  {
    id: 'gelap-premium', label: 'Gelap Premium',
    hint: 'gelap elegan, aksen menyala',
    promptRule: 'tampilan gelap premium (latar gelap netral, kartu sedikit lebih terang, teks terang kontras minimal 4.5:1), radius sedang (14px), aksen warna identitas menyala untuk tombol utama dan angka penting',
  },
];

export const visualStyleOf = (style?: string | null): VisualStyleInfo =>
  VISUAL_STYLES.find((s) => s.id === style) || VISUAL_STYLES[0];

export interface ComposerVars {
  appName: string;
  institution: string;
  mainSheet: string;
  color: string;
  initialPin: string;
  boilerplate: BoilerplateVariant;
  style: VisualStyle;
}

export const defaultComposerVars: ComposerVars = {
  appName: '',
  institution: '',
  mainSheet: '',
  color: '#0ea5e9',
  initialPin: '',
  boilerplate: 'publik-admin',
  style: 'sekolah-rapi',
};

const norm = (s: string) => s.toLowerCase().replace(/\s+/g, ' ').trim();

/** Kunci modul stabil berbasis kata kunci judul katalog. */
export type ModuleKey =
  | 'data01' | 'data02' | 'data03' | 'data04' | 'data05' | 'data06' | 'data07' | 'data08'
  | 'form01' | 'form02' | 'form03' | 'form04'
  | 'dash01' | 'dash02' | 'dash03' | 'dash04'
  | 'user01' | 'user02'
  | 'comm01' | 'comm02'
  | 'ops01' | 'ops02' | 'ops03'
  | 'vis01' | 'vis02' | 'vis03' | 'vis04' | 'vis05' | 'vis06' | 'vis07';

const MODULE_MATCHERS: Record<ModuleKey, { category: string; keywords: string[] }> = {
  data01: { category: 'data', keywords: ['tabel cari', 'cari, filter', 'filter, urut'] },
  data02: { category: 'data', keywords: ['import csv', 'impor'] },
  data03: { category: 'data', keywords: ['ekspor ke excel', 'ekspor'] },
  data04: { category: 'data', keywords: ['cetak pdf'] },
  data05: { category: 'data', keywords: ['hapus massal'] },
  data06: { category: 'data', keywords: ['smart table'] },
  data07: { category: 'data', keywords: ['pagination & filter server', 'filter server'] },
  data08: { category: 'data', keywords: ['relasi dua tabel'] },
  form01: { category: 'form', keywords: ['form publik'] },
  form02: { category: 'form', keywords: ['unggah foto'] },
  form03: { category: 'form', keywords: ['tanda tangan'] },
  form04: { category: 'form', keywords: ['mata uang', 'rupiah'] },
  dash01: { category: 'dashboard', keywords: ['kartu statistik'] },
  dash02: { category: 'dashboard', keywords: ['grafik batang'] },
  dash03: { category: 'dashboard', keywords: ['grafik donat'] },
  dash04: { category: 'dashboard', keywords: ['rekap per bulan'] },
  user01: { category: 'pengguna', keywords: ['login pin'] },
  user02: { category: 'pengguna', keywords: ['dua peran'] },
  comm01: { category: 'komunikasi', keywords: ['whatsapp'] },
  comm02: { category: 'komunikasi', keywords: ['email massal'] },
  ops01: { category: 'operasional', keywords: ['stok menipis'] },
  ops02: { category: 'operasional', keywords: ['status pesanan'] },
  ops03: { category: 'operasional', keywords: ['qr code', 'qr verifikasi'] },
  vis01: { category: 'visual', keywords: ['hero landing'] },
  vis02: { category: 'visual', keywords: ['kartu harga'] },
  vis03: { category: 'visual', keywords: ['typing text'] },
  vis04: { category: 'visual', keywords: ['confetti'] },
  vis05: { category: 'visual', keywords: ['particle'] },
  vis06: { category: 'visual', keywords: ['scroll reveal'] },
  vis07: { category: 'visual', keywords: ['hover card', 'tilt'] },
};

export const findModuleByKey = (modules: PackageModule[], key: ModuleKey) => {
  const matcher = MODULE_MATCHERS[key];
  return modules.find((mod) => {
    const title = norm(mod.title);
    const categoryOk = !mod.category || norm(mod.category).includes(matcher.category);
    return categoryOk && matcher.keywords.some((kw) => title.includes(kw));
  });
};

export const keyOfModule = (modules: PackageModule[], mod: PackageModule): ModuleKey | null => {
  for (const key of Object.keys(MODULE_MATCHERS) as ModuleKey[]) {
    if (findModuleByKey(modules, key)?.id === mod.id) return key;
  }
  return null;
};

const CATEGORY_ORDER = ['data', 'form', 'pengguna', 'dashboard', 'komunikasi', 'operasional', 'visual'];
export const sortModulesForPrompt = (mods: PackageModule[]) =>
  [...mods].sort((a, b) => {
    const ca = CATEGORY_ORDER.indexOf(norm(a.category || ''));
    const cb = CATEGORY_ORDER.indexOf(norm(b.category || ''));
    const ra = ca === -1 ? 99 : ca;
    const rb = cb === -1 ? 99 : cb;
    if (ra !== rb) return ra - rb;
    return (a.sort_order ?? 0) - (b.sort_order ?? 0);
  });

/** Peringatan konflik/prasyarat jujur; tidak melarang kombinasi. */
export const composerWarnings = (modules: PackageModule[], selected: PackageModule[]): string[] => {
  const keys = new Set(selected.map((m) => keyOfModule(modules, m)).filter(Boolean) as ModuleKey[]);
  const warnings: string[] = [];
  if (keys.has('data07')) {
    const bentrok = (['data02', 'data03', 'data04', 'data05', 'comm02'] as ModuleKey[])
      .filter((k) => keys.has(k))
      .map((k) => findModuleByKey(modules, k)?.title)
      .filter(Boolean);
    if (bentrok.length) {
      warnings.push(
        `Pagination & Filter Server bersama ${bentrok.join(', ')}: saat mode server menyala, impor/ekspor/cetak/hapus massal/email massal ditolak aplikasi (sesuai perilaku modulnya). Matikan mode server dulu bila fitur itu mau dipakai.`,
      );
    }
  }
  if (keys.has('data06') && keys.has('data01')) {
    warnings.push(
      'Smart Table Lanjutan memang lapisan di atas tabel dasar — itu normal. Pastikan hanya satu pola tabel utama yang dipakai di halaman Data agar tidak dobel.',
    );
  }
  const effects = (['vis03', 'vis04', 'vis05', 'vis06', 'vis07'] as ModuleKey[]).filter((k) => keys.has(k));
  if (effects.length > 2) {
    warnings.push(
      `${effects.length} efek visual sekaligus bisa terasa ramai dan berat di HP. Disarankan maksimal 2 efek; semua efek bisa dimatikan admin dan wajib menghormati reduced motion.`,
    );
  }
  if (keys.has('user02') && !keys.has('user01')) {
    warnings.push('Dua Peran Admin/Petugas butuh Login PIN sebagai fondasinya. Tambahkan modul Login PIN + Ganti PIN Terverifikasi.');
  }
  if (keys.has('comm02')) {
    warnings.push('Kirim Email Massal butuh scope send_mail di appsscript.json dan tunduk kuota email harian Google. Uji kirim ke alamat sendiri dulu.');
  }
  if (keys.has('form02')) {
    warnings.push('Unggah Foto ke Drive butuh scope auth/drive penuh di appsscript.json (drive.file terbukti gagal). Sesudah mengubah scope, otorisasi ulang saat deploy.');
  }
  if (keys.has('dash02') || keys.has('dash04')) {
    warnings.push('Grafik/Rekap membaca data dari server: sesudah Code.gs berubah, deploy ulang Apps Script dengan URL tetap agar frontend tidak menunjuk versi lama.');
  }
  if (selected.length > 8) {
    warnings.push(
      `${selected.length} modul dipilih: prompt-nya otomatis dipecah jadi beberapa gelombang di bawah (fondasi + modul inti dulu, visual terakhir) supaya tidak terpotong saat ditempel ke AI. Tempel satu gelombang, uji, baru lanjut gelombang berikutnya.`,
    );
  }
  return warnings;
};

/** Buang blok Aturan Baku P0 dari prompt modul; ditulis sekali di prompt gabungan. */
export const stripP0Block = (prompt: string) =>
  prompt.replace(/\nATURAN BAKU P0[\s\S]*?(?=\nSELESAI bila:)/, '\n').trim();

export const ATURAN_BAKU_P0 = `ATURAN BAKU P0 (wajib untuk seluruh proyek, ditulis sekali di sini;
blok yang sama di dalam prompt tiap modul tidak perlu diulang):

1. FORM: label selalu terlihat (bukan placeholder saja), pesan error
   di bawah field-nya dengan bahasa manusia, tombol simpan menonaktif
   + penanda memuat selama proses, data isian tidak hilang saat gagal,
   field wajib ditandai jelas, keyboard HP sesuai jenis isian
   (angka/telepon/email), dan form panjang dipecah bertahap.
2. MODAL: focus trap (Tab berputar di dalam modal), Escape menutup
   (kecuali proses berjalan), klik latar hanya menutup modal
   non-destruktif, scroll belakang dikunci, fokus kembali ke tombol
   pembuka, role="dialog" aria-modal="true" aria-labelledby ke judul,
   tombol tutup berlabel jelas, target sentuh minimal 44px.
3. CACHE & LOCALSTORAGE: hanya untuk preferensi tampilan (kolom
   tampil, kepadatan, tema, collapse). DILARANG menyimpan data
   aplikasi, sesi, PIN, atau token di browser. Data selalu dari
   server lewat panggilApi(); tampilkan "Data per HH:MM" + tombol
   Muat Ulang; sesudah tambah/ubah/hapus muat ulang dari server.
4. GAMBAR: format modern (WebP/AVIF) bila bisa, ukuran sesuai
   tampilnya, loading="lazy" di bawah lipatan, hero tidak menunda
   teks utama, alt text bermakna, dan rasio aspek dijaga agar layout
   tidak melompat.
5. KODE BERSIH: tanpa console.log/console.* debug di hasil akhir;
   jangan pernah me-log PIN, token, atau data pribadi. Error ke
   pengguna bahasa manusia, stack trace tidak ditampilkan.
6. DATA: uang bilangan bulat rupiah, telepon/email sebagai teks,
   tanggal ISO (YYYY-MM-DD), status/kategori dari daftar nilai sah,
   relasi simpan id + tampil nama hasil gabungan server, transaksi
   menyimpan snapshot nama/harga, nilai unik dicek server, data
   berriwayat diarsipkan bukan dihapus permanen, baca/tulis sheet
   batch (getValues/setValues sekali jalan).
7. AKSESIBILITAS MINIMUM: kontras teks minimal 4.5:1, fokus keyboard
   terlihat (focus-visible), semua tombol/ikon berlabel terbaca,
   target sentuh minimal 44px, perubahan hasil diumumkan aria-live,
   kolom terurut memakai aria-sort, hormati prefers-reduced-motion,
   status tidak hanya dibedakan warna (sertai teks/badge).`;

export const buildComposerPrompt = (
  vars: ComposerVars,
  selected: PackageModule[],
  preOrdered = false,
): string => {
  const ordered = preOrdered ? selected : sortModulesForPrompt(selected);
  const boilerplateName = vars.boilerplate === 'admin'
    ? 'Boilerplate GASPro varian Admin saja'
    : 'Boilerplate GASPro varian Publik + Admin';
  const lines: string[] = [
    `Bangun aplikasi "${vars.appName.trim() || '(nama aplikasi)'}" dari ${boilerplateName} di folder ini, lalu pasang modul-modul Library GASPro di bawah satu per satu. Kerjakan bertahap: selesaikan dan laporkan tiap tahap sebelum lanjut. Bila ada konflik dengan fondasi boilerplate, BERHENTI dan laporkan dulu, jangan menimpa fondasi.`,
    '',
    '=== 1. KONTEKS PROYEK ===',
    `- Nama aplikasi: ${vars.appName.trim() || '(isi nama aplikasi)'}`,
    `- Instansi/usaha: ${vars.institution.trim() || '(belum diisi — tanyakan bila perlu tampil di kop/judul)'}`,
    `- Sheet utama: ${vars.mainSheet.trim() || '(tentukan nama sheet utama yang masuk akal, laporkan pilihanmu)'}`,
    `- Warna identitas: ${vars.color} (pakai sebagai warna utama, turunannya untuk hover/latar lembut; kontras teks tetap minimal 4.5:1)`,
    `- Gaya visual: ${visualStyleOf(vars.style).label} — ${visualStyleOf(vars.style).promptRule}. Terapkan konsisten di semua halaman (admin dan publik); jangan campur gaya lain.`,
    vars.initialPin.trim()
      ? `- PIN awal admin: ${vars.initialPin.trim()} — hanya untuk masuk pertama; ingatkan saya menggantinya lewat menu Ganti PIN sesudah deploy, dan jangan tampilkan PIN ini di halaman mana pun.`
      : '- PIN awal: jangan hardcode PIN contoh. Buat langkah atur PIN pertama yang aman, lalu ingatkan saya mengaturnya sesudah deploy.',
    '- Bahasa tampilan: Bahasa Indonesia awam. Uang format rupiah, tanggal format Indonesia.',
    '',
    '=== 2. ARSITEKTUR BAKU (tidak boleh diganti) ===',
    '- Frontend statis di Cloudflare Pages; `_worker.js` menjadi proxy `/api` ke Apps Script.',
    '- Environment variable Cloudflare bernama persis `APPS_SCRIPT_URL` berisi URL /exec Apps Script. Jangan ganti namanya, jangan tulis URL /exec di frontend.',
    '- Backend Google Apps Script `Code.gs` API-only ber-PIN: semua aksi lewat satu pintu, PIN diverifikasi server, PIN tidak pernah disimpan di browser.',
    '- Data di Spreadsheet milik saya; berkas di Google Drive saya. Setup database idempoten (aman dijalankan ulang, tidak menimpa data).',
    '- Navigasi admin selalu sidebar. Halaman publik/siswa bersih tanpa kartu dashboard.',
    '- Scope unggah Drive bila dibutuhkan: `auth/drive` penuh (bukan drive.file).',
    '',
    '=== 3. FONDASI BOILERPLATE ===',
    `Pakai ${boilerplateName} yang sudah ada di folder ini sebagai fondasi (unduh ZIP-nya dari kartu Bonus Template di member area bila folder ini masih kosong). Jangan menulis ulang fondasi: sidebar, login PIN, Mode Contoh, toast, dan _worker.js dipertahankan. Sesuaikan nama aplikasi, instansi, warna identitas, dan sheet utama sesuai konteks di atas.`,
    '',
    `=== 4. MODUL (${ordered.length} modul, pasang urut dari Modul 1) ===`,
  ];
  if (!ordered.length) {
    lines.push('(Belum ada modul dipilih — bangun fondasi boilerplate saja dulu, laporkan hasilnya, lalu tanyakan modul berikutnya.)');
  }
  ordered.forEach((mod, i) => {
    lines.push('', `--- Modul ${i + 1}: ${mod.title}${mod.category ? ` (${mod.category})` : ''} ---`, '', stripP0Block(mod.prompt_content));
  });
  lines.push(
    '',
    '=== 5. ATURAN BAKU ===',
    ATURAN_BAKU_P0,
    '',
    '=== 6. LANGKAH UJI & LAPORAN TIAP TAHAP ===',
    '- Sesudah fondasi dan tiap modul: laporkan ringkasan perubahan, file yang diubah, dan apakah Code.gs/appsscript.json berubah (berarti perlu salin Code.gs, Run setupDatabase bila diminta modul, deploy ulang Apps Script URL tetap, otorisasi ulang bila scope berubah).',
    '- Beri langkah uji klik yang bisa saya lakukan, termasuk di HP lebar 390px, dan keadaan kosong/error-nya.',
    '- Fitur lama harus tetap jalan sesudah modul baru masuk; sebutkan yang kamu uji ulang.',
    '- Jangan mengarang fitur di luar prompt ini. Bila ada yang kurang jelas, tanyakan dulu sebelum mengubah fondasi.',
  );
  return lines.join('\n');
};

/* ---------------- Gelombang prompt ----------------
 * 12 modul dalam satu prompt bisa >100 ribu karakter dan rawan
 * terpotong saat ditempel ke AI member. Prompt dipecah otomatis
 * jadi gelombang berurutan prasyarat: fondasi + modul inti
 * (Pengguna/Data/Form inti) dulu, modul lanjutan, lalu
 * dashboard/komunikasi/operasional, visual paling akhir.
 * Tiap gelombang dibatasi anggaran karakter; modul sedikit atau
 * prompt pendek tetap satu gelombang seperti sebelumnya.
 */

/** Anggaran karakter prompt per gelombang (termasuk kepala/penutup). */
export const WAVE_CHAR_BUDGET = 30000;
/** Prompt gabungan di bawah ini tidak perlu dipecah. */
export const WAVE_SPLIT_THRESHOLD = 32000;

/** Urutan pasang antar modul: prasyarat selalu sebelum pemakainya. */
const MODULE_RANK: Record<ModuleKey, number> = {
  user01: 10, user02: 11, data01: 20, data08: 21, form01: 30, form04: 31,
  data06: 40, data02: 41, data03: 42, data04: 43, data05: 44, data07: 45,
  form02: 50, form03: 51,
  dash01: 60, dash02: 61, dash03: 62, dash04: 63,
  comm01: 70, comm02: 71, ops01: 80, ops02: 81, ops03: 82,
  vis01: 90, vis02: 91, vis03: 92, vis04: 93, vis05: 94, vis06: 95, vis07: 96,
};

const rankOfModule = (allModules: PackageModule[], mod: PackageModule): number => {
  const key = keyOfModule(allModules, mod);
  if (key) return MODULE_RANK[key];
  const cat = norm(mod.category || '');
  if (cat.includes('visual')) return 90;
  if (cat.includes('dashboard') || cat.includes('komunikasi') || cat.includes('operasional')) return 65;
  if (cat.includes('pengguna')) return 15;
  return 48; // data/form tak dikenal: gelombang lanjutan
};

export const sortModulesForWaves = (allModules: PackageModule[], mods: PackageModule[]) =>
  [...mods].sort((a, b) => {
    const rankDiff = rankOfModule(allModules, a) - rankOfModule(allModules, b);
    if (rankDiff) return rankDiff;
    return (a.sort_order ?? 0) - (b.sort_order ?? 0);
  });

const waveLabel = (ranks: number[], isFirst: boolean): string => {
  if (isFirst) return 'Fondasi + modul inti';
  const max = Math.max(...ranks);
  const min = Math.min(...ranks);
  if (min >= 90) return 'Visual (terakhir)';
  if (max >= 90 && min >= 60) return 'Dashboard/komunikasi/operasional + visual';
  if (max >= 90) return 'Modul lanjutan + visual';
  if (min >= 60) return 'Dashboard, komunikasi & operasional';
  if (max >= 60) return 'Modul lanjutan + dashboard/komunikasi';
  return 'Modul lanjutan';
};

export interface ComposerWave {
  index: number; // 1-based
  total: number;
  label: string;
  modules: PackageModule[];
  prompt: string;
}

const ATURAN_BAKU_RINGKAS = `PENGINGAT ATURAN BAKU (versi penuh ada di Gelombang 1, tetap berlaku):
- Form: label terlihat, error di bawah field bahasa manusia, tombol simpan nonaktif + penanda memuat, isian tidak hilang saat gagal.
- Modal: focus trap, Escape menutup, scroll belakang dikunci, fokus kembali ke tombol pembuka, target sentuh minimal 44px.
- Cache/localStorage hanya preferensi tampilan; DILARANG menyimpan data aplikasi, sesi, PIN, atau token di browser. Data selalu dari server.
- Gambar format modern, lazy di bawah lipatan, alt bermakna, rasio aspek dijaga.
- Tanpa console.log debug; jangan pernah me-log PIN, token, atau data pribadi.
- Data: uang bilangan bulat rupiah, telepon/email teks, tanggal ISO, relasi simpan id + tampil nama, snapshot nama/harga, unik dicek server, baca/tulis sheet batch.
- Aksesibilitas: kontras minimal 4.5:1, fokus keyboard terlihat, label terbaca, aria-live untuk hasil, hormati prefers-reduced-motion.`;

const buildLaterWavePrompt = (
  vars: ComposerVars,
  waveIndex: number,
  totalWaves: number,
  waveModules: PackageModule[],
  previousTitles: string[],
  laterTitles: string[],
): string => {
  const boilerplateName = vars.boilerplate === 'admin'
    ? 'Boilerplate GASPro varian Admin saja'
    : 'Boilerplate GASPro varian Publik + Admin';
  const isLast = waveIndex === totalWaves;
  const lines: string[] = [
    `GELOMBANG ${waveIndex} DARI ${totalWaves} — lanjutan proyek "${vars.appName.trim() || '(nama aplikasi)'}". Gelombang sebelumnya sudah terpasang dan saya uji. Kerjakan HANYA modul gelombang ini, satu per satu, laporkan tiap modul sebelum lanjut. Jangan menulis ulang fondasi atau modul gelombang sebelumnya; bila ada konflik, BERHENTI dan laporkan dulu.`,
    '',
    '=== KONTEKS RINGKAS (sama seperti Gelombang 1) ===',
    `- Nama aplikasi: ${vars.appName.trim() || '(isi nama aplikasi)'}${vars.institution.trim() ? ` — ${vars.institution.trim()}` : ''}`,
    `- Sheet utama: ${vars.mainSheet.trim() || '(sesuai Gelombang 1)'}; warna identitas: ${vars.color}; gaya visual: ${visualStyleOf(vars.style).label} (sama seperti Gelombang 1); fondasi: ${boilerplateName}.`,
    '- Arsitektur tetap: Cloudflare Pages + `_worker.js` proxy `/api`, env persis `APPS_SCRIPT_URL`, backend `Code.gs` API-only ber-PIN (PIN tidak disimpan di browser), data Spreadsheet + Drive saya, navigasi admin sidebar, halaman publik bersih, scope unggah Drive `auth/drive` penuh bila dibutuhkan.',
    `- Sudah terpasang dari gelombang sebelumnya: ${previousTitles.length ? previousTitles.join('; ') : 'fondasi boilerplate'}. Fitur itu harus tetap jalan sesudah gelombang ini.`,
    '',
    ATURAN_BAKU_RINGKAS,
    '',
    `=== MODUL GELOMBANG ${waveIndex} (${waveModules.length} modul, pasang urut) ===`,
  ];
  waveModules.forEach((mod, i) => {
    lines.push('', `--- Modul ${i + 1} gelombang ini: ${mod.title}${mod.category ? ` (${mod.category})` : ''} ---`, '', stripP0Block(mod.prompt_content));
  });
  lines.push(
    '',
    '=== PENUTUP GELOMBANG ===',
    '- Laporkan ringkasan perubahan, file yang diubah, dan apakah Code.gs/appsscript.json berubah (berarti perlu salin Code.gs, Run setupDatabase bila diminta modul, deploy ulang Apps Script URL tetap, otorisasi ulang bila scope berubah).',
    '- Beri langkah uji klik yang bisa saya lakukan, termasuk di HP lebar 390px dan keadaan kosong/error-nya. Sebutkan fitur gelombang sebelumnya yang kamu uji ulang.',
    isLast
      ? '- Ini gelombang terakhir. Sesudah laporan dan uji gelombang ini, beri ringkasan akhir seluruh proyek + daftar uji menyeluruh sebelum aplikasi dipakai sungguhan.'
      : `- BERHENTI sesudah gelombang ini. Gelombang berikutnya (${laterTitles.join('; ')}) akan saya tempel sendiri sesudah saya menguji hasil gelombang ini. Jangan mengerjakannya sekarang.`,
  );
  return lines.join('\n');
};

/**
 * Pecah pilihan modul jadi gelombang prompt siap salin satu per satu.
 * Satu gelombang bila modul sedikit / prompt gabungan masih pendek.
 */
export const buildComposerWaves = (
  vars: ComposerVars,
  selected: PackageModule[],
  allModules: PackageModule[] = selected,
): ComposerWave[] => {
  const ordered = sortModulesForWaves(allModules, selected);
  const combined = buildComposerPrompt(vars, ordered, true);
  if (ordered.length <= 3 || combined.length <= WAVE_SPLIT_THRESHOLD) {
    return [{ index: 1, total: 1, label: 'Fondasi + semua modul', modules: ordered, prompt: combined }];
  }

  // Kemas modul berurutan prasyarat ke gelombang berbatas karakter.
  // Kepala Gelombang 1 (konteks + arsitektur + fondasi + Aturan Baku
  // P0 penuh + langkah uji) jauh lebih besar daripada pengingat
  // gelombang berikutnya, jadi anggaran modulnya lebih kecil.
  const WAVE1_OVERHEAD = 7500;
  const LATER_OVERHEAD = 2200;
  const groups: PackageModule[][] = [];
  let current: PackageModule[] = [];
  let currentCost = 0;
  const budgetFor = (groupIndex: number) =>
    WAVE_CHAR_BUDGET - (groupIndex === 0 ? WAVE1_OVERHEAD : LATER_OVERHEAD);
  for (const mod of ordered) {
    const cost = stripP0Block(mod.prompt_content).length + mod.title.length + 80;
    if (current.length && currentCost + cost > budgetFor(groups.length)) {
      groups.push(current);
      current = [];
      currentCost = 0;
    }
    current.push(mod);
    currentCost += cost;
  }
  if (current.length) groups.push(current);

  const total = groups.length;
  const titlesOf = (mods: PackageModule[]) => mods.map((m) => m.title);
  return groups.map((mods, i) => {
    const index = i + 1;
    const laterTitles = titlesOf(groups.slice(i + 1).flat());
    let prompt: string;
    if (i === 0) {
      const header = [
        `GELOMBANG 1 DARI ${total} — proyek ini dipecah jadi ${total} gelombang prompt supaya tidak terpotong saat ditempel. Kerjakan HANYA fondasi + modul gelombang ini. Modul gelombang berikutnya (${laterTitles.join('; ')}) akan saya tempel sendiri sesudah saya menguji hasil gelombang ini; jangan mengerjakannya sekarang.`,
        '',
      ].join('\n');
      const footer = [
        '',
        '=== PENUTUP GELOMBANG 1 ===',
        `- BERHENTI sesudah fondasi + modul gelombang ini terpasang dan dilaporkan. Saya akan menguji dulu, lalu menempel Gelombang 2 dari ${total}.`,
      ].join('\n');
      prompt = header + buildComposerPrompt(vars, mods, true) + footer;
    } else {
      prompt = buildLaterWavePrompt(
        vars, index, total, mods,
        titlesOf(groups.slice(0, i).flat()), laterTitles,
      );
    }
    return {
      index,
      total,
      label: waveLabel(mods.map((m) => rankOfModule(allModules, m)), i === 0),
      modules: mods,
      prompt,
    };
  });
};

/** Satu berkas .md berisi semua gelombang + cara memakainya. */
export const buildCombinedWavesMarkdown = (vars: ComposerVars, waves: ComposerWave[]): string => {
  if (waves.length === 1) return waves[0].prompt;
  const header = [
    `# Prompt proyek "${vars.appName.trim() || '(nama aplikasi)'}" — ${waves.length} gelombang`,
    '',
    'Cara pakai: tempel Gelombang 1 ke AI kamu, uji hasilnya, baca laporannya,',
    'baru tempel Gelombang 2, dan seterusnya. Jangan menempel semua gelombang sekaligus.',
    '',
  ].join('\n');
  return header + waves
    .map((wave) => `\n\n---\n\n## Gelombang ${wave.index} dari ${wave.total} — ${wave.label} (${wave.prompt.length.toLocaleString('id-ID')} karakter)\n\n${wave.prompt}`)
    .join('');
};

/* ---------------- Brainstorm Wizard: resep ---------------- */

export interface Recipe {
  id: string;
  title: string;
  audience: 'guru' | 'umkm' | 'umum';
  needLabel: string;
  appNameSuggestion: string;
  boilerplate: BoilerplateVariant;
  modules: Array<{ key: ModuleKey; reason: string }>;
}

export const RECIPES: Recipe[] = [
  {
    id: 'presensi', title: 'Presensi & Rekap Kelas', audience: 'guru',
    needLabel: 'Presensi, nilai & rekap kelas', appNameSuggestion: 'Presensi Kelas',
    boilerplate: 'publik-admin',
    modules: [
      { key: 'data01', reason: 'tabel siswa bisa dicari, difilter, dan diurutkan' },
      { key: 'form01', reason: 'siswa/guru mengisi kehadiran lewat form' },
      { key: 'dash01', reason: 'kartu ringkasan hadir/izin/sakit hari ini' },
      { key: 'dash04', reason: 'rekap kehadiran per bulan dan per tahun' },
      { key: 'user01', reason: 'halaman admin terkunci PIN' },
      { key: 'data03', reason: 'rekap bisa diunduh ke Excel untuk laporan' },
    ],
  },
  {
    id: 'tugas', title: 'Pengumpulan Tugas', audience: 'guru',
    needLabel: 'Pengumpulan tugas & materi', appNameSuggestion: 'Pengumpulan Tugas',
    boilerplate: 'publik-admin',
    modules: [
      { key: 'form01', reason: 'siswa mengumpulkan tugas lewat form publik' },
      { key: 'form02', reason: 'tugas foto/berkas tersimpan rapi di Drive guru' },
      { key: 'data01', reason: 'daftar pengumpulan mudah dicari per kelas/nama' },
      { key: 'user01', reason: 'hanya guru yang bisa membuka daftar tugas' },
      { key: 'comm01', reason: 'ingatkan siswa yang belum mengumpulkan via WA' },
    ],
  },
  {
    id: 'sertifikat', title: 'Sertifikat Massal', audience: 'guru',
    needLabel: 'Sertifikat & piagam massal', appNameSuggestion: 'Sertifikat Massal',
    boilerplate: 'admin',
    modules: [
      { key: 'data01', reason: 'daftar peserta terkelola rapi' },
      { key: 'data02', reason: 'impor daftar peserta dari Excel sekaligus' },
      { key: 'data04', reason: 'cetak sertifikat PDF ukuran A4' },
      { key: 'ops03', reason: 'QR verifikasi keaslian sertifikat' },
      { key: 'comm02', reason: 'kirim sertifikat ke email peserta massal' },
    ],
  },
  {
    id: 'kasir', title: 'Kasir & Stok Toko', audience: 'umkm',
    needLabel: 'Kasir, stok & penjualan', appNameSuggestion: 'Kasir & Stok Toko',
    boilerplate: 'admin',
    modules: [
      { key: 'data01', reason: 'tabel barang/transaksi bisa dicari cepat' },
      { key: 'data08', reason: 'transaksi terhubung ke data barang, harga tersimpan sebagai snapshot' },
      { key: 'form04', reason: 'isian rupiah terformat rapi, tidak salah nol' },
      { key: 'dash01', reason: 'ringkasan penjualan hari ini' },
      { key: 'dash02', reason: 'grafik penjualan per kategori dan bulan' },
      { key: 'ops01', reason: 'peringatan stok yang mulai menipis' },
      { key: 'ops02', reason: 'status pesanan bertahap sampai selesai' },
      { key: 'user02', reason: 'kasir/petugas dan admin punya akses berbeda' },
    ],
  },
  {
    id: 'katalog', title: 'Katalog & Pesanan', audience: 'umkm',
    needLabel: 'Katalog produk & pesanan online', appNameSuggestion: 'Katalog & Pesanan',
    boilerplate: 'publik-admin',
    modules: [
      { key: 'vis01', reason: 'halaman depan menarik untuk calon pembeli' },
      { key: 'vis02', reason: 'kartu harga produk/paket yang jelas' },
      { key: 'form01', reason: 'pembeli memesan lewat form' },
      { key: 'data01', reason: 'pesanan masuk terkelola di tabel admin' },
      { key: 'ops02', reason: 'status pesanan dari masuk sampai terkirim' },
      { key: 'comm01', reason: 'konfirmasi pesanan lewat WhatsApp terisi otomatis' },
    ],
  },
  {
    id: 'sewa', title: 'Sewa Barang/Box', audience: 'umkm',
    needLabel: 'Sewa barang, box, atau alat', appNameSuggestion: 'Sewa Barang',
    boilerplate: 'publik-admin',
    modules: [
      { key: 'data01', reason: 'daftar barang dan penyewa mudah dicari' },
      { key: 'data08', reason: 'sewa terhubung ke barangnya, tarif tersimpan sebagai snapshot' },
      { key: 'ops02', reason: 'status sewa: dipesan, berjalan, kembali' },
      { key: 'dash01', reason: 'ringkasan barang keluar dan pendapatan' },
      { key: 'comm01', reason: 'pengingat pengembalian lewat WhatsApp' },
      { key: 'user01', reason: 'halaman admin terkunci PIN' },
    ],
  },
  {
    id: 'pendaftaran', title: 'Pendaftaran Acara/Kelas', audience: 'umum',
    needLabel: 'Pendaftaran acara, kelas, atau lomba', appNameSuggestion: 'Pendaftaran Acara',
    boilerplate: 'publik-admin',
    modules: [
      { key: 'form01', reason: 'peserta mendaftar sendiri lewat form publik' },
      { key: 'data01', reason: 'daftar pendaftar mudah dicari dan difilter' },
      { key: 'data03', reason: 'daftar peserta diunduh ke Excel' },
      { key: 'ops03', reason: 'QR verifikasi kehadiran peserta' },
      { key: 'comm02', reason: 'kirim info acara ke email peserta' },
    ],
  },
  {
    id: 'arsip', title: 'Arsip Surat', audience: 'guru',
    needLabel: 'Surat-menyurat & arsip', appNameSuggestion: 'Arsip Surat',
    boilerplate: 'admin',
    modules: [
      { key: 'data01', reason: 'agenda surat masuk/keluar bisa dicari' },
      { key: 'data06', reason: 'tabel nyaman di HP, kolom bisa disembunyikan' },
      { key: 'form02', reason: 'scan surat tersimpan di Drive' },
      { key: 'user02', reason: 'staf TU dan admin punya akses berbeda' },
      { key: 'data04', reason: 'cetak agenda/rekap surat PDF A4' },
    ],
  },
  {
    id: 'data-besar', title: 'Data Besar >1.000 Baris', audience: 'umum',
    needLabel: 'Data besar, ribuan baris', appNameSuggestion: 'Data Besar',
    boilerplate: 'admin',
    modules: [
      { key: 'data07', reason: 'cari/filter/halaman dihitung server, tetap ringan di ribuan baris' },
      { key: 'data06', reason: 'tabel nyaman dibaca di HP dan desktop' },
      { key: 'dash01', reason: 'ringkasan angka penting di dashboard' },
      { key: 'user01', reason: 'halaman admin terkunci PIN' },
    ],
  },
  {
    id: 'landing', title: 'Landing + Form Leads', audience: 'umum',
    needLabel: 'Landing page & kumpul leads', appNameSuggestion: 'Landing Leads',
    boilerplate: 'publik-admin',
    modules: [
      { key: 'vis01', reason: 'hero landing yang menjual manfaat' },
      { key: 'vis02', reason: 'kartu harga/paket yang jelas' },
      { key: 'vis03', reason: 'teks mengetik untuk menarik perhatian' },
      { key: 'form01', reason: 'calon pelanggan meninggalkan data lewat form' },
      { key: 'data01', reason: 'leads masuk terkelola di tabel admin' },
      { key: 'comm01', reason: 'follow-up leads lewat WhatsApp' },
    ],
  },
  {
    id: 'laporan', title: 'Dashboard Laporan Bulanan', audience: 'umkm',
    needLabel: 'Laporan & dashboard bulanan', appNameSuggestion: 'Dashboard Laporan',
    boilerplate: 'admin',
    modules: [
      { key: 'dash01', reason: 'kartu angka ringkasan' },
      { key: 'dash02', reason: 'grafik batang per kategori dan bulan' },
      { key: 'dash03', reason: 'grafik donat komposisi status/kategori' },
      { key: 'dash04', reason: 'rekap 12 bulan terakhir dan per tahun' },
      { key: 'data03', reason: 'laporan diunduh ke Excel' },
      { key: 'data04', reason: 'laporan dicetak PDF A4' },
    ],
  },
  {
    id: 'inventaris', title: 'Inventaris Alat', audience: 'umum',
    needLabel: 'Inventaris alat & aset', appNameSuggestion: 'Inventaris Alat',
    boilerplate: 'admin',
    modules: [
      { key: 'data01', reason: 'daftar alat bisa dicari per ruangan/kategori' },
      { key: 'data08', reason: 'peminjaman terhubung ke data alatnya' },
      { key: 'ops01', reason: 'peringatan alat rusak/habis stok' },
      { key: 'form02', reason: 'foto kondisi alat tersimpan di Drive' },
      { key: 'user02', reason: 'petugas dan admin punya akses berbeda' },
    ],
  },
];

export interface WizardAnswers {
  audience?: 'guru' | 'umkm' | 'umum';
  recipeId?: string;
  filler?: 'admin' | 'petugas' | 'publik';
  publicView?: 'ya' | 'tidak';
  upload?: 'ya' | 'tidak';
  printQr?: 'cetak' | 'qr' | 'keduanya' | 'tidak';
  notify?: 'wa' | 'email' | 'tidak';
  volume?: 'kecil' | 'besar';
  style?: 'rapi' | 'efek';
}

export interface WizardResult {
  recipe: Recipe;
  boilerplate: BoilerplateVariant;
  /** Modul yang ketemu di katalog, dengan alasan bahasa awam. */
  picks: Array<{ mod: PackageModule; reason: string }>;
  /** Kunci modul resep yang tidak ketemu di katalog live. */
  missing: ModuleKey[];
  notes: string[];
}

/** Petakan jawaban wizard ke resep + penyesuaian jawaban 3–9. */
export const resolveWizard = (modules: PackageModule[], answers: WizardAnswers): WizardResult | null => {
  const recipe = RECIPES.find((r) => r.id === answers.recipeId);
  if (!recipe) return null;
  const wanted = new Map<ModuleKey, string>(recipe.modules.map((m) => [m.key, m.reason]));
  const notes: string[] = [];
  let boilerplate = recipe.boilerplate;

  const add = (key: ModuleKey, reason: string) => { if (!wanted.has(key)) wanted.set(key, reason); };

  if (answers.filler === 'petugas') {
    add('user01', 'fondasi login PIN untuk admin dan petugas');
    add('user02', 'petugas dan admin punya akses berbeda');
  }
  if (answers.filler === 'publik') {
    add('form01', 'publik/siswa/pelanggan ikut mengisi lewat form');
    boilerplate = 'publik-admin';
  }
  if (answers.publicView === 'ya') {
    boilerplate = 'publik-admin';
    add('vis01', 'halaman publik yang layak dibagikan');
  }
  if (answers.upload === 'ya') add('form02', 'unggah foto/berkas tersimpan di Drive pemilik');
  if (answers.printQr === 'cetak' || answers.printQr === 'keduanya') add('data04', 'cetak PDF A4');
  if (answers.printQr === 'qr' || answers.printQr === 'keduanya') add('ops03', 'QR verifikasi');
  if (answers.notify === 'wa') add('comm01', 'kirim pesan WhatsApp terisi otomatis');
  if (answers.notify === 'email') add('comm02', 'kirim email massal (perlu scope send_mail + kuota Google)');
  if (answers.volume === 'besar') {
    add('data07', 'data ribuan baris: cari/filter dihitung server agar tetap ringan');
    notes.push('Data besar: saat mode Pagination & Filter Server menyala, impor/ekspor/cetak/hapus massal/email massal ditolak aplikasi. Matikan mode itu dulu bila fitur tersebut mau dipakai.');
  }
  if (answers.style === 'efek') {
    add('vis06', 'efek muncul halus saat halaman digulir, bisa dimatikan admin');
    if (boilerplate === 'publik-admin') add('vis03', 'teks mengetik di halaman publik, bisa dimatikan admin');
  }
  // Prasyarat: dua peran selalu bersama login PIN.
  if (wanted.has('user02')) add('user01', 'fondasi login PIN untuk dua peran');

  const picks: WizardResult['picks'] = [];
  const missing: ModuleKey[] = [];
  for (const [key, reason] of wanted) {
    const mod = findModuleByKey(modules, key);
    if (mod) picks.push({ mod, reason });
    else missing.push(key);
  }
  picks.sort((a, b) => sortModulesForPrompt([a.mod, b.mod])[0] === a.mod ? -1 : 1);
  return { recipe, boilerplate, picks, missing, notes };
};
