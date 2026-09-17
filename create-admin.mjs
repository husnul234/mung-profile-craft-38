import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://vcdetvaxofphwdcsecos.supabase.co';
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZjZGV0dmF4b2ZwaHdkY3NlY29zIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4OTMwMTAyMSwiZXhwIjoyMTA0ODc3MDIxfQ.nZd4zcLOtQ0N3ZDcxaVB1wfKAcodPY9ksPw2Yi1jI1I';

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const email = process.argv[2] || 'jagofeedmediatama@gmail.com';
const password = process.argv[3];
const PRESERVED_ADMIN_ID = '7d99ee1a-886f-45de-a732-e790676a4795';

if (!password) {
  console.log('Cara pakai:');
  console.log('  node create-admin.mjs <password_baru>');
  console.log('  atau: node create-admin.mjs <email> <password>');
  console.log('\nContoh: node create-admin.mjs PasswordAdmin123');
  process.exit(1);
}

const targetEmail = process.argv[3] ? email : 'jagofeedmediatama@gmail.com';
const targetPassword = process.argv[3] ? password : process.argv[2];

async function run() {
  console.log(`Menyiapkan akun admin: ${targetEmail}...`);

  // 1. Cek apakah user sudah ada
  const { data: { users }, error: listErr } = await supabase.auth.admin.listUsers();
  if (listErr) throw listErr;

  const existing = users.find(u => u.email?.toLowerCase() === targetEmail.toLowerCase());
  let userId;

  if (existing) {
    console.log(`User ${targetEmail} sudah ada. Memperbarui password...`);
    const { data: updated, error: updateErr } = await supabase.auth.admin.updateUserById(existing.id, {
      password: targetPassword,
      email_confirm: true,
    });
    if (updateErr) throw updateErr;
    userId = updated.user.id;
    console.log('Password berhasil diperbarui.');
  } else {
    console.log(`Mendaftarkan user baru ${targetEmail} ke Supabase Auth...`);
    const { data: created, error: createErr } = await supabase.auth.admin.createUser({
      id: PRESERVED_ADMIN_ID,
      email: targetEmail,
      password: targetPassword,
      email_confirm: true,
      user_metadata: { full_name: 'Super Admin' },
    });
    if (createErr) {
      // Fallback tanpa ID jika ID conflict
      const { data: fallbackCreated, error: fallbackErr } = await supabase.auth.admin.createUser({
        email: targetEmail,
        password: targetPassword,
        email_confirm: true,
        user_metadata: { full_name: 'Super Admin' },
      });
      if (fallbackErr) throw fallbackErr;
      userId = fallbackCreated.user.id;
    } else {
      userId = created.user.id;
    }
    console.log('User Auth berhasil dibuat! User ID:', userId);
  }

  // 2. Berikan role 'admin' di public.user_roles
  console.log('Memverifikasi role admin di tabel user_roles...');
  const { data: existingRole, error: roleCheckErr } = await supabase
    .from('user_roles')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();

  if (roleCheckErr) console.warn('Peringatan role check:', roleCheckErr.message);

  if (!existingRole) {
    const { error: insertRoleErr } = await supabase
      .from('user_roles')
      .insert({ user_id: userId, role: 'admin' });
    if (insertRoleErr) throw insertRoleErr;
    console.log(`Role 'admin' berhasil diberikan ke ${targetEmail}!`);
  } else if (existingRole.role !== 'admin') {
    const { error: updateRoleErr } = await supabase
      .from('user_roles')
      .update({ role: 'admin' })
      .eq('user_id', userId);
    if (updateRoleErr) throw updateRoleErr;
    console.log(`Role berhasil diperbarui menjadi 'admin'!`);
  } else {
    console.log(`Role 'admin' sudah aktif untuk akun ini.`);
  }

  console.log('\n=============================================');
  console.log('AKUN ADMIN SIAP DIGUNAKAN!');
  console.log(`Email    : ${targetEmail}`);
  console.log(`Password : ${targetPassword}`);
  console.log('Status   : Email Terkonfirmasi (Active Admin)');
  console.log('=============================================');
  console.log('Silakan coba login kembali di: http://localhost:8081');
}

run().catch(err => {
  console.error('Error:', err.message || err);
  process.exit(1);
});
