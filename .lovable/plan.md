

# Fix: Member Menu Responsiveness, Sidebar, & Bonus Display

## 3 Issues to Fix

### 1. Member menu not responsive on mobile → Move to sidebar
The current header has 3 nav buttons + TierBadge in a horizontal row that overflows on 360px screens (visible in screenshot — text gets cut off).

**Solution**: Replace horizontal nav buttons with a hamburger menu that opens a `Sheet` sidebar (same pattern as AdminSidebar). Keep a compact header with just the title, hamburger button, and logout.

**File**: `src/components/member/MemberLayout.tsx`
- Add `Menu` icon button (mobile) that opens a `Sheet` from the left
- Sheet contains: user info, TierBadge, and nav links (Member Area, Affiliate, Bonus)
- Desktop: show nav links inline in header (hidden on mobile)
- Mobile: show hamburger + page title only

### 2. Bundle bonus items missing discount code (e.g. "WEBPRO100")
In `MemberBonus.tsx`, `renderBundleItemCard` line 122 has condition:
```
{item.discount_code && !isFree && (...)}
```
When `discount_percent = 100` (GRATIS), `isFree = true` → code is hidden even though admin entered "WEBPRO100".

**Fix**: Show discount code whenever it exists, regardless of free/paid status:
```
{item.discount_code && (...)}
```
Same fix needed in `renderBonusCard` (line 75) for global bonuses.

**File**: `src/pages/MemberBonus.tsx` — Remove `!isFree` condition from both card renderers.

### 3. Bundle bonus link points to preview URL instead of purchase URL
In `useBonusBundles.ts` line 300, for apps:
```
original_link: a.url  // This is the preview/app URL
```
Should be `a.access_url` (the purchase/buy link). Same issue in `useMemberBonuses.ts` line 73.

The card then uses: `const link = item.custom_link || item.original_link || '#'`

**Fix in 2 files**:
- `src/hooks/useBonusBundles.ts` line 300: Change `a.url` → `a.access_url || a.url`
- `src/hooks/useMemberBonuses.ts` line 73: Change `app?.url` → `app?.access_url || app?.url`

This ensures the link goes to the purchase page when available, falling back to the app URL.

## Summary of File Changes

| File | Change |
|------|--------|
| `src/components/member/MemberLayout.tsx` | Add Sheet sidebar for mobile nav |
| `src/pages/MemberBonus.tsx` | Remove `!isFree` from discount code display condition |
| `src/hooks/useBonusBundles.ts` | Use `access_url` instead of `url` for apps |
| `src/hooks/useMemberBonuses.ts` | Use `access_url` instead of `url` for apps |

