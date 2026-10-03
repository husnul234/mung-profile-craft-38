# Standar Kualitas AI Skill (Rubrik Evaluasi 8 Kriteria)

Rubrik evaluasi ini digunakan untuk menilai kelayakan dan kedalaman instruksi AI Skill sebelum disimpan ke database. Setiap kriteria memiliki rentang skor 0 - 2 (Total skor maksimal: 16). Standar minimum kelulusan untuk disimpan adalah >= 13 / 16 tanpa ada kriteria yang bernilai 0.

---

### Kriteria 1: `description` (Frontmatter)
*Memuat konteks kapan skill digunakan + kata kunci pemicu (trigger phrases) + spesifikasi hasil akhir.*

- **Skor 0 (Gagal):** Berisi kalimat promosi/marketing umum (contoh: "Dapatkan ide-ide menarik..."), tidak menyebut kapan harus dipakai, atau tidak memuat pemicu dan hasil akhir.
- **Skor 1 (Cukup):** Menyebut kapan dipakai atau hasil akhir secara umum, tetapi kata pemicu tidak lengkap/kurang jelas, atau frontmatter masih mencantumkan key selain `name` dan `description`.
- **Skor 2 (Sempurna):** Frontmatter hanya berisi `name` (slug huruf kecil-hubung) dan `description` (multiline `>-` atau `|`). Secara presisi menyebut: (a) kondisi kapan dipakai (memuat "Gunakan skill ini..."), (b) kata kunci/frasa pemicu eksplisit (minimal 3 pemicu), dan (c) bentuk hasil akhir konkret yang akan diterima pengguna. Panjang description >= 200 karakter.

---

### Kriteria 2: Langkah Tanya Konteks (Intake)
*Maksimal 4 pertanyaan terstruktur dalam satu putaran; memuat penanganan asumsi eksplisit jika data kurang.*

- **Skor 0 (Gagal):** Tidak ada langkah verifikasi/pengumpulan konteks, langsung mengasumsikan tanpa batasan atau mengajukan pertanyaan panjang tanpa struktur.
- **Skor 1 (Cukup):** Ada pertanyaan konteks, namun melebihi 4 butir, diajukan bertahap yang merepotkan user, atau tidak ada instruksi membuat asumsi eksplisit jika user tidak melengkapi data.
- **Skor 2 (Sempurna):** Memuat tabel atau daftar intisari konteks dengan maksimal 4 pertanyaan fokus yang diajukan sekaligus dalam satu pesan. Terdapat instruksi tegas: jika sebagian info sudah ada jangan tanya ulang, dan jika setelah 1 putaran masih kosong, wajib tulis asumsi di awal respons lalu lanjut bekerja.

---

### Kriteria 3: Logika Keputusan Eksplisit
*Tabel atau aturan jika-maka yang memetakan kondisi pengguna ke pendekatan/format. Jika skill memang tidak bercabang, skor 2 diberikan bila lingkup, batasan, dan penanganan permintaan di luar cakupan tertulis tegas.*

- **Skor 0 (Gagal):** Tidak ada panduan segmentasi/kondisi; pendekatan output disamaratakan untuk semua situasi tanpa logika pemilihan.
- **Skor 1 (Cukup):** Ada pengelompokan kondisi tetapi hanya berbentuk teks narasi singkat tanpa alasan kuat, atau tabel belum mencakup pemetaan kondisi ke pendekatan output secara jelas.
- **Skor 2 (Sempurna):** Memuat tabel atau aturan jika-maka yang memetakan kondisi pengguna ke pendekatan/format secara terperinci dengan alasan logis. Jika skill bersifat tunggal/tidak bercabang, skor 2 diberikan bila lingkup, batasan, dan penanganan permintaan di luar cakupan tertulis dengan sangat tegas.

---

### Kriteria 4: Spesifikasi Output Presisi
*Struktur blok berurutan, jumlah atau ukuran pasti, dan batas waktu/panjang bila relevan.*

- **Skor 0 (Gagal):** Arahan output sangat longgar (contoh: "Sebutkan nama ide, masalah, dan alasan"), tanpa batasan jumlah, struktur blok, atau urutan pasti.
- **Skor 1 (Cukup):** Ada format luaran namun tanpa pembagian blok berurutan yang baku, atau batasan kuantitas/panjang tidak ditegaskan.
- **Skor 2 (Sempurna):** Spesifikasi output presisi: memiliki struktur blok berurutan (misal: urutan section atau format blok data), jumlah atau ukuran pasti (misal: tepat 3 ide, minimal 5 langkah), dan batas waktu/panjang bila relevan (misal: selesai dalam 15 menit, durasi 3-5 menit).

---

### Kriteria 5: Aset Konkret yang Relevan dengan Segmen
*Guru (kelas, sekolah, kurikulum yang berlaku), content creator (platform dan format konten), digital product creator (platform jualan). Contoh isi nyata, bukan label.*

- **Skor 0 (Gagal):** Hanya memberikan label/placeholder abstrak (contoh: `[Masukkan Solusi Anda Di Sini]` atau `Bagian 1: Pengenalan`), tanpa contoh nyata.
- **Skor 1 (Cukup):** Memberikan sedikit contoh tapi masih berupa template generik yang mengambang dan kurang kontekstual dengan segmen audiens Indonesia.
- **Skor 2 (Sempurna):** Aset konkret yang sangat relevan dengan segmen: untuk guru mencakup kelas, mata pelajaran, kurikulum berlaku (misal: Kurikulum Merdeka, Capaian Pembelajaran); untuk content creator mencakup platform (Instagram, TikTok, YouTube, Podcast) dan format spesifik; untuk digital product creator mencakup platform jualan (lynk.id, Mayar, Canva, WhatsApp). Contoh isi berupa kalimat nyata, bukan sekadar label.

---

### Kriteria 6: Konsistensi Aturan & Batasan Negatif
*Bebas kontradiksi. Tidak mengarang fakta (nomor regulasi, tanggal, statistik); tidak menyebut fitur atau nama satu platform AI di isi skill; jika output berupa file, minta kode dalam satu blok yang bisa disimpan user.*

- **Skor 0 (Gagal):** Terdapat kontradiksi internal, mengarang fakta regulasi/statistik palsu, atau menyebut platform AI tertentu (Claude/ChatGPT/Gemini/CustomGPT) di dalam isi instruksi.
- **Skor 1 (Cukup):** Tidak kontradiktif, namun aturan terlalu umum tanpa batasan negatif yang melindungi integritas konten.
- **Skor 2 (Sempurna):** Bebas 100% dari kontradiksi internal. Tidak mengarang fakta (nomor regulasi, tanggal, statistik). Bersih dari penyebutan nama platform AI (Claude/ChatGPT/Gemini). Menetapkan batasan negatif yang jelas (tanpa basa-basi, tanpa penutup klise "semoga membantu"). Jika output berupa file (misal HTML/kode), secara eksplisit meminta seluruh kode dalam satu blok utuh yang siap disimpan/dijalankan offline.

---

### Kriteria 7: Checklist Sebelum Menjawab (Pre-flight Checklist)
*Daftar periksa mandiri (5-8 butir) yang harus divalidasi AI sebelum memberikan jawaban akhir.*

- **Skor 0 (Gagal):** Tidak ada checklist validasi sebelum menjawab.
- **Skor 1 (Cukup):** Ada checklist tetapi kurang dari 5 butir atau butirnya terlalu abstrak (contoh: "- [ ] Jawaban sudah bagus").
- **Skor 2 (Sempurna):** Terdapat 5-8 butir checklist konkret berformat `- [ ]` yang memeriksa kesesuaian format, jumlah item, keberadaan contoh nyata, pencantuman asumsi, dan ketiadaan pelanggaran aturan.

---

### Kriteria 8: Satu Contoh Masukan -> Keluaran Lengkap
*Contoh interaksi nyata (Input pengguna vs Output yang dihasilkan AI) yang mendemonstrasikan standar kualitas secara utuh.*

- **Skor 0 (Gagal):** Tidak ada contoh masukan dan keluaran.
- **Skor 1 (Cukup):** Ada contoh tetapi hanya berupa ringkasan/potongan pendek tanpa mendemonstrasikan struktur penuh yang diwajibkan di langkah sebelumnya.
- **Skor 2 (Sempurna):** Menampilkan masukan realistis pengguna dan keluaran lengkap yang mencerminkan pemenuhan semua kriteria (struktur utuh, isi nyata per bagian, copywriting/CTA, dan catatan kondisi kurang cocok).
