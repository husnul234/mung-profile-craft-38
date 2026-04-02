

# Plan: Bonus Campaign System (Bonus Bundle)

## Status: ✅ Implemented

## Konsep
Sistem bonus dua layer:
1. **Bonus Global** — bonus berdasarkan tier member (existing `member_bonuses`)
2. **Bonus Bundle** — campaign-based, admin bisa buat bundle berisi produk/app + assign member tertentu

## Database

### Tabel: `bonus_bundles`
- title, description, is_active, timestamps

### Tabel: `bonus_bundle_items`
- bundle_id (FK), source_type, source_id, discount_percent, discount_code, custom_link, order_index

### Tabel: `bonus_bundle_members`
- bundle_id (FK), member_id (FK → member_profiles), UNIQUE(bundle_id, member_id)

### RLS
- Admin: full access pada ketiga tabel
- Member: SELECT hanya jika bundle active DAN member terdaftar

## Edge Function
- `bulk-import-bundle-members`: match email → auth.users → member_profiles, insert ke bundle_members

## Admin UI (`/admin/bonuses`)
- Tab 1: Bonus Global (tier-based, existing)
- Tab 2: Bonus Bundle — CRUD bundle, manage items & members, bulk import via email

## Member UI (`/member/bonus`)
- Section "Bonus Tier" — bonus global
- Section "Bonus Bundle Saya" — bundle yang di-assign ke member, grouped per bundle
