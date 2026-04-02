

# Fix: Mobile Responsiveness for Admin Bonus & Bank Prompt

## Problem
The Admin Bonus pages use `<Table>` components that cause horizontal scrolling on mobile. The Bank Prompt page has extra padding (`p-6`) inside the AdminLayout which already provides padding.

## Changes

### 1. `src/components/admin/bonus/AdminBonusGlobal.tsx`
- Replace `<Table>` with mobile-friendly **vertical card pattern** (same pattern as AdminPrompts categories)
- Each bonus rendered as a card with stacked info + action buttons

### 2. `src/components/admin/bonus/AdminBonusBundles.tsx`
- Replace Items `<Table>` with card layout
- Replace Members `<Table>` with card layout  
- Fix member section buttons wrapping: stack "Import Bulk" and "Tambah Member" on mobile using `flex-wrap`

### 3. `src/pages/AdminPrompts.tsx`
- Remove redundant `p-6` wrapper and duplicate `h1` (AdminLayout already provides title and padding)

## Pattern Used
Same mobile-first card pattern from existing admin pages:
```tsx
<div className="border rounded-lg p-3 flex flex-col gap-2">
  <div className="min-w-0">...info...</div>
  <div className="flex gap-1 shrink-0">...actions...</div>
</div>
```

No database or routing changes needed.

