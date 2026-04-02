

# Plan: Bonus Campaign System

## Konsep

Mengubah sistem bonus dari "per-item tier-based" menjadi **campaign-based**. Setiap campaign memiliki nama, deskripsi, daftar bonus items, dan daftar member yang berhak mengakses.

**Nama yang disarankan: "Bonus Bundle"** — lebih natural dari "campaign" karena menggambarkan kumpulan bonus yang dibundel untuk buyer tertentu.

## Database

### Tabel baru: `bonus_bundles`
| Kolom | Tipe | Keterangan |
|---|---|---|
| id | uuid PK | |
| title | text | Nama bundle, misal "Bonus Launch Ecourse AI" |
| description | text (nullable) | Deskripsi opsional |
| is_active | boolean | default true |
| created_at | timestamptz | |
| updated_at | timestamptz | |

### Tabel baru: `bonus_bundle_items`
| Kolom | Tipe | Keterangan |
|---|---|---|
| id | uuid PK | |
| bundle_id | uuid FK → bonus_bundles | |
| source_type | text | 'product' atau 'app' |
| source_id | uuid | ID produk/app |
| discount_percent | numeric | 0-100 (100 = gratis) |
| discount_code | text (nullable) | |
| custom_link | text (nullable) | |
| order_index | integer | default 0 |

### Tabel baru: `bonus_bundle_members`
| Kolom | Tipe | Keterangan |
|---|---|---|
| id | uuid PK | |
| bundle_id | uuid FK → bonus_bundles | |
| member_id | uuid FK → member_profiles.id | |
| created_at | timestamptz | |
| UNIQUE(bundle_id, member_id) | | Cegah duplikasi |

### Tabel lama `member_bonuses`
Tetap ada untuk backward compatibility (bonus tier-based global). Halaman member menampilkan keduanya.

### RLS
- Admin: full access pada ketiga tabel
- Member: SELECT pada `bonus_bundles` & `bonus_bundle_items` hanya jika bundle active DAN member terdaftar di `bonus_bundle_members`

## Admin UI: `/admin/bonuses`

Halaman admin diubah menjadi **2 tab**:

### Tab 1: Bonus Global (existing)
Tetap seperti sekarang — bonus berdasarkan tier member.

### Tab 2: Bonus Bundle (baru)
- **Daftar bundle** dalam card/table dengan toggle aktif
- **Klik bundle → detail page** atau expand panel:
  - Info bundle (nama, deskripsi)
  - **Daftar Items**: Tabel items dengan tombol tambah (pilih produk/app + set diskon)
  - **Daftar Member**: Tabel member yang berhak, dengan:
    - Tombol "Tambah Member" → dialog pilih dari daftar member existing
    - Tombol "Import Bulk" → textarea paste email/nama, match dengan member_profiles
    - Tombol hapus per-member

## Member UI: `/member/bonus`

Halaman member diperbarui:
- **Section 1: Bonus Tier** — bonus global berdasarkan tier (existing)
- **Section 2: Bonus Bundle Saya** — bundle yang di-assign ke member ini
  - Grouped per bundle (judul bundle sebagai header)
  - Card items di bawahnya (sama seperti sekarang)

## Perubahan File

| File | Perubahan |
|---|---|
| **Migration SQL** | Create 3 tabel baru + RLS policies |
| `src/hooks/useBonusBundles.ts` | **Baru** — CRUD bundle, items, members |
| `src/hooks/useMemberBonuses.ts` | Tambah query untuk fetch bundle yang di-assign ke member |
| `src/pages/AdminBonuses.tsx` | Refactor: 2 tab (Global + Bundle), detail bundle dengan items & members management |
| `src/pages/MemberBonus.tsx` | Tambah section "Bonus Bundle Saya" |

## Detail Teknis

- Bulk import member: admin paste daftar email (satu per baris), sistem match dengan `member_profiles` via join ke `auth.users` email, lalu insert yang cocok ke `bonus_bundle_members`
- Karena tidak bisa query `auth.users` dari client, bulk import dilakukan via edge function yang menggunakan service role key
- Member page: query `bonus_bundle_members` WHERE member_id = current user → get bundle_ids → fetch items

