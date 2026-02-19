

# Fix: Tampilkan Semua Prompt (Content + Sections)

## Masalah
Saat prompt memiliki sections, halaman detail hanya menampilkan sections saja dan mengabaikan konten utama (`content`). Padahal konten utama berisi prompt pertama.

Contoh "Mock Up Produck Digital":
- `content` = Prompt 1 (3D shot, ratio 1:1) -- TIDAK DITAMPILKAN
- `sections[0]` = Prompt 2 (low-angle shot, ratio 16:9) -- ditampilkan

## Solusi
Ubah logika di `BankPromptDetail.tsx` agar ketika ada sections, konten utama (`content`) tetap ditampilkan sebagai "Prompt 1" di atas sections lainnya.

## File yang Diubah

**`src/pages/BankPromptDetail.tsx`** (baris 150-189)

Ubah logika rendering prompt content:
- Jika ada sections DAN ada content: tampilkan content sebagai section pertama ("Prompt 1"), lalu tampilkan semua sections setelahnya
- Jika hanya ada sections tanpa content: tampilkan sections saja
- Jika tidak ada sections: tampilkan content saja (seperti sekarang)

Secara teknis, gabungkan content sebagai item pertama ke array sections:

```
const allSections = [];
if (prompt.content) {
  allSections.push({ label: 'Prompt 1', text: prompt.content });
}
if (sections) {
  allSections.push(...sections);
}
```

Lalu render `allSections` dengan loop yang sama seperti sekarang.

