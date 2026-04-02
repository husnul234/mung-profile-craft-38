import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { corsHeaders } from "https://esm.sh/@supabase/supabase-js@2/cors";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Verify admin
    const anonClient = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } }
    );

    const { data: claims, error: claimsErr } = await anonClient.auth.getClaims(
      authHeader.replace("Bearer ", "")
    );
    if (claimsErr || !claims?.claims?.sub) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const userId = claims.claims.sub as string;

    // Use service role to check admin and query auth.users
    const serviceClient = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const { data: isAdmin } = await serviceClient.rpc("is_admin", { user_id: userId });
    if (!isAdmin) {
      return new Response(JSON.stringify({ error: "Forbidden" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = await req.json();
    const { bundle_id, emails } = body;

    if (!bundle_id || !Array.isArray(emails) || emails.length === 0) {
      return new Response(
        JSON.stringify({ error: "bundle_id and emails[] required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Clean emails
    const cleanEmails = emails
      .map((e: string) => e.trim().toLowerCase())
      .filter((e: string) => e.length > 0);

    // Find auth users by email
    const matchedMembers: { member_id: string; email: string }[] = [];
    const notFound: string[] = [];

    for (const email of cleanEmails) {
      // Get user by email via admin API
      const { data: usersData } = await serviceClient.auth.admin.listUsers({
        page: 1,
        perPage: 1,
      });

      // Unfortunately listUsers doesn't filter by email, so we use a different approach
      // Query member_profiles joined with auth.users via SQL
    }

    // Better approach: use a single query
    const { data: memberData, error: memberErr } = await serviceClient
      .from("member_profiles")
      .select("id, user_id, full_name");

    if (memberErr) throw memberErr;

    // Get all auth users to match emails
    const allUserIds = memberData.map((m: any) => m.user_id);
    
    // Batch fetch users - use listUsers with pagination
    const userEmailMap = new Map<string, string>(); // user_id -> email
    let page = 1;
    const perPage = 1000;
    while (true) {
      const { data: { users }, error: listErr } = await serviceClient.auth.admin.listUsers({
        page,
        perPage,
      });
      if (listErr) throw listErr;
      for (const u of users) {
        if (u.email) userEmailMap.set(u.id, u.email.toLowerCase());
      }
      if (users.length < perPage) break;
      page++;
    }

    // Map email -> member_profile.id
    const emailToMemberId = new Map<string, { id: string; name: string }>();
    for (const mp of memberData) {
      const email = userEmailMap.get(mp.user_id);
      if (email) {
        emailToMemberId.set(email, { id: mp.id, name: mp.full_name });
      }
    }

    const toInsert: { bundle_id: string; member_id: string }[] = [];
    const matched: { email: string; name: string }[] = [];

    for (const email of cleanEmails) {
      const member = emailToMemberId.get(email);
      if (member) {
        toInsert.push({ bundle_id, member_id: member.id });
        matched.push({ email, name: member.name });
      } else {
        notFound.push(email);
      }
    }

    let inserted = 0;
    let duplicates = 0;

    if (toInsert.length > 0) {
      const { data: insertData, error: insertErr } = await serviceClient
        .from("bonus_bundle_members")
        .upsert(toInsert, { onConflict: "bundle_id,member_id", ignoreDuplicates: true })
        .select();

      if (insertErr) throw insertErr;
      inserted = insertData?.length || 0;
      duplicates = toInsert.length - inserted;
    }

    return new Response(
      JSON.stringify({
        inserted,
        duplicates,
        matched,
        not_found: notFound,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err: any) {
    return new Response(
      JSON.stringify({ error: err.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
