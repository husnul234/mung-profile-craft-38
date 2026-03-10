

# Plan: Edit/Hapus Konversi + Sistem Kontes Affiliate

## 1. Edit & Hapus Konversi (AdminAffiliateConversions)

**`useAffiliateAdmin.ts`**: Add `editConversion` and `deleteConversion` mutations.

**`AdminAffiliateConversions.tsx`**: 
- Add Edit (Pencil) and Delete (Trash) icons in the Aksi column for all statuses
- Edit opens the same dialog pre-filled with existing data
- Delete shows confirm dialog then removes the conversion

## 2. Sistem Kontes Affiliate

### Database: New tables

**`affiliate_contests`**: id, title, description, start_date, end_date, daily_bonus (jsonb — array of {rank, bonus}), final_bonus (jsonb — array of {rank, bonus}), is_active, created_at, updated_at

**`affiliate_contest_products`**: id, contest_id (FK), product_id (FK) — many-to-many relationship for products in the contest

Scoring: Reuse existing `points` field on `affiliate_conversions`. Contest leaderboard = sum of points from conversions where `created_at` falls within contest period AND product_id is in contest products.

RLS: Admin all, authenticated read active contests.

### Admin UI

**New page `AdminAffiliateContests.tsx`**:
- CRUD for contests: title, description, date range, select multiple products
- Daily bonus table editor (rank → bonus amount)
- Final bonus table editor (rank → bonus amount)  
- Live leaderboard showing affiliate rankings during active contest

**Sidebar**: Add "Kontes" item under AFFILIATE group.

**Route**: `/admin/affiliate-contests`

### Member UI

**`MemberAffiliate.tsx`**: Add a "Kontes Berlangsung" section showing:
- Contest title, description, remaining time (countdown)
- Products yang dikonteskan
- Leaderboard table (rank, nama, total poin) — top 10
- Member's own rank highlighted

### New hook `useAffiliateContests.ts`

- `useActiveContests()` — fetch active contests with products
- `useContestLeaderboard(contestId)` — calculate leaderboard from conversions within contest period + contest products
- Admin CRUD mutations

## Files Changed

| File | Action |
|---|---|
| Migration SQL | Create `affiliate_contests` + `affiliate_contest_products` tables |
| `src/hooks/useAffiliateAdmin.ts` | Add edit/delete conversion mutations |
| `src/hooks/useAffiliateContests.ts` | New: contest CRUD + leaderboard queries |
| `src/pages/AdminAffiliateConversions.tsx` | Add edit/delete buttons in Aksi column |
| `src/pages/AdminAffiliateContests.tsx` | New: admin contest management page |
| `src/pages/MemberAffiliate.tsx` | Add active contest + leaderboard section |
| `src/components/admin/AdminSidebar.tsx` | Add Kontes menu item |
| `src/App.tsx` | Add contest route |

## Leaderboard Logic

```text
Leaderboard = SELECT affiliate_id, SUM(points)
  FROM affiliate_conversions
  WHERE created_at BETWEEN contest.start_date AND contest.end_date
    AND product_id IN (contest products)
    AND status IN ('approved', 'paid')
  GROUP BY affiliate_id
  ORDER BY SUM(points) DESC
```

This uses existing data — no new conversion tracking needed. Admin just sets which products and date range count for the contest.

