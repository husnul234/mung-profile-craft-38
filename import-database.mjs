import fs from 'fs';
import path from 'path';

// ============================================================================
// DATABASE IMPORTER / RESTORE SCRIPT FOR SUPABASE
// ============================================================================
// Mengimpor seluruh data dari file database-export JSON ke instance Supabase baru
// ============================================================================

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://vcdetvaxofphwdcsecos.supabase.co';
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZjZGV0dmF4b2ZwaHdkY3NlY29zIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4OTMwMTAyMSwiZXhwIjoyMTA0ODc3MDIxfQ.nZd4zcLOtQ0N3ZDcxaVB1wfKAcodPY9ksPw2Yi1jI1I';

const BACKUP_FILE = process.argv[2] || 'database-export-2026-09-13.json';

// Urutan import yang memprioritaskan tabel induk sebelum tabel anak
const TABLE_ORDER = [
  'profiles_config',
  'layout_preferences',
  'section_passwords',
  'social_proof_settings',
  'tools',
  'tutorials',
  'free_apps',
  'free_resources',
  'gemini_api_keys',
  'html_page_tier_limits',
  'announcements',
  'content_blocks',
  'custom_gpts',
  'other_resources',
  'portfolios',
  'service_items',
  'workshop_items',
  'workshops',
  'prompt_categories',
  'prompts',
  'prompt_payloads',
  'claude_skills',
  'auto_prompt_topics',
  'auto_prompt_logs',
  'lms_courses',
  'lms_modules',
  'lms_lessons',
  'subscription_plans',
  'bonus_bundles',
  'bonus_bundle_items',
  'bonus_text_contents',
  'promo_materials',
  'promo_material_files',
  'products',
  'product_commissions',
  'private_class_programs',
  'private_class_program_materials',
  // User/Member related tables
  'user_roles',
  'member_profiles',
  'member_html_pages',
  'member_bonuses',
  'bonus_bundle_members',
  'lms_enrollments',
  'private_class_enrollments',
  'private_class_slots',
  'private_class_slot_materials',
  'private_class_assignments',
  'private_class_submissions',
  'private_class_assignment_reviews',
  'subscription_legacy_grants',
  'subscription_transactions',
  'affiliate_profiles',
  'affiliate_settings',
  'affiliate_contests',
  'affiliate_contest_products',
  'affiliate_conversions',
  'affiliate_external_links',
  'affiliate_payouts',
  'affiliate_clicks',
  // Analytics
  'analytics_clicks',
  'analytics_time_spent',
  'analytics_views',
];

async function importTableViaRpc(table, rows) {
  const BATCH_SIZE = 500;
  let inserted = 0;

  for (let i = 0; i < rows.length; i += BATCH_SIZE) {
    const chunk = rows.slice(i, i + BATCH_SIZE);
    const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/import_table_data`, {
      method: 'POST',
      headers: {
        'apikey': SERVICE_ROLE_KEY,
        'Authorization': `Bearer ${SERVICE_ROLE_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        p_table: table,
        p_rows: chunk,
      }),
    });

    if (!res.ok) {
      const err = await res.text();
      throw new Error(err);
    }
    const count = await res.json();
    inserted += (typeof count === 'number' ? count : chunk.length);
  }
  return inserted;
}

async function importTableViaRest(table, rows) {
  const BATCH_SIZE = 500;
  let inserted = 0;

  for (let i = 0; i < rows.length; i += BATCH_SIZE) {
    const chunk = rows.slice(i, i + BATCH_SIZE);
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}`, {
      method: 'POST',
      headers: {
        'apikey': SERVICE_ROLE_KEY,
        'Authorization': `Bearer ${SERVICE_ROLE_KEY}`,
        'Content-Type': 'application/json',
        'Prefer': 'resolution=ignore-duplicates',
      },
      body: JSON.stringify(chunk),
    });

    if (!res.ok) {
      const err = await res.text();
      throw new Error(err);
    }
    inserted += chunk.length;
  }
  return inserted;
}

async function main() {
  console.log('====================================================');
  console.log('       SUPABASE DATABASE RESTORE / IMPORTER        ');
  console.log('====================================================');
  console.log(`Target Supabase: ${SUPABASE_URL}`);
  console.log(`File Backup    : ${BACKUP_FILE}`);

  if (!fs.existsSync(BACKUP_FILE)) {
    console.error(`ERROR: File backup ${BACKUP_FILE} tidak ditemukan!`);
    process.exit(1);
  }

  const fileData = JSON.parse(fs.readFileSync(BACKUP_FILE, 'utf8'));
  const tablesData = fileData.data || fileData;

  // Cek apakah helper RPC import_table_data tersedia
  let useRpc = true;
  try {
    const rpcCheck = await fetch(`${SUPABASE_URL}/rest/v1/rpc/import_table_data`, {
      method: 'POST',
      headers: {
        'apikey': SERVICE_ROLE_KEY,
        'Authorization': `Bearer ${SERVICE_ROLE_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ p_table: 'tools', p_rows: [] }),
    });
    if (!rpcCheck.ok) {
      useRpc = false;
    }
  } catch {
    useRpc = false;
  }

  console.log(`Metode Import  : ${useRpc ? 'RPC import_table_data (Super Cepat + Bypass FK)' : 'Direct REST Upsert'}`);
  if (!useRpc) {
    console.log('CATATAN: Pastikan Anda sudah menjalankan combined_schema.sql di SQL Editor Supabase!');
  }
  console.log('----------------------------------------------------\n');

  // Susun urutan tabel
  const allTables = Object.keys(tablesData);
  const sortedTables = [
    ...TABLE_ORDER.filter(t => allTables.includes(t)),
    ...allTables.filter(t => !TABLE_ORDER.includes(t)),
  ];

  let totalRows = 0;
  let totalSuccessTables = 0;
  let skippedEmpty = 0;
  const errors = [];

  for (let i = 0; i < sortedTables.length; i++) {
    const table = sortedTables[i];
    const rows = tablesData[table] || [];
    const progress = `[${String(i + 1).padStart(2, ' ')}/${sortedTables.length}]`;

    if (!Array.isArray(rows) || rows.length === 0) {
      skippedEmpty++;
      continue;
    }

    process.stdout.write(`${progress} Mengimpor ${table} (${rows.length} baris)... `);

    try {
      if (useRpc) {
        await importTableViaRpc(table, rows);
      } else {
        await importTableViaRest(table, rows);
      }
      console.log('BERHASIL!');
      totalRows += rows.length;
      totalSuccessTables++;
    } catch (err) {
      console.log(`GAGAL (${err.message.slice(0, 100)})`);
      errors.push({ table, error: err.message });
    }
  }

  console.log('\n====================================================');
  console.log('PROSES RESTORE SELESAI!');
  console.log(`- Tabel berhasil diimpor: ${totalSuccessTables}`);
  console.log(`- Tabel kosong (dilewati): ${skippedEmpty}`);
  console.log(`- Tabel gagal           : ${errors.length}`);
  console.log(`- Total data masuk      : ${totalRows.toLocaleString()} baris`);
  if (errors.length > 0) {
    console.log('\nRincian error:');
    errors.forEach(e => console.log(`  - ${e.table}: ${e.error.slice(0, 120)}`));
  }
  console.log('====================================================');
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
