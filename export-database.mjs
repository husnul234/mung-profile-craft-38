import fs from 'fs';
import path from 'path';

// ============================================================================
// LOVABLE / SUPABASE ALL DATABASE EXPORTER
// ============================================================================
// Cara pakai:
// 1. Opsi Terbaik (100% Lengkap bypass RLS):
//    node export-database.mjs <SERVICE_ROLE_KEY>
//    atau isi SUPABASE_SERVICE_ROLE_KEY di .env
//
// 2. Opsi Login Admin:
//    node export-database.mjs --login admin@email.com password123
//
// 3. Opsi Anon / Publik:
//    node export-database.mjs
// ============================================================================

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://tllqjlxuzdrmgxrjaxnq.supabase.co';

const ANON_KEY = process.env.SUPABASE_PUBLISHABLE_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRsbHFqbHh1emRybWd4cmpheG5xIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM1ODY2MjIsImV4cCI6MjA3OTE2MjYyMn0.gmc9kcHNf_eM4bQLTmzjaTAqGJX-qVNLQPt3zZ_caKI';

// Daftar 62 Tabel Database Lovable Anda
const TABLES = [
  'affiliate_clicks',
  'affiliate_contest_products',
  'affiliate_contests',
  'affiliate_conversions',
  'affiliate_external_links',
  'affiliate_payouts',
  'affiliate_profiles',
  'affiliate_settings',
  'analytics_clicks',
  'analytics_time_spent',
  'analytics_views',
  'announcements',
  'auto_prompt_logs',
  'auto_prompt_topics',
  'bonus_bundle_items',
  'bonus_bundle_members',
  'bonus_bundles',
  'bonus_text_contents',
  'claude_skills',
  'content_blocks',
  'custom_gpts',
  'free_apps',
  'free_resources',
  'gemini_api_keys',
  'html_page_tier_limits',
  'layout_preferences',
  'lms_courses',
  'lms_enrollments',
  'lms_lessons',
  'lms_modules',
  'member_bonuses',
  'member_html_pages',
  'member_profiles',
  'other_resources',
  'portfolios',
  'private_class_assignment_reviews',
  'private_class_assignments',
  'private_class_enrollments',
  'private_class_program_materials',
  'private_class_programs',
  'private_class_slot_materials',
  'private_class_slots',
  'private_class_submissions',
  'product_commissions',
  'products',
  'profiles_config',
  'promo_material_files',
  'promo_materials',
  'prompt_categories',
  'prompt_payloads',
  'prompts',
  'section_passwords',
  'service_items',
  'social_proof_settings',
  'subscription_legacy_grants',
  'subscription_plans',
  'subscription_transactions',
  'tools',
  'tutorials',
  'user_roles',
  'workshop_items',
  'workshops',
];

// Helper: Konversi Array Object ke format CSV standar RFC 4180
function jsonToCsv(rows) {
  if (!rows || rows.length === 0) return '';
  const headersSet = new Set();
  rows.forEach(row => {
    Object.keys(row).forEach(k => headersSet.add(k));
  });
  const headers = Array.from(headersSet);

  const escapeCell = (val) => {
    if (val === null || val === undefined) return '';
    let str = typeof val === 'object' ? JSON.stringify(val) : String(val);
    if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
      str = '"' + str.replace(/"/g, '""') + '"';
    }
    return str;
  };

  const csvLines = [headers.map(escapeCell).join(',')];
  for (const row of rows) {
    const line = headers.map(h => escapeCell(row[h])).join(',');
    csvLines.push(line);
  }
  return csvLines.join('\r\n');
}

// Helper: Fetch tabel dengan auto-pagination (1000 baris per batch sampai selesai)
async function fetchAllRows(tableName, apiKey, authToken) {
  const allRows = [];
  const pageSize = 1000;
  let from = 0;
  let totalRows = null;

  while (true) {
    const to = from + pageSize - 1;
    const url = `${SUPABASE_URL}/rest/v1/${tableName}?select=*`;

    const headers = {
      'apikey': apiKey,
      'Authorization': `Bearer ${authToken}`,
      'Range': `${from}-${to}`,
      'Range-Unit': 'items',
      'Prefer': 'count=exact',
    };

    const res = await fetch(url, { headers });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`HTTP ${res.status}: ${errText}`);
    }

    const contentRange = res.headers.get('content-range');
    if (contentRange && totalRows === null) {
      const parts = contentRange.split('/');
      if (parts[1] && parts[1] !== '*') {
        totalRows = parseInt(parts[1], 10);
      }
    }

    const data = await res.json();
    if (!Array.isArray(data) || data.length === 0) {
      break;
    }

    allRows.push(...data);
    from += data.length;

    // Batas selesai jika data kurang dari batch atau sudah mencapai total
    if (data.length < pageSize || (totalRows !== null && allRows.length >= totalRows)) {
      break;
    }
  }

  return { rows: allRows, total: totalRows ?? allRows.length };
}

async function loginAdmin(email, password) {
  console.log(`Mencoba login sebagai: ${email}...`);
  const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'apikey': ANON_KEY,
    },
    body: JSON.stringify({ email, password }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(`Gagal login: ${data.error_description || data.message || res.statusText}`);
  }
  console.log(`Login berhasil! User ID: ${data.user?.id}`);
  return data.access_token;
}

async function main() {
  const args = process.argv.slice(2);
  let apiKey = ANON_KEY;
  let authToken = ANON_KEY;
  let modeName = 'ANON KEY (Hanya tabel publik)';

  // Cek argumen CLI
  if (args[0] === '--login' && args[1] && args[2]) {
    try {
      const userToken = await loginAdmin(args[1], args[2]);
      authToken = userToken;
      modeName = `LOGGED IN USER (${args[1]})`;
    } catch (err) {
      console.error(err.message);
      process.exit(1);
    }
  } else {
    // Cek apakah ada Service Role Key via argument atau ENV
    const serviceRoleKey = args[0] && !args[0].startsWith('-') 
      ? args[0] 
      : (process.env.SUPABASE_SERVICE_ROLE_KEY || '');

    if (serviceRoleKey) {
      apiKey = serviceRoleKey;
      authToken = serviceRoleKey;
      modeName = 'SERVICE_ROLE KEY (Full Access - RLS Bypassed)';
    }
  }

  console.log('====================================================');
  console.log('       LOVABLE / SUPABASE FULL DATABASE EXPORTER    ');
  console.log('====================================================');
  console.log(`Target URL : ${SUPABASE_URL}`);
  console.log(`Mode Akses : ${modeName}`);
  if (modeName.startsWith('ANON')) {
    console.log('----------------------------------------------------');
    console.log('CATATAN:');
    console.log('Anda menjalankan dengan Anon Key.');
    console.log('Tabel yang memiliki RLS (misal analytics_views, user_roles,');
    console.log('affiliate_conversions, dll) akan mengembalikan 0 baris.');
    console.log('');
    console.log('Untuk download 100% LENGKAP seluruh 62 tabel:');
    console.log('Jalankan: node export-database.mjs <SERVICE_ROLE_KEY>');
    console.log('Atau   : node export-database.mjs --login email password');
    console.log('----------------------------------------------------');
  }
  console.log(`Total tabel yang akan diekspor: ${TABLES.length}`);
  console.log('====================================================\n');

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const outDir = path.resolve(process.cwd(), `backup_database_${timestamp}`);
  const csvDir = path.join(outDir, 'csv');
  const jsonDir = path.join(outDir, 'json');

  fs.mkdirSync(csvDir, { recursive: true });
  fs.mkdirSync(jsonDir, { recursive: true });

  const summary = {
    exportDate: new Date().toISOString(),
    mode: modeName,
    totalTables: TABLES.length,
    results: {},
  };

  let successCount = 0;
  let emptyCount = 0;
  let errorCount = 0;
  let totalRowsDownloaded = 0;

  for (let i = 0; i < TABLES.length; i++) {
    const table = TABLES[i];
    const progress = `[${String(i + 1).padStart(2, ' ')}/${TABLES.length}]`;
    process.stdout.write(`${progress} Mengunduh ${table}... `);

    try {
      const { rows, total } = await fetchAllRows(table, apiKey, authToken);
      
      // Simpan file JSON
      fs.writeFileSync(path.join(jsonDir, `${table}.json`), JSON.stringify(rows, null, 2), 'utf8');
      
      // Simpan file CSV
      const csvContent = jsonToCsv(rows);
      fs.writeFileSync(path.join(csvDir, `${table}.csv`), csvContent, 'utf8');

      summary.results[table] = { status: 'success', rows: rows.length, totalDeclared: total };
      totalRowsDownloaded += rows.length;

      if (rows.length === 0) {
        console.log(`0 baris (kosong atau RLS)`);
        emptyCount++;
      } else {
        console.log(`BERHASIL (${rows.length} baris)`);
        successCount++;
      }
    } catch (err) {
      console.log(`GAGAL (${err.message})`);
      summary.results[table] = { status: 'error', error: err.message };
      errorCount++;
    }
  }

  fs.writeFileSync(path.join(outDir, '_summary.json'), JSON.stringify(summary, null, 2), 'utf8');

  console.log('\n====================================================');
  console.log('PROSES SELESAI!');
  console.log(`- Tabel dengan data : ${successCount}`);
  console.log(`- Tabel kosong / RLS: ${emptyCount}`);
  console.log(`- Tabel error       : ${errorCount}`);
  console.log(`- Total data ditarik: ${totalRowsDownloaded.toLocaleString()} baris`);
  console.log('----------------------------------------------------');
  console.log(`Semua file CSV & JSON berhasil disimpan ke:`);
  console.log(`📁 ${outDir}`);
  console.log(`   ├── csv/   (file CSV untuk masing-masing tabel)`);
  console.log(`   ├── json/  (file JSON untuk masing-masing tabel)`);
  console.log(`   └── _summary.json (laporan ringkasan)`);
  console.log('====================================================');
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
