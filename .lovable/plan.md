

# Fix: RLS Policy Missing on `bonus_bundles`

## Problem
Error: "new row violates row-level security policy for table bonus_bundles"

The migration created the `bonus_bundles` table but forgot to add the admin ALL policy. Only a member SELECT policy exists.

## Solution
Add a single migration with the missing admin policy:

```sql
CREATE POLICY "Admins can do everything on bonus_bundles"
  ON public.bonus_bundles FOR ALL
  USING (public.is_admin(auth.uid()));
```

## Files Changed
- **New migration SQL** — adds the missing admin ALL policy on `bonus_bundles`

No code changes needed — the hooks and UI are already correct.

