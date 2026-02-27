import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;

    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const token = authHeader.replace("Bearer ", "");
    const { data: claimsData, error: claimsError } = await userClient.auth.getClaims(token);
    if (claimsError || !claimsData?.claims) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const userId = claimsData.claims.sub;
    const adminClient = createClient(supabaseUrl, supabaseServiceKey);
    const { data: isAdmin } = await adminClient.rpc("is_admin", { user_id: userId });

    if (!isAdmin) {
      return new Response(JSON.stringify({ error: "Forbidden" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // GET: List members or LMS students
    if (req.method === "GET") {
      const url = new URL(req.url);
      const type = url.searchParams.get("type");

      const { data: authUsers, error: authError } = await adminClient.auth.admin.listUsers({ perPage: 1000 });
      if (authError) throw authError;

      const emailMap = new Map<string, string>();
      for (const u of authUsers.users) {
        emailMap.set(u.id, u.email || "");
      }

      if (type === "lms") {
        const { data: students, error: studentsError } = await adminClient
          .from("lms_students")
          .select("*")
          .order("created_at", { ascending: false });
        if (studentsError) throw studentsError;

        const studentsWithEmail = (students || []).map((s: any) => ({
          ...s,
          email: emailMap.get(s.user_id) || "",
        }));

        return new Response(JSON.stringify(studentsWithEmail), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // Default: member_profiles
      const { data: profiles, error: profilesError } = await adminClient
        .from("member_profiles")
        .select("*")
        .order("created_at", { ascending: false });
      if (profilesError) throw profilesError;

      const membersWithEmail = (profiles || []).map((p: any) => ({
        ...p,
        email: emailMap.get(p.user_id) || "",
      }));

      return new Response(JSON.stringify(membersWithEmail), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // POST: Multiple actions
    if (req.method === "POST") {
      const body = await req.json();
      const { action } = body;

      // --- RESET PASSWORD ---
      if (action === "reset-password") {
        const { user_id: targetUserId, new_password } = body;
        if (!targetUserId || !new_password) {
          return new Response(JSON.stringify({ error: "Invalid request" }), {
            status: 400,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
        if (typeof new_password !== "string" || new_password.length < 6) {
          return new Response(JSON.stringify({ error: "Password minimal 6 karakter" }), {
            status: 400,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
        const { error: updateError } = await adminClient.auth.admin.updateUserById(targetUserId, {
          password: new_password,
        });
        if (updateError) throw updateError;
        return new Response(JSON.stringify({ success: true }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // --- CREATE MEMBER ---
      if (action === "create-member") {
        const { email, password, full_name, whatsapp } = body;
        if (!email || !password || !full_name) {
          return new Response(JSON.stringify({ error: "Email, password, dan nama wajib diisi" }), {
            status: 400,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
        if (password.length < 6) {
          return new Response(JSON.stringify({ error: "Password minimal 6 karakter" }), {
            status: 400,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }

        const { data: newUser, error: createError } = await adminClient.auth.admin.createUser({
          email,
          password,
          email_confirm: true,
          user_metadata: { full_name, whatsapp: whatsapp || null },
        });
        if (createError) throw createError;

        if (newUser.user && whatsapp) {
          await adminClient
            .from("member_profiles")
            .update({ whatsapp, full_name })
            .eq("user_id", newUser.user.id);
        }

        return new Response(JSON.stringify({ success: true, user_id: newUser.user.id }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // --- DELETE MEMBER ---
      if (action === "delete-member") {
        const { user_id: targetUserId } = body;
        if (!targetUserId) {
          return new Response(JSON.stringify({ error: "user_id wajib diisi" }), {
            status: 400,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
        await adminClient.from("member_profiles").delete().eq("user_id", targetUserId);
        const { error: deleteError } = await adminClient.auth.admin.deleteUser(targetUserId);
        if (deleteError) throw deleteError;

        return new Response(JSON.stringify({ success: true }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // --- CREATE LMS STUDENT ---
      if (action === "create-lms-student") {
        const { email, password, full_name, whatsapp } = body;
        if (!email || !password || !full_name) {
          return new Response(JSON.stringify({ error: "Email, password, dan nama wajib diisi" }), {
            status: 400,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
        if (password.length < 6) {
          return new Response(JSON.stringify({ error: "Password minimal 6 karakter" }), {
            status: 400,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }

        const { data: newUser, error: createError } = await adminClient.auth.admin.createUser({
          email,
          password,
          email_confirm: true,
        });
        if (createError) throw createError;

        const { error: profileError } = await adminClient
          .from("lms_students")
          .insert({ user_id: newUser.user.id, full_name, whatsapp: whatsapp || null });
        if (profileError) throw profileError;

        return new Response(JSON.stringify({ success: true, user_id: newUser.user.id }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // --- DELETE LMS STUDENT ---
      if (action === "delete-lms-student") {
        const { user_id: targetUserId } = body;
        if (!targetUserId) {
          return new Response(JSON.stringify({ error: "user_id wajib diisi" }), {
            status: 400,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }

        await adminClient.from("lms_students").delete().eq("user_id", targetUserId);

        // Only delete auth user if they don't have a member_profiles row either
        const { data: memberProfile } = await adminClient
          .from("member_profiles")
          .select("id")
          .eq("user_id", targetUserId)
          .maybeSingle();

        if (!memberProfile) {
          const { error: deleteError } = await adminClient.auth.admin.deleteUser(targetUserId);
          if (deleteError) throw deleteError;
        }

        return new Response(JSON.stringify({ success: true }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      return new Response(JSON.stringify({ error: "Unknown action" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
