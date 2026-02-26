

# Upgrade Portfolio: Posisi & Copywriting

## 1. Pindahkan Kartu Portfolio ke Atas CTA (Index.tsx)

Kartu Portfolio akan dipindahkan dari posisi saat ini (setelah Tutorial) ke **paling atas**, tepat sebelum CtaCard "Vibe Coding for Teacher". Desainnya akan diubah menjadi lebih eye-catching dengan gradient warna yang kontras:

- Gradient: `from-amber-500/90 to-orange-500/80` (warm orange-amber, kontras kuat terhadap tema gelap maupun terang)
- Teks putih untuk judul dan deskripsi
- Icon Briefcase dalam lingkaran putih transparan
- Chevron/arrow di sisi kanan untuk mengundang klik
- Copywriting baru yang lebih "menjual":
  - **Judul**: "My Portfolio"
  - **Deskripsi**: "50+ karya digital — web, app, AI tools untuk klien & publik"

### Perubahan di `src/pages/Index.tsx`:
- Hapus blok Portfolio CTA dari posisi lama (baris 71-83)
- Tambahkan komponen Portfolio CTA baru di dalam `<div className="space-y-3">` sebelum CtaCard, dengan styling gradient amber-orange

Urutan baru:
```
Portfolio CTA (gradient amber-orange, eye-catching)
CtaCard (Vibe Coding)
GuruMahirCard (Join Community)
```

---

## 2. Upgrade Copywriting Halaman Portfolio (Portfolio.tsx)

Ganti teks header dan deskripsi di halaman `/portfolio` menjadi lebih profesional:

**Sebelum:**
- Judul: "Portfolio"
- Deskripsi: "Showcase karya -- web, web app, Custom GPT, Custom Gem, dan lainnya."

**Sesudah:**
- Judul: "Portfolio"
- Deskripsi: "Hasil nyata dari kolaborasi dengan klien, produk digital yang sudah digunakan ratusan pengguna, dan tools AI yang mempercepat produktivitas."

Juga update teks kosong:
- Sebelum: "Belum ada karya di kategori ini."
- Sesudah: "Karya untuk kategori ini segera hadir."

Dan teks link di card:
- Sebelum: "Lihat Karya"
- Sesudah: "Lihat Project"

---

## Detail Teknis

### File yang diubah:

| File | Perubahan |
|------|-----------|
| `src/pages/Index.tsx` | Pindahkan Portfolio CTA ke atas CtaCard, ubah styling menjadi gradient amber-orange dengan teks putih, update copywriting |
| `src/pages/Portfolio.tsx` | Update deskripsi header, empty state text, dan label link |

### Tidak ada perubahan database.
