
# Fix: Show Email & Multi-Select in "Tambah Member" Dialog

## Problem
1. Dialog only shows `full_name` — no email visible
2. Can only add one member at a time (each click calls addMember individually)

## Solution

### 1. Fetch members with email via edge function
The `member_profiles` table has no email column — email comes from `auth.users`. The existing `admin-manage-members` edge function already returns members with email. Change the `allMembersQuery` to call this edge function instead of querying `member_profiles` directly.

### 2. Show email in each member row
Display email below the name in the dialog list.

### 3. Multi-select with checkboxes
- Add `selectedMemberIds` state (Set)
- Each member row gets a `Checkbox` instead of individual "Tambah" button
- Add a search/filter input at the top of the dialog
- Single "Tambah X Member" button in DialogFooter that bulk-inserts all selected members

## File Changes

### `src/components/admin/bonus/AdminBonusBundles.tsx`
- Change `allMembersQuery` to fetch from edge function (same as AdminMembers)
- Add `selectedMemberIds` state + search filter state
- Replace individual "Tambah" buttons with checkboxes
- Show email below full_name
- Add search input at top of member list
- Add bulk "Tambah" button in footer that loops through selected IDs and calls `addMember`
