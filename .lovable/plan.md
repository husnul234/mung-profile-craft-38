

# Plan: Fix Leaderboard Visibility + Excel-like Conversion Table

## Problem Analysis

1. **Leaderboard not showing other members' names**: The `member_profiles` and `affiliate_profiles` tables have RLS policies that only allow users to view their own records. When a member queries the leaderboard, they can't read other affiliates' names — only their own.

2. **Admin conversion input**: Currently uses a dialog form. User wants an Excel-like inline table for faster data entry, with affiliate names visible.

## Solution

### 1. Database Function for Leaderboard (bypasses RLS)

Create a `get_contest_leaderboard(contest_id uuid)` SECURITY DEFINER function that:
- Aggregates points from `affiliate_conversions` within contest date range and product list
- Joins `affiliate_profiles` and `member_profiles` to get names
- Returns a table of `(rank, name, total_points, affiliate_id)`

This bypasses RLS entirely since it runs as the function owner.

**`useAffiliateContests.ts`**: Replace the multi-query leaderboard logic with a single RPC call to `get_contest_leaderboard`.

### 2. Show Finished Contests Too in Member Area

**`useActiveContests`**: Add a second query `useRecentContests` that also fetches contests that ended within the last 30 days, so members can see past leaderboards.

**`MemberAffiliate.tsx`**: Show both active and recently finished contests (with a "Selesai" badge for finished ones).

### 3. Excel-like Conversion Table (Admin)

**`AdminAffiliateConversions.tsx`**: Replace the "Daftar Member" table + dialog approach with an inline spreadsheet-style table:
- Each row = one new conversion entry
- Columns: Affiliate (dropdown), Tanggal (date picker), Produk (dropdown), Harga, Poin, Pembeli, Catatan, Aksi (save button)
- Pre-filled empty row at top for quick entry
- Keep the conversion history table below with edit/delete

## Files Changed

| File | Action |
|---|---|
| Migration SQL | Create `get_contest_leaderboard` function |
| `src/hooks/useAffiliateContests.ts` | Use RPC for leaderboard, add `useRecentContests` |
| `src/pages/MemberAffiliate.tsx` | Show finished contests, leaderboard now works |
| `src/pages/AdminAffiliateConversions.tsx` | Excel-like inline input table with affiliate names |

