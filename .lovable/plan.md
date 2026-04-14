

# Fix Reset Password — Edge Function Auth Bug

## Root Cause
The `admin-manage-members` edge function uses `userClient.auth.getClaims(token)` to verify the caller's identity. **This method does not exist** in the Supabase JS client library. It always returns an error, causing every request (including reset-password) to fail with 401 Unauthorized.

## Fix
Replace `getClaims` with `adminClient.auth.getUser(token)` which is the correct way to extract the user ID from a JWT token in Supabase edge functions.

## Changes

### File: `supabase/functions/admin-manage-members/index.ts`
Replace lines 31-38:
```typescript
// OLD (broken):
const token = authHeader.replace("Bearer ", "");
const { data: claimsData, error: claimsError } = await userClient.auth.getClaims(token);
if (claimsError || !claimsData?.claims) { ... }
const userId = claimsData.claims.sub;

// NEW (working):
const token = authHeader.replace("Bearer ", "");
const { data: { user: caller }, error: userError } = await adminClient.auth.getUser(token);
if (userError || !caller) {
  return new Response(JSON.stringify({ error: "Unauthorized" }), {
    status: 401,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}
const userId = caller.id;
```

Note: Since `adminClient` (service role) is needed for `getUser` to work reliably, we move the `adminClient` creation before this check and remove the now-unnecessary `userClient`.

## Impact
- Fixes reset-password
- Also fixes create-member, delete-member, and all other actions that were silently broken by the same auth check

