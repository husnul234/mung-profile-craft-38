

# Plan: Halaman Bonus Member (`/member/bonus`)

## Konsep
Tabel baru `member_bonuses` yang menghubungkan produk/apps existing ke tier member tertentu. Admin bisa menandai produk/app sebagai bonus (gratis atau diskon) untuk tier tertentu — tanpa upload ulang.

## Database

### Tabel baru: `member_bonuses`
| Kolom | Tipe | Keterangan |
|---|---|---|
| id | uuid PK | |
| source_type | text | `'product'` atau `'app'` |
| source_id | uuid | ID dari tabel `products` atau `free_apps` |
| min_tier | member_tier | Tier minimum untuk akses bonus |
| discount_percent | numeric | 0-100 (100 = gratis) |
| discount_code | text (nullable) | Kode diskon opsional |
| custom_link | text (nullable) | Link akses khusus bonus (override link asli) |
| is_active | boolean | default true |
| created_at | timestamptz | |
| order_index | integer | default 0 |

RLS: Admin full access, member authenticated bisa SELECT yang active.

## Admin: Halaman `/admin/bonuses`

- Tabel CRUD untuk member_bonuses
- Form: pilih source_type (Product/App) → dropdown source_id → pilih min_tier → set discount_percent → optional discount_code & custom_link
- Toggle active/inactive

## Member: Halaman `/member/bonus`

- Fetch `member_bonuses` yang active, join dengan data produk/apps
- Filter berdasarkan tier member (tampilkan semua, tapi yang tier lebih tinggi ditandai terkunci)
- Card menampilkan: gambar, judul, deskripsi, badge tier, badge diskon (misal "GRATIS" atau "Diskon 50%"), dan tombol akses/klaim
- Dialog terkunci untuk bonus di atas tier user (sama seperti di MemberDashboard)

## Perubahan File

| File | Perubahan |
|---|---|
| **Migration SQL** | Create `member_bonuses` table + RLS |
| `src/hooks/useMemberBonuses.ts` | Hook untuk fetch bonuses + join product/app data |
| `src/pages/MemberBonus.tsx` | Halaman bonus member dengan card grid |
| `src/pages/AdminBonuses.tsx` | Admin CRUD untuk member_bonuses |
| `src/components/admin/AdminSidebar.tsx` | Tambah menu "Bonus Member" di group MEMBER & PROMOSI |
| `src/components/member/MemberLayout.tsx` | Tambah nav link "Bonus" di header |
| `src/App.tsx` | Tambah route `/member/bonus` dan `/admin/bonuses` |

## Detail Teknis

- Hook `useMemberBonuses` melakukan 2 query: fetch bonuses, lalu fetch products & apps, kemudian merge client-side
- Discount 100% ditampilkan sebagai badge "GRATIS", < 100% sebagai "Diskon X%"
- Tombol aksi: jika gratis → langsung link akses; jika diskon → tampilkan kode diskon + link beli

