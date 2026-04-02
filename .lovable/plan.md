

# Hide Contest from Member Dashboard

## Problem
Admin wants the ability to hide a specific contest from the member affiliate dashboard without fully deactivating it (keeping it manageable in admin).

## Approach
Add a `show_in_member` boolean column to `affiliate_contests` table and wire it up in admin UI and member queries.

## Steps

### 1. Database Migration
Add column `show_in_member` (boolean, default `true`) to `affiliate_contests` table.

### 2. Admin UI — Add Toggle per Contest
In `AdminAffiliateContests.tsx`:
- Add an eye/eye-off toggle button in the action column (or a switch in the form) to toggle `show_in_member`
- Quick inline toggle: clicking the eye icon toggles visibility without opening the edit dialog

### 3. Member Queries — Filter by `show_in_member`
In `useAffiliateContests.ts`:
- Update `useActiveContests` and `useRecentContests` to add `.eq('show_in_member', true)` filter so hidden contests don't appear on the member dashboard

### 4. Admin Form
- Add `show_in_member` switch in the create/edit contest form dialog so it can be set during creation/editing too

## Technical Details
- New column: `ALTER TABLE affiliate_contests ADD COLUMN show_in_member boolean NOT NULL DEFAULT true;`
- Files modified: `useAffiliateContests.ts`, `AdminAffiliateContests.tsx`
- No RLS changes needed — existing policies already cover the column

