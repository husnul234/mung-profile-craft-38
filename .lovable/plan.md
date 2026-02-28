

# Tambah Search & Pagination pada Halaman Members

## Perubahan

### File: `src/pages/AdminMembers.tsx`

**1. Search**
- Tambah state `search` (string) dan input field dengan ikon Search di atas daftar member (di bawah header, sebelum list)
- Filter member berdasarkan `full_name`, `email`, atau `whatsapp` yang mengandung teks pencarian (case-insensitive)
- Reset halaman ke 1 saat search berubah

**2. Pagination**
- Tambah state `currentPage` (number, default 1) dan konstanta `ITEMS_PER_PAGE = 10`
- Setelah filter search, hitung total halaman dan slice array untuk halaman aktif
- Tampilkan komponen pagination di bawah daftar member dengan tombol Previous/Next dan nomor halaman
- Badge jumlah member menampilkan "X dari Y member" saat ada filter aktif

### Detail Teknis

| Aspek | Detail |
|-------|--------|
| State baru | `search: string`, `currentPage: number` |
| Konstanta | `ITEMS_PER_PAGE = 10` |
| Filter logic | `members.filter(m => nama/email/wa includes search.toLowerCase())` |
| Pagination logic | `filteredMembers.slice((page-1)*10, page*10)` |
| Komponen | Menggunakan komponen Pagination dari `@/components/ui/pagination` yang sudah ada |
| Import baru | `Search` dari lucide-react, komponen Pagination |

Tidak ada perubahan database. Semua filtering dan pagination dilakukan di sisi client karena jumlah member masih kecil (32 member).

