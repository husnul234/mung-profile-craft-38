

# Plan: Pricing Badge pada Apps + Tombol "Tambah ke Portfolio"

## 1. Database: Tambah kolom `pricing_type` dan `price` pada tabel `free_apps`

Migration SQL:
```sql
ALTER TABLE free_apps ADD COLUMN pricing_type text NOT NULL DEFAULT 'free';
ALTER TABLE free_apps ADD COLUMN price numeric NULL;
```

- `pricing_type`: 'free' atau 'paid'
- `price`: opsional, hanya untuk info display (bukan purchase flow seperti Products)

## 2. Rename konsep: "Free Apps" → "Apps"

Karena sekarang ada free dan paid, label menu dan heading diubah menjadi "Apps" saja (bukan "Free Apps").

## 3. Update Admin Form (`AdminFreeApps.tsx`)

- Tambah dropdown **Tipe**: Free / Paid
- Jika Paid, tampilkan input **Harga** (opsional, untuk display saja)
- Tambah tombol **"+ Portfolio"** di setiap item untuk push ke tabel `portfolios`

## 4. Update Halaman Publik (`FreeApps.tsx`)

- Tampilkan **badge** di setiap card:
  - FREE → badge hijau
  - PAID → badge amber/orange
- Jika paid dan ada harga, tampilkan harga di badge

## 5. Tombol "Tambah ke Portfolio" di 4 Admin Page

Tambahkan tombol kecil di setiap item pada:
- `AdminFreeApps.tsx` (Apps)
- `AdminProducts.tsx` (Products)
- `AdminCustomGpts.tsx` (CustomGPT)
- `AdminOtherResources.tsx` (Others)

Logika: Klik → insert ke tabel `portfolios` dengan mapping:
| Sumber | category | type |
|---|---|---|
| Apps (free) | free | web_app |
| Apps (paid) | paid | web_app |
| Products | paid | other |
| CustomGPT | free | custom_gpt |
| Others | free | other |

Admin bisa edit detail di halaman Portfolio setelahnya.

## 6. Update Hook (`useFreeApps.ts`)

Update interface `FreeApp` dengan field `pricing_type` dan `price`.

## Files Changed

| File | Perubahan |
|---|---|
| Migration | Tambah `pricing_type`, `price` ke `free_apps` |
| `src/hooks/useFreeApps.ts` | Update interface |
| `src/pages/AdminFreeApps.tsx` | Tambah dropdown tipe, input harga, tombol portfolio |
| `src/pages/FreeApps.tsx` | Tampilkan badge free/paid + harga |
| `src/pages/AdminProducts.tsx` | Tambah tombol "Tambah ke Portfolio" |
| `src/pages/AdminCustomGpts.tsx` | Tambah tombol "Tambah ke Portfolio" |
| `src/pages/AdminOtherResources.tsx` | Tambah tombol "Tambah ke Portfolio" |

