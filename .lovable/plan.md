

# Plan: Excel-like Table for Pembayaran Komisi Affiliate

## Changes

### 1. `src/hooks/useAffiliateAdmin.ts`
- Update `useAllPayouts` query to also fetch member names (join `member_profiles` via `affiliate_profiles.user_id`)
- Add `editPayout` and `deletePayout` mutations

### 2. `src/pages/AdminAffiliatePayouts.tsx`
Replace the dialog-based form with an Excel-like inline table:

- **Top section "Tambah Pembayaran Baru"**: Inline row with columns — Affiliate (dropdown showing names + saldo), Jumlah (Rp), Metode, Referensi, Catatan, Save button
- Show affiliate name + saldo info in dropdown options
- **Bottom section "Riwayat Pembayaran"**: Table showing affiliate name (not just referral_code), jumlah, metode, referensi, tanggal, with edit/delete icons in Aksi column
- Inline editing support (same pattern as conversions page)

## Files Changed

| File | Action |
|---|---|
| `src/hooks/useAffiliateAdmin.ts` | Add name resolution to payouts, add edit/delete mutations |
| `src/pages/AdminAffiliatePayouts.tsx` | Replace dialog with inline Excel-like table + edit/delete |

