import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const TABLES = [
  "affiliate_clicks",
  "affiliate_contest_products",
  "affiliate_contests",
  "affiliate_conversions",
  "affiliate_external_links",
  "affiliate_payouts",
  "affiliate_profiles",
  "affiliate_settings",
  "analytics_clicks",
  "analytics_time_spent",
  "analytics_views",
  "announcements",
  "auto_prompt_logs",
  "auto_prompt_topics",
  "bonus_bundle_items",
  "bonus_bundle_members",
  "bonus_bundles",
  "bonus_text_contents",
  "claude_skills",
  "content_blocks",
  "custom_gpts",
  "free_apps",
  "free_resources",
  "gemini_api_keys",
  "html_page_tier_limits",
  "layout_preferences",
  "lms_courses",
  "lms_enrollments",
  "lms_lessons",
  "lms_modules",
  "member_bonuses",
  "member_html_pages",
  "member_profiles",
  "other_resources",
  "portfolios",
  "private_class_assignment_reviews",
  "private_class_assignments",
  "private_class_enrollments",
  "private_class_program_materials",
  "private_class_programs",
  "private_class_slot_materials",
  "private_class_slots",
  "private_class_submissions",
  "product_commissions",
  "products",
  "profiles_config",
  "promo_material_files",
  "promo_materials",
  "prompt_categories",
  "prompt_payloads",
  "prompts",
  "section_passwords",
  "service_items",
  "social_proof_settings",
  "subscription_legacy_grants",
  "subscription_plans",
  "subscription_transactions",
  "tools",
  "tutorials",
  "user_roles",
  "workshop_items",
  "workshops",
];

const PAGE_SIZE = 1000;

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
    const adminClient = createClient(supabaseUrl, supabaseServiceKey);

    const token = authHeader.replace("Bearer ", "");
    const { data: { user: caller }, error: userError } = await adminClient.auth.getUser(token);
    if (userError || !caller) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: isAdmin } = await adminClient.rpc("is_admin", { user_id: caller.id });
    if (!isAdmin) {
      return new Response(JSON.stringify({ error: "Forbidden" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const dump: Record<string, unknown> = {};
    const errors: Record<string, string> = {};
    const counts: Record<string, number> = {};

    for (const table of TABLES) {
      const rows: unknown[] = [];
      let from = 0;
      // paginate to avoid row caps
      while (true) {
        const { data, error } = await adminClient
          .from(table)
          .select("*")
          .range(from, from + PAGE_SIZE - 1);
        if (error) {
          errors[table] = error.message;
          break;
        }
        rows.push(...(data ?? []));
        if (!data || data.length < PAGE_SIZE) break;
        from += PAGE_SIZE;
      }
      dump[table] = rows;
      counts[table] = rows.length;
    }

    const payload = {
      exported_at: new Date().toISOString(),
      exported_by: caller.email ?? caller.id,
      table_count: TABLES.length,
      row_counts: counts,
      errors,
      data: dump,
    };

    const filename = `database-export-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-")}.json`;

    return new Response(JSON.stringify(payload, null, 2), {
      status: 200,
      headers: {
        ...corsHeaders,
        "Content-Type": "application/json",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (e) {
    console.error('[export-all-database error]', e);
    return new Response(JSON.stringify({ error: 'Terjadi kesalahan internal server saat ekspor database.' }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
