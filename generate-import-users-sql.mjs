import fs from 'fs';

let content = fs.readFileSync('query-results-export-2026-09-13_21-09-10.csv', 'utf8').trim();
if (content.startsWith('json_agg')) {
  content = content.replace(/^json_agg\r?\n/, '');
}
if (content.startsWith('"') && content.endsWith('"')) {
  content = content.slice(1, -1).replace(/""/g, '"');
}

const users = JSON.parse(content);

let sql = `-- ========================================================
-- MIGRASI 101 AKUN AUTH.USERS DAN AUTH.IDENTITIES KE SUPABASE BARU
-- Total Akun: ${users.length}
-- ========================================================

-- 1. Pastikan trigger auto-admin aman dari duplicate key
CREATE OR REPLACE FUNCTION public.handle_new_admin_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $trig$
BEGIN
  IF NEW.email = 'jagofeedmediatama@gmail.com' THEN
    INSERT INTO public.user_roles (user_id, role)
    VALUES (NEW.id, 'admin')
    ON CONFLICT (user_id, role) DO NOTHING;
  END IF;
  RETURN NEW;
END;
$trig$;

-- 2. Nonaktifkan trigger sementara selama import massal
DO $$
BEGIN
  SET LOCAL session_replication_role = 'replica';
`;


for (const u of users) {
  const id = u.id;
  const email = (u.email || '').replace(/'/g, "''");
  const encPass = (u.encrypted_password || '').replace(/'/g, "''");
  const emailConfirmedAt = u.email_confirmed_at ? `'${u.email_confirmed_at}'` : 'now()';
  const createdAt = u.created_at ? `'${u.created_at}'` : 'now()';
  const updatedAt = u.updated_at ? `'${u.updated_at}'` : 'now()';
  const rawAppMeta = JSON.stringify(u.raw_app_meta_data || { provider: 'email', providers: ['email'] }).replace(/'/g, "''");
  const rawUserMeta = JSON.stringify(u.raw_user_meta_data || {}).replace(/'/g, "''");

  sql += `
  -- User: ${email}
  DELETE FROM auth.users WHERE id = '${id}' OR email = '${email}';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    '${id}',
    'authenticated',
    'authenticated',
    '${email}',
    '${encPass}',
    ${emailConfirmedAt},
    '${rawAppMeta}'::jsonb,
    '${rawUserMeta}'::jsonb,
    ${createdAt},
    ${updatedAt},
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    '${id}',
    '${id}',
    jsonb_build_object('sub', '${id}', 'email', '${email}'),
    'email',
    '${id}',
    ${createdAt},
    ${createdAt},
    ${updatedAt}
  ) ON CONFLICT (provider, provider_id) DO NOTHING;
`;

}

sql += `
END $$;
`;

fs.writeFileSync('import-users.sql', sql, 'utf8');
console.log(`Berhasil membuat import-users.sql untuk ${users.length} akun!`);
console.log(`Ukuran file: ${(fs.statSync('import-users.sql').size / 1024).toFixed(2)} KB`);
