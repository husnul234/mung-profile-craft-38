

# Duplicate Prevention for "Add to Portfolio"

## Problem
The "+ Portfolio" button on admin pages (Apps, Products, CustomGPT, Others) can add the same item multiple times to the portfolio table. There is no check or visual indicator.

## Approach
1. **Check for duplicates before inserting** in `useAddToPortfolio` hook — query portfolios by title before insert. If a match exists, show a warning toast instead of inserting.
2. **Visual indicator on buttons** — fetch portfolio titles and mark items already in portfolio with a different icon/style (e.g., green check icon or disabled state with tooltip "Sudah di Portfolio").

## Steps

### 1. Update `useAddToPortfolio` hook
- Before inserting, query `portfolios` table for an existing row with the same `title`.
- If found, show `toast.info('Item ini sudah ada di Portfolio')` and skip the insert.
- If not found, proceed with insert as before.

### 2. Create `usePortfolioTitles` helper
- A lightweight query hook that fetches just the `title` column from `portfolios` table.
- Used by admin pages to check which items are already in portfolio.

### 3. Update admin pages (4 files)
Files: `AdminFreeApps.tsx`, `AdminProducts.tsx`, `AdminCustomGpts.tsx`, `AdminOtherResources.tsx`
- Import `usePortfolioTitles` and get the set of existing titles.
- For each item, check if its title exists in portfolio.
- If yes: change the `FolderPlus` icon to a `Check` icon with green color, disable the button, and add tooltip "Sudah di Portfolio".
- If no: keep current behavior.

## Technical Details
- Duplicate check uses `title` matching (case-sensitive) since that's the field mapped during sync.
- The hook approach keeps it simple without needing a DB unique constraint (which could break other flows).
- No database migration needed.

