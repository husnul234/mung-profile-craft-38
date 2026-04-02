

# Fix: "Gagal Load Member" in Tambah Member Dialog

## Problem
The `allMembersQuery` in `AdminBonusBundles.tsx` uses `supabase.functions.invoke()` which sends a **POST** request by default. But the edge function `admin-manage-members` lists members in its **GET** handler. The POST handler expects an `action` field, finds none, and returns "Unknown action" (500).

## Solution
Change the fetch call to use `fetch()` with `GET` method, matching the working pattern already used in `AdminMembers.tsx`.

## File Changes

### `src/components/admin/bonus/AdminBonusBundles.tsx`
Replace `supabase.functions.invoke(...)` with a direct `fetch` GET request:

```typescript
const allMembersQuery = useQuery({
  queryKey: ['all-member-profiles-with-email'],
  queryFn: async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) throw new Error('Not authenticated');
    const res = await fetch(
      `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/admin-manage-members`,
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${session.access_token}`,
          apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
        },
      }
    );
    if (!res.ok) throw new Error('Gagal load member');
    return await res.json();
  },
  enabled: memberDialogOpen,
});
```

No other files or database changes needed.

