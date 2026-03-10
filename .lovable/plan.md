

# Plan: Tabel Affiliator ala Excel dengan Search & Pagination

## Konsep

Ganti pendekatan "pilih dari dropdown" → tampilkan **semua affiliator dalam tabel** langsung. Setiap baris = 1 affiliator, dengan kolom: Nama, Saldo, Rekening, dan input inline untuk langsung bayar (jumlah, metode, referensi, catatan, tombol simpan).

## Perubahan `AdminAffiliatePayouts.tsx`

### Bagian Atas: Tabel Affiliator + Bayar Inline
- **Search bar** di atas tabel — filter nama affiliator
- **Tabel** kolom: No, Nama, Saldo, Rekening, Jumlah (input), Metode (input), Referensi (input), Catatan (input), Aksi (save)
- Setiap baris menampilkan affiliator dengan saldo saat ini
- Admin langsung isi jumlah & klik save untuk membayar — tidak perlu pilih dari dropdown
- **Pagination**: 20 affiliator per halaman, navigasi halaman di bawah tabel
- Baris dengan saldo < minimum ditandai warna berbeda (abu-abu)

### Bagian Bawah: Riwayat Pembayaran (tetap sama)
- Tabel riwayat pembayaran yang sudah ada, dengan nama affiliator, edit/delete

## Files Changed

| File | Action |
|---|---|
| `src/pages/AdminAffiliatePayouts.tsx` | Rebuild top section: table of all affiliates with search, pagination, inline pay |

