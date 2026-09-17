-- ========================================================
-- MIGRASI 101 AKUN AUTH.USERS DAN AUTH.IDENTITIES KE SUPABASE BARU
-- Total Akun: 101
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

  -- User: tahfizmentariilmu@gmail.com
  DELETE FROM auth.users WHERE id = '37dae63f-2825-4b93-9a2c-73a39fc03c51' OR email = 'tahfizmentariilmu@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    '37dae63f-2825-4b93-9a2c-73a39fc03c51',
    'authenticated',
    'authenticated',
    'tahfizmentariilmu@gmail.com',
    '$2a$10$gEaPu0FK6BhA2qoI.S41BOyzIB4LKWbfPTUO44FWqkxXb6611vi9O',
    '2026-02-15T22:50:14.334576+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"tahfizmentariilmu@gmail.com","email_verified":true,"full_name":"Dede Husen Badrudin","phone_verified":false,"sub":"37dae63f-2825-4b93-9a2c-73a39fc03c51","whatsapp":"Tahfiz554"}'::jsonb,
    '2026-02-15T22:50:14.263229+00:00',
    '2026-02-19T02:56:22.893348+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    '37dae63f-2825-4b93-9a2c-73a39fc03c51',
    '37dae63f-2825-4b93-9a2c-73a39fc03c51',
    jsonb_build_object('sub', '37dae63f-2825-4b93-9a2c-73a39fc03c51', 'email', 'tahfizmentariilmu@gmail.com'),
    'email',
    '37dae63f-2825-4b93-9a2c-73a39fc03c51',
    '2026-02-15T22:50:14.263229+00:00',
    '2026-02-15T22:50:14.263229+00:00',
    '2026-02-19T02:56:22.893348+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: ibrahim31@guru.smk.belajar.id
  DELETE FROM auth.users WHERE id = 'b99ecb45-b571-4a0b-853c-875b2d6f06fb' OR email = 'ibrahim31@guru.smk.belajar.id';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    'b99ecb45-b571-4a0b-853c-875b2d6f06fb',
    'authenticated',
    'authenticated',
    'ibrahim31@guru.smk.belajar.id',
    '$2a$10$TE38yxJnG.55XtzrerXKS.nu2cCv61/ni93.OkbZQz1PgEibuJzTO',
    '2026-02-15T13:54:30.226912+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"ibrahim31@guru.smk.belajar.id","email_verified":true,"full_name":"Ibrahim ","phone_verified":false,"sub":"b99ecb45-b571-4a0b-853c-875b2d6f06fb","whatsapp":"081362298715"}'::jsonb,
    '2026-02-15T13:54:30.186056+00:00',
    '2026-08-08T10:44:56.404572+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    'b99ecb45-b571-4a0b-853c-875b2d6f06fb',
    'b99ecb45-b571-4a0b-853c-875b2d6f06fb',
    jsonb_build_object('sub', 'b99ecb45-b571-4a0b-853c-875b2d6f06fb', 'email', 'ibrahim31@guru.smk.belajar.id'),
    'email',
    'b99ecb45-b571-4a0b-853c-875b2d6f06fb',
    '2026-02-15T13:54:30.186056+00:00',
    '2026-02-15T13:54:30.186056+00:00',
    '2026-08-08T10:44:56.404572+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: affantreninet@gmail.com
  DELETE FROM auth.users WHERE id = 'e449f4ad-dbcd-42a6-ad07-83db56c415d7' OR email = 'affantreninet@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    'e449f4ad-dbcd-42a6-ad07-83db56c415d7',
    'authenticated',
    'authenticated',
    'affantreninet@gmail.com',
    '$2a$10$r2GiMESs9Fr6K7bM1LeEfuzElmG8jD7Q5VzYXTZWHsCAm5dCPdpLa',
    '2026-02-15T13:39:51.726157+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"affantreninet@gmail.com","email_verified":true,"full_name":"Muhammad ''Affan ''Abidin","phone_verified":false,"sub":"e449f4ad-dbcd-42a6-ad07-83db56c415d7","whatsapp":"081226278896"}'::jsonb,
    '2026-02-15T13:39:51.68764+00:00',
    '2026-07-17T13:00:43.606627+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    'e449f4ad-dbcd-42a6-ad07-83db56c415d7',
    'e449f4ad-dbcd-42a6-ad07-83db56c415d7',
    jsonb_build_object('sub', 'e449f4ad-dbcd-42a6-ad07-83db56c415d7', 'email', 'affantreninet@gmail.com'),
    'email',
    'e449f4ad-dbcd-42a6-ad07-83db56c415d7',
    '2026-02-15T13:39:51.68764+00:00',
    '2026-02-15T13:39:51.68764+00:00',
    '2026-07-17T13:00:43.606627+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: mochfajrulsyah@gmail.com
  DELETE FROM auth.users WHERE id = 'ee8a190b-5545-4e67-95b4-a67ddc023ef9' OR email = 'mochfajrulsyah@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    'ee8a190b-5545-4e67-95b4-a67ddc023ef9',
    'authenticated',
    'authenticated',
    'mochfajrulsyah@gmail.com',
    '$2a$10$O5/wX0qfUM6fph3.whAFxOdghAjbZhSzqLBkdzGCc7.zQ2rOSZwxy',
    '2026-02-15T14:41:09.506581+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"mochfajrulsyah@gmail.com","email_verified":true,"full_name":"Moch. Fajrulsyah Syihabuddin","phone_verified":false,"sub":"ee8a190b-5545-4e67-95b4-a67ddc023ef9","whatsapp":"081554162467"}'::jsonb,
    '2026-02-15T14:41:09.442843+00:00',
    '2026-08-06T03:16:34.076094+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    'ee8a190b-5545-4e67-95b4-a67ddc023ef9',
    'ee8a190b-5545-4e67-95b4-a67ddc023ef9',
    jsonb_build_object('sub', 'ee8a190b-5545-4e67-95b4-a67ddc023ef9', 'email', 'mochfajrulsyah@gmail.com'),
    'email',
    'ee8a190b-5545-4e67-95b4-a67ddc023ef9',
    '2026-02-15T14:41:09.442843+00:00',
    '2026-02-15T14:41:09.442843+00:00',
    '2026-08-06T03:16:34.076094+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: roichaanazulfaa@gmail.com
  DELETE FROM auth.users WHERE id = 'b9543e9b-57c2-4dfd-acba-1548606e2d53' OR email = 'roichaanazulfaa@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    'b9543e9b-57c2-4dfd-acba-1548606e2d53',
    'authenticated',
    'authenticated',
    'roichaanazulfaa@gmail.com',
    '$2a$10$OWgCNrXz3vrQCFMyAQSmnuQPc5/6.UlcPPc6qHuDH4Uc0RwujP8J.',
    '2026-02-16T04:36:22.219874+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"roichaanazulfaa@gmail.com","email_verified":true,"full_name":"Roichana Zulfa","phone_verified":false,"sub":"b9543e9b-57c2-4dfd-acba-1548606e2d53","whatsapp":"08987195617"}'::jsonb,
    '2026-02-16T04:36:22.11181+00:00',
    '2026-02-23T05:10:27.159972+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    'b9543e9b-57c2-4dfd-acba-1548606e2d53',
    'b9543e9b-57c2-4dfd-acba-1548606e2d53',
    jsonb_build_object('sub', 'b9543e9b-57c2-4dfd-acba-1548606e2d53', 'email', 'roichaanazulfaa@gmail.com'),
    'email',
    'b9543e9b-57c2-4dfd-acba-1548606e2d53',
    '2026-02-16T04:36:22.11181+00:00',
    '2026-02-16T04:36:22.11181+00:00',
    '2026-02-23T05:10:27.159972+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: sahabatdata86@gmail.com
  DELETE FROM auth.users WHERE id = '78cc601c-639f-4d87-9e6c-5b401e7fd884' OR email = 'sahabatdata86@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    '78cc601c-639f-4d87-9e6c-5b401e7fd884',
    'authenticated',
    'authenticated',
    'sahabatdata86@gmail.com',
    '$2a$10$Pxd7VECXGa91ePNOE6MHjuo2jRJuAa1cNhNs4mO0tAsc0w2cmIfUS',
    '2026-02-15T14:19:24.907123+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"sahabatdata86@gmail.com","email_verified":true,"full_name":"Mujianto","phone_verified":false,"sub":"78cc601c-639f-4d87-9e6c-5b401e7fd884","whatsapp":"081350023449"}'::jsonb,
    '2026-02-15T14:19:24.888115+00:00',
    '2026-06-24T00:37:23.369482+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    '78cc601c-639f-4d87-9e6c-5b401e7fd884',
    '78cc601c-639f-4d87-9e6c-5b401e7fd884',
    jsonb_build_object('sub', '78cc601c-639f-4d87-9e6c-5b401e7fd884', 'email', 'sahabatdata86@gmail.com'),
    'email',
    '78cc601c-639f-4d87-9e6c-5b401e7fd884',
    '2026-02-15T14:19:24.888115+00:00',
    '2026-02-15T14:19:24.888115+00:00',
    '2026-06-24T00:37:23.369482+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: mahrsamuksi@gmail.com
  DELETE FROM auth.users WHERE id = '6f059685-6e2a-4e8b-a139-02b9df696bbe' OR email = 'mahrsamuksi@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    '6f059685-6e2a-4e8b-a139-02b9df696bbe',
    'authenticated',
    'authenticated',
    'mahrsamuksi@gmail.com',
    '$2a$10$jQgEqcf0XKAsKCmab9WO8e4wSdaAiTCWMlhje8aDO1lvarsKEQCk6',
    '2026-02-15T13:18:32.231406+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"mahrsamuksi@gmail.com","email_verified":true,"full_name":"Mahrsa","phone_verified":false,"sub":"6f059685-6e2a-4e8b-a139-02b9df696bbe","whatsapp":"085155070428"}'::jsonb,
    '2026-02-15T13:18:32.159922+00:00',
    '2026-04-12T06:45:38.261923+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    '6f059685-6e2a-4e8b-a139-02b9df696bbe',
    '6f059685-6e2a-4e8b-a139-02b9df696bbe',
    jsonb_build_object('sub', '6f059685-6e2a-4e8b-a139-02b9df696bbe', 'email', 'mahrsamuksi@gmail.com'),
    'email',
    '6f059685-6e2a-4e8b-a139-02b9df696bbe',
    '2026-02-15T13:18:32.159922+00:00',
    '2026-02-15T13:18:32.159922+00:00',
    '2026-04-12T06:45:38.261923+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: rahmatalimuddin10@gmail.com
  DELETE FROM auth.users WHERE id = 'd3f1f403-c06a-4b2a-bb9b-2536ea8e8b58' OR email = 'rahmatalimuddin10@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    'd3f1f403-c06a-4b2a-bb9b-2536ea8e8b58',
    'authenticated',
    'authenticated',
    'rahmatalimuddin10@gmail.com',
    '$2a$10$cZbc6t6QR38wmCVpOaIIK.b.eEJCtjibXrbmTwWlSk/OO.X8Lavdm',
    '2026-02-15T13:49:06.053976+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"rahmatalimuddin10@gmail.com","email_verified":true,"full_name":"Rahmat Alimuddin ","phone_verified":false,"sub":"d3f1f403-c06a-4b2a-bb9b-2536ea8e8b58","whatsapp":"082316999396"}'::jsonb,
    '2026-02-15T13:49:06.019134+00:00',
    '2026-08-06T08:59:35.97184+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    'd3f1f403-c06a-4b2a-bb9b-2536ea8e8b58',
    'd3f1f403-c06a-4b2a-bb9b-2536ea8e8b58',
    jsonb_build_object('sub', 'd3f1f403-c06a-4b2a-bb9b-2536ea8e8b58', 'email', 'rahmatalimuddin10@gmail.com'),
    'email',
    'd3f1f403-c06a-4b2a-bb9b-2536ea8e8b58',
    '2026-02-15T13:49:06.019134+00:00',
    '2026-02-15T13:49:06.019134+00:00',
    '2026-08-06T08:59:35.97184+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: bapakeathfar@gmail.com
  DELETE FROM auth.users WHERE id = '0d789221-ec13-4b8f-9c93-c04279638726' OR email = 'bapakeathfar@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    '0d789221-ec13-4b8f-9c93-c04279638726',
    'authenticated',
    'authenticated',
    'bapakeathfar@gmail.com',
    '$2a$10$TlHLhI2l4Jj6INpwijsGYezfljsJJsPpUawB1cIfGNKuzijovDbwK',
    '2026-02-15T11:45:05.47529+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"bapakeathfar@gmail.com","email_verified":true,"full_name":"Mr. Good","phone_verified":false,"sub":"0d789221-ec13-4b8f-9c93-c04279638726","whatsapp":"088228511309"}'::jsonb,
    '2026-02-15T11:45:05.432289+00:00',
    '2026-08-29T07:32:08.795232+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    '0d789221-ec13-4b8f-9c93-c04279638726',
    '0d789221-ec13-4b8f-9c93-c04279638726',
    jsonb_build_object('sub', '0d789221-ec13-4b8f-9c93-c04279638726', 'email', 'bapakeathfar@gmail.com'),
    'email',
    '0d789221-ec13-4b8f-9c93-c04279638726',
    '2026-02-15T11:45:05.432289+00:00',
    '2026-02-15T11:45:05.432289+00:00',
    '2026-08-29T07:32:08.795232+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: taufik31@gmail.com
  DELETE FROM auth.users WHERE id = 'b1ab3341-4915-4371-8cbc-99a7303429ad' OR email = 'taufik31@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    'b1ab3341-4915-4371-8cbc-99a7303429ad',
    'authenticated',
    'authenticated',
    'taufik31@gmail.com',
    '$2a$10$7rHCZpqoKfAN5qBFYuarLOTSZKoD9oUH/LlE70pHGi.3Yzlo.w61C',
    '2026-02-15T13:29:08.533397+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"taufik31@gmail.com","email_verified":true,"full_name":"Taufik Prihanto ","phone_verified":false,"sub":"b1ab3341-4915-4371-8cbc-99a7303429ad","whatsapp":"085743627289"}'::jsonb,
    '2026-02-15T13:29:08.475627+00:00',
    '2026-09-09T20:25:01.258282+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    'b1ab3341-4915-4371-8cbc-99a7303429ad',
    'b1ab3341-4915-4371-8cbc-99a7303429ad',
    jsonb_build_object('sub', 'b1ab3341-4915-4371-8cbc-99a7303429ad', 'email', 'taufik31@gmail.com'),
    'email',
    'b1ab3341-4915-4371-8cbc-99a7303429ad',
    '2026-02-15T13:29:08.475627+00:00',
    '2026-02-15T13:29:08.475627+00:00',
    '2026-09-09T20:25:01.258282+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: ansorihbmd@gmail.com
  DELETE FROM auth.users WHERE id = '4f6ccb8f-cd13-404b-9659-451b09a6e22c' OR email = 'ansorihbmd@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    '4f6ccb8f-cd13-404b-9659-451b09a6e22c',
    'authenticated',
    'authenticated',
    'ansorihbmd@gmail.com',
    '$2a$10$SYapj6BFJWDGZrfq2plmnOnfZ74tTddULvHBVXKZ2O5derxa/DQzG',
    '2026-02-19T05:39:32.955719+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"ansorihbmd@gmail.com","email_verified":true,"full_name":"Ansorih","phone_verified":false,"sub":"4f6ccb8f-cd13-404b-9659-451b09a6e22c","whatsapp":"81575023924"}'::jsonb,
    '2026-02-19T05:39:32.944575+00:00',
    '2026-07-21T11:56:26.372739+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    '4f6ccb8f-cd13-404b-9659-451b09a6e22c',
    '4f6ccb8f-cd13-404b-9659-451b09a6e22c',
    jsonb_build_object('sub', '4f6ccb8f-cd13-404b-9659-451b09a6e22c', 'email', 'ansorihbmd@gmail.com'),
    'email',
    '4f6ccb8f-cd13-404b-9659-451b09a6e22c',
    '2026-02-19T05:39:32.944575+00:00',
    '2026-02-19T05:39:32.944575+00:00',
    '2026-07-21T11:56:26.372739+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: irhass.hasby@gmail.com
  DELETE FROM auth.users WHERE id = '6592a9b9-0afe-4cfe-bcff-1f76c3bfd748' OR email = 'irhass.hasby@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    '6592a9b9-0afe-4cfe-bcff-1f76c3bfd748',
    'authenticated',
    'authenticated',
    'irhass.hasby@gmail.com',
    '$2a$10$T1GFSrma/hi29iev8jAe4Oi/vpYjAKRuMELy4M4VRylejMXFT153C',
    '2026-02-16T07:17:57.182069+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"irhass.hasby@gmail.com","email_verified":true,"full_name":"Irhas Sholihin","phone_verified":false,"sub":"6592a9b9-0afe-4cfe-bcff-1f76c3bfd748","whatsapp":"085231591642"}'::jsonb,
    '2026-02-16T07:17:57.173475+00:00',
    '2026-02-16T10:17:44.586275+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    '6592a9b9-0afe-4cfe-bcff-1f76c3bfd748',
    '6592a9b9-0afe-4cfe-bcff-1f76c3bfd748',
    jsonb_build_object('sub', '6592a9b9-0afe-4cfe-bcff-1f76c3bfd748', 'email', 'irhass.hasby@gmail.com'),
    'email',
    '6592a9b9-0afe-4cfe-bcff-1f76c3bfd748',
    '2026-02-16T07:17:57.173475+00:00',
    '2026-02-16T07:17:57.173475+00:00',
    '2026-02-16T10:17:44.586275+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: nafakhatinnur@gmail.com
  DELETE FROM auth.users WHERE id = 'e1e33450-2de3-4aa0-94ad-8748a3bd5234' OR email = 'nafakhatinnur@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    'e1e33450-2de3-4aa0-94ad-8748a3bd5234',
    'authenticated',
    'authenticated',
    'nafakhatinnur@gmail.com',
    '$2a$10$iCTJ8ahii67P7rU2FIGAyOu/bHtXT59nJ/xukaCUmuXV3HUMCcahm',
    '2026-02-19T01:29:39.375094+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"nafakhatinnur@gmail.com","email_verified":true,"full_name":"Nafakhatin Nur","phone_verified":false,"sub":"e1e33450-2de3-4aa0-94ad-8748a3bd5234","whatsapp":"085733444507"}'::jsonb,
    '2026-02-19T01:29:39.282045+00:00',
    '2026-03-02T08:03:36.81465+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    'e1e33450-2de3-4aa0-94ad-8748a3bd5234',
    'e1e33450-2de3-4aa0-94ad-8748a3bd5234',
    jsonb_build_object('sub', 'e1e33450-2de3-4aa0-94ad-8748a3bd5234', 'email', 'nafakhatinnur@gmail.com'),
    'email',
    'e1e33450-2de3-4aa0-94ad-8748a3bd5234',
    '2026-02-19T01:29:39.282045+00:00',
    '2026-02-19T01:29:39.282045+00:00',
    '2026-03-02T08:03:36.81465+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: rannyfutrianti30@gmail.com
  DELETE FROM auth.users WHERE id = 'c3298028-5006-4baf-ba4a-5b118a7aea1c' OR email = 'rannyfutrianti30@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    'c3298028-5006-4baf-ba4a-5b118a7aea1c',
    'authenticated',
    'authenticated',
    'rannyfutrianti30@gmail.com',
    '$2a$10$jR9h9w8fFOstr3huvlr7UeXgmflVMbAU49GimyLwkftEJC97iRSRi',
    '2026-02-19T02:54:50.942411+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"rannyfutrianti30@gmail.com","email_verified":true,"full_name":"Ranny Futrianti ","phone_verified":false,"sub":"c3298028-5006-4baf-ba4a-5b118a7aea1c","whatsapp":"85268943147"}'::jsonb,
    '2026-02-19T02:54:50.860108+00:00',
    '2026-04-25T10:35:02.902975+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    'c3298028-5006-4baf-ba4a-5b118a7aea1c',
    'c3298028-5006-4baf-ba4a-5b118a7aea1c',
    jsonb_build_object('sub', 'c3298028-5006-4baf-ba4a-5b118a7aea1c', 'email', 'rannyfutrianti30@gmail.com'),
    'email',
    'c3298028-5006-4baf-ba4a-5b118a7aea1c',
    '2026-02-19T02:54:50.860108+00:00',
    '2026-02-19T02:54:50.860108+00:00',
    '2026-04-25T10:35:02.902975+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: dilamakarim@gmail.com
  DELETE FROM auth.users WHERE id = '169b5a42-c5f0-4baf-ad2d-51cdb3c612b9' OR email = 'dilamakarim@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    '169b5a42-c5f0-4baf-ad2d-51cdb3c612b9',
    'authenticated',
    'authenticated',
    'dilamakarim@gmail.com',
    '$2a$10$aYG.JdGqpheROW3dbpI0VeGVfQ0REysXa/PWwKq8n8Du1p8nJfNAm',
    '2026-02-19T00:51:04.373535+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"dilamakarim@gmail.com","email_verified":true,"full_name":"Dila Makarim ","phone_verified":false,"sub":"169b5a42-c5f0-4baf-ad2d-51cdb3c612b9","whatsapp":"082283828187"}'::jsonb,
    '2026-02-19T00:51:04.281525+00:00',
    '2026-04-08T22:45:26.722387+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    '169b5a42-c5f0-4baf-ad2d-51cdb3c612b9',
    '169b5a42-c5f0-4baf-ad2d-51cdb3c612b9',
    jsonb_build_object('sub', '169b5a42-c5f0-4baf-ad2d-51cdb3c612b9', 'email', 'dilamakarim@gmail.com'),
    'email',
    '169b5a42-c5f0-4baf-ad2d-51cdb3c612b9',
    '2026-02-19T00:51:04.281525+00:00',
    '2026-02-19T00:51:04.281525+00:00',
    '2026-04-08T22:45:26.722387+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: qifaut115@gmail.com
  DELETE FROM auth.users WHERE id = '64e76180-bb53-438c-9e29-8ea8759a3505' OR email = 'qifaut115@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    '64e76180-bb53-438c-9e29-8ea8759a3505',
    'authenticated',
    'authenticated',
    'qifaut115@gmail.com',
    '$2a$10$RpoKI9ls9JeipB1JlpgSKOpoq6yXjSaia7JBrQqYHq.CxD5gMWiuG',
    '2026-02-19T03:31:10.060085+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"qifaut115@gmail.com","email_verified":true,"full_name":"Muhammad Taufiq","phone_verified":false,"sub":"64e76180-bb53-438c-9e29-8ea8759a3505","whatsapp":"089630288728"}'::jsonb,
    '2026-02-19T03:31:10.001818+00:00',
    '2026-04-14T12:20:11.536046+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    '64e76180-bb53-438c-9e29-8ea8759a3505',
    '64e76180-bb53-438c-9e29-8ea8759a3505',
    jsonb_build_object('sub', '64e76180-bb53-438c-9e29-8ea8759a3505', 'email', 'qifaut115@gmail.com'),
    'email',
    '64e76180-bb53-438c-9e29-8ea8759a3505',
    '2026-02-19T03:31:10.001818+00:00',
    '2026-02-19T03:31:10.001818+00:00',
    '2026-04-14T12:20:11.536046+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: jarnawi79@gmail.com
  DELETE FROM auth.users WHERE id = '9d3d753e-7be9-4735-9226-de5c154c5d48' OR email = 'jarnawi79@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    '9d3d753e-7be9-4735-9226-de5c154c5d48',
    'authenticated',
    'authenticated',
    'jarnawi79@gmail.com',
    '$2a$10$.xe4RVAMvuG04VmK2wWSvuqNdHWDi8dqi4qHmx0WPLRzxNFvQvCPi',
    '2026-02-16T07:25:52.734194+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"jarnawi79@gmail.com","email_verified":true,"full_name":"Muhammad Jarnawi ","phone_verified":false,"sub":"9d3d753e-7be9-4735-9226-de5c154c5d48","whatsapp":"085166164026"}'::jsonb,
    '2026-02-16T07:25:52.665295+00:00',
    '2026-08-17T06:14:45.635001+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    '9d3d753e-7be9-4735-9226-de5c154c5d48',
    '9d3d753e-7be9-4735-9226-de5c154c5d48',
    jsonb_build_object('sub', '9d3d753e-7be9-4735-9226-de5c154c5d48', 'email', 'jarnawi79@gmail.com'),
    'email',
    '9d3d753e-7be9-4735-9226-de5c154c5d48',
    '2026-02-16T07:25:52.665295+00:00',
    '2026-02-16T07:25:52.665295+00:00',
    '2026-08-17T06:14:45.635001+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: sapawispd@gmail.com
  DELETE FROM auth.users WHERE id = '13f9f5b2-8079-4a3c-9e98-d0cb0f0e712f' OR email = 'sapawispd@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    '13f9f5b2-8079-4a3c-9e98-d0cb0f0e712f',
    'authenticated',
    'authenticated',
    'sapawispd@gmail.com',
    '$2a$10$fsX71O17459L/S7hX7q6ce027NR6NOpchQ.HSBH/4A54xpkUOJZzG',
    '2026-02-19T02:32:12.719997+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"sapawispd@gmail.com","email_verified":true,"full_name":"Sapawi, S.Pd.","phone_verified":false,"sub":"13f9f5b2-8079-4a3c-9e98-d0cb0f0e712f","whatsapp":"081378646601"}'::jsonb,
    '2026-02-19T02:32:12.650001+00:00',
    '2026-08-06T14:16:19.642664+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    '13f9f5b2-8079-4a3c-9e98-d0cb0f0e712f',
    '13f9f5b2-8079-4a3c-9e98-d0cb0f0e712f',
    jsonb_build_object('sub', '13f9f5b2-8079-4a3c-9e98-d0cb0f0e712f', 'email', 'sapawispd@gmail.com'),
    'email',
    '13f9f5b2-8079-4a3c-9e98-d0cb0f0e712f',
    '2026-02-19T02:32:12.650001+00:00',
    '2026-02-19T02:32:12.650001+00:00',
    '2026-08-06T14:16:19.642664+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: herie.bisnis@gmail.com
  DELETE FROM auth.users WHERE id = 'e75f5a41-c347-4e78-b371-d8a925ddc76c' OR email = 'herie.bisnis@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    'e75f5a41-c347-4e78-b371-d8a925ddc76c',
    'authenticated',
    'authenticated',
    'herie.bisnis@gmail.com',
    '$2a$10$yRuUpGDTXCm/aWh0kfYYEuCQP9M7D5BosodYfcf/tNfA3lTqAdu5S',
    '2026-02-19T00:51:56.242341+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"herie.bisnis@gmail.com","email_verified":true,"full_name":"Herie Bachtiar Rifai","phone_verified":false,"sub":"e75f5a41-c347-4e78-b371-d8a925ddc76c","whatsapp":"087774094875"}'::jsonb,
    '2026-02-19T00:51:56.23318+00:00',
    '2026-02-19T08:21:04.81806+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    'e75f5a41-c347-4e78-b371-d8a925ddc76c',
    'e75f5a41-c347-4e78-b371-d8a925ddc76c',
    jsonb_build_object('sub', 'e75f5a41-c347-4e78-b371-d8a925ddc76c', 'email', 'herie.bisnis@gmail.com'),
    'email',
    'e75f5a41-c347-4e78-b371-d8a925ddc76c',
    '2026-02-19T00:51:56.23318+00:00',
    '2026-02-19T00:51:56.23318+00:00',
    '2026-02-19T08:21:04.81806+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: sofyanandi51@guru.smk.belajar.id
  DELETE FROM auth.users WHERE id = '012f27d2-820e-4bd1-ae43-566a2a296bb3' OR email = 'sofyanandi51@guru.smk.belajar.id';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    '012f27d2-820e-4bd1-ae43-566a2a296bb3',
    'authenticated',
    'authenticated',
    'sofyanandi51@guru.smk.belajar.id',
    '$2a$10$e6zeuFtgWsSZ4ZQ.bF2SY.dvuoHGmSHzr8R9aPO7jwVwucIH.itrO',
    '2026-02-16T07:17:33.087574+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"sofyanandi51@guru.smk.belajar.id","email_verified":true,"full_name":"Sofyan Andi","phone_verified":false,"sub":"012f27d2-820e-4bd1-ae43-566a2a296bb3","whatsapp":"081947251885"}'::jsonb,
    '2026-02-16T07:17:33.043227+00:00',
    '2026-04-19T12:38:08.318452+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    '012f27d2-820e-4bd1-ae43-566a2a296bb3',
    '012f27d2-820e-4bd1-ae43-566a2a296bb3',
    jsonb_build_object('sub', '012f27d2-820e-4bd1-ae43-566a2a296bb3', 'email', 'sofyanandi51@guru.smk.belajar.id'),
    'email',
    '012f27d2-820e-4bd1-ae43-566a2a296bb3',
    '2026-02-16T07:17:33.043227+00:00',
    '2026-02-16T07:17:33.043227+00:00',
    '2026-04-19T12:38:08.318452+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: yopihadi.official@gmail.com
  DELETE FROM auth.users WHERE id = '5e5e45f0-1896-4e02-8956-a5214f469f2d' OR email = 'yopihadi.official@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    '5e5e45f0-1896-4e02-8956-a5214f469f2d',
    'authenticated',
    'authenticated',
    'yopihadi.official@gmail.com',
    '$2a$10$2.uNzs5HoWUvsoZtaemghez5szUIEb4ajN9NykKZ1GJQvIS7anmf2',
    '2026-02-19T05:21:55.104753+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"yopihadi.official@gmail.com","email_verified":true,"full_name":"Yopi Hadiana","phone_verified":false,"sub":"5e5e45f0-1896-4e02-8956-a5214f469f2d","whatsapp":"089613101234"}'::jsonb,
    '2026-02-19T05:21:55.011103+00:00',
    '2026-02-19T05:21:55.146978+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    '5e5e45f0-1896-4e02-8956-a5214f469f2d',
    '5e5e45f0-1896-4e02-8956-a5214f469f2d',
    jsonb_build_object('sub', '5e5e45f0-1896-4e02-8956-a5214f469f2d', 'email', 'yopihadi.official@gmail.com'),
    'email',
    '5e5e45f0-1896-4e02-8956-a5214f469f2d',
    '2026-02-19T05:21:55.011103+00:00',
    '2026-02-19T05:21:55.011103+00:00',
    '2026-02-19T05:21:55.146978+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: jagofeedmediatama@gmail.com
  DELETE FROM auth.users WHERE id = '7d99ee1a-886f-45de-a732-e790676a4795' OR email = 'jagofeedmediatama@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    '7d99ee1a-886f-45de-a732-e790676a4795',
    'authenticated',
    'authenticated',
    'jagofeedmediatama@gmail.com',
    '$2a$10$EIdV7bRO2DKytOP3D5rzWur3RgUzd6ohHoCayrE.rNVYf1oh5l5Bu',
    '2025-11-20T06:15:24.262883+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"jagofeedmediatama@gmail.com","email_verified":true,"phone_verified":false,"sub":"7d99ee1a-886f-45de-a732-e790676a4795"}'::jsonb,
    '2025-11-20T06:15:24.238786+00:00',
    '2026-09-13T13:44:43.571589+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    '7d99ee1a-886f-45de-a732-e790676a4795',
    '7d99ee1a-886f-45de-a732-e790676a4795',
    jsonb_build_object('sub', '7d99ee1a-886f-45de-a732-e790676a4795', 'email', 'jagofeedmediatama@gmail.com'),
    'email',
    '7d99ee1a-886f-45de-a732-e790676a4795',
    '2025-11-20T06:15:24.238786+00:00',
    '2025-11-20T06:15:24.238786+00:00',
    '2026-09-13T13:44:43.571589+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: nuriyatun6@gmail.com
  DELETE FROM auth.users WHERE id = '308f39f7-a0eb-4981-adb9-866acfd393ef' OR email = 'nuriyatun6@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    '308f39f7-a0eb-4981-adb9-866acfd393ef',
    'authenticated',
    'authenticated',
    'nuriyatun6@gmail.com',
    '$2a$10$pG6l/gOaiY5DCiFtt/C29ONdrfy4P.YLMUl0pD25beTK9c065AXoi',
    '2026-02-19T08:33:50.877181+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"nuriyatun6@gmail.com","email_verified":true,"full_name":"Nuriyatun","phone_verified":false,"sub":"308f39f7-a0eb-4981-adb9-866acfd393ef","whatsapp":"085334546822"}'::jsonb,
    '2026-02-19T08:33:50.848143+00:00',
    '2026-02-27T21:18:42.907619+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    '308f39f7-a0eb-4981-adb9-866acfd393ef',
    '308f39f7-a0eb-4981-adb9-866acfd393ef',
    jsonb_build_object('sub', '308f39f7-a0eb-4981-adb9-866acfd393ef', 'email', 'nuriyatun6@gmail.com'),
    'email',
    '308f39f7-a0eb-4981-adb9-866acfd393ef',
    '2026-02-19T08:33:50.848143+00:00',
    '2026-02-19T08:33:50.848143+00:00',
    '2026-02-27T21:18:42.907619+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: pakpalpadang@gmail.com
  DELETE FROM auth.users WHERE id = 'd13b6f64-ef3c-4887-b000-833ab4241406' OR email = 'pakpalpadang@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    'd13b6f64-ef3c-4887-b000-833ab4241406',
    'authenticated',
    'authenticated',
    'pakpalpadang@gmail.com',
    '$2a$10$Xnq1TtPxHDBoViK.G5woGuiSva9q/P0fNI/M3W/wvBOjm7A8kqAnu',
    '2026-02-23T07:19:42.615999+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"pakpalpadang@gmail.com","email_verified":true,"full_name":"Paljariati Yusral","phone_verified":false,"sub":"d13b6f64-ef3c-4887-b000-833ab4241406","whatsapp":"081374682536"}'::jsonb,
    '2026-02-23T07:19:42.52265+00:00',
    '2026-06-25T06:43:32.139529+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    'd13b6f64-ef3c-4887-b000-833ab4241406',
    'd13b6f64-ef3c-4887-b000-833ab4241406',
    jsonb_build_object('sub', 'd13b6f64-ef3c-4887-b000-833ab4241406', 'email', 'pakpalpadang@gmail.com'),
    'email',
    'd13b6f64-ef3c-4887-b000-833ab4241406',
    '2026-02-23T07:19:42.52265+00:00',
    '2026-02-23T07:19:42.52265+00:00',
    '2026-06-25T06:43:32.139529+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: nuriyatun651@guru.sd.belajar.id
  DELETE FROM auth.users WHERE id = '4beaf0f0-c2f4-4a3d-acd7-fcb815ea4b9e' OR email = 'nuriyatun651@guru.sd.belajar.id';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    '4beaf0f0-c2f4-4a3d-acd7-fcb815ea4b9e',
    'authenticated',
    'authenticated',
    'nuriyatun651@guru.sd.belajar.id',
    '$2a$10$pBNmuzzaLlZGn2OK27v1T.cL9./V.V//BesUv3smkwZYjYmKYajgO',
    '2026-02-27T21:20:24.338754+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"nuriyatun651@guru.sd.belajar.id","email_verified":true,"full_name":"Nuriyatun","phone_verified":false,"sub":"4beaf0f0-c2f4-4a3d-acd7-fcb815ea4b9e","whatsapp":"085334546822"}'::jsonb,
    '2026-02-27T21:20:24.264757+00:00',
    '2026-02-27T21:20:24.364372+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    '4beaf0f0-c2f4-4a3d-acd7-fcb815ea4b9e',
    '4beaf0f0-c2f4-4a3d-acd7-fcb815ea4b9e',
    jsonb_build_object('sub', '4beaf0f0-c2f4-4a3d-acd7-fcb815ea4b9e', 'email', 'nuriyatun651@guru.sd.belajar.id'),
    'email',
    '4beaf0f0-c2f4-4a3d-acd7-fcb815ea4b9e',
    '2026-02-27T21:20:24.264757+00:00',
    '2026-02-27T21:20:24.264757+00:00',
    '2026-02-27T21:20:24.364372+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: ahmadtaqyudin20@gmail.com
  DELETE FROM auth.users WHERE id = '34e9fe80-578b-4c19-b956-6e39c3ab4efe' OR email = 'ahmadtaqyudin20@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    '34e9fe80-578b-4c19-b956-6e39c3ab4efe',
    'authenticated',
    'authenticated',
    'ahmadtaqyudin20@gmail.com',
    '$2a$10$uQpHCelHQDQekTZCHMKhFeLcm.jnoMd7nuYnn0bC/MnRKQHOr4bcW',
    '2026-02-19T07:19:05.579343+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"ahmadtaqyudin20@gmail.com","email_verified":true,"full_name":"Ahmad Taqyudin Fiqillah","phone_verified":false,"sub":"34e9fe80-578b-4c19-b956-6e39c3ab4efe","whatsapp":"085706784390"}'::jsonb,
    '2026-02-19T07:19:05.556943+00:00',
    '2026-03-02T12:34:16.317665+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    '34e9fe80-578b-4c19-b956-6e39c3ab4efe',
    '34e9fe80-578b-4c19-b956-6e39c3ab4efe',
    jsonb_build_object('sub', '34e9fe80-578b-4c19-b956-6e39c3ab4efe', 'email', 'ahmadtaqyudin20@gmail.com'),
    'email',
    '34e9fe80-578b-4c19-b956-6e39c3ab4efe',
    '2026-02-19T07:19:05.556943+00:00',
    '2026-02-19T07:19:05.556943+00:00',
    '2026-03-02T12:34:16.317665+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: lelalusiana61@admin.sd.belajar.id
  DELETE FROM auth.users WHERE id = 'dea4df9a-e437-44b1-a573-19bf70771288' OR email = 'lelalusiana61@admin.sd.belajar.id';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    'dea4df9a-e437-44b1-a573-19bf70771288',
    'authenticated',
    'authenticated',
    'lelalusiana61@admin.sd.belajar.id',
    '$2a$10$.c4jM3TAHWwLLJ/QJM5WluR8yJVNxFAONoPlKrX.DJBi8nxspskf6',
    '2026-02-26T01:43:44.571223+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"lelalusiana61@admin.sd.belajar.id","email_verified":true,"full_name":"Lela Lusiana","phone_verified":false,"sub":"dea4df9a-e437-44b1-a573-19bf70771288","whatsapp":"085284723793"}'::jsonb,
    '2026-02-26T01:43:44.45999+00:00',
    '2026-04-27T02:44:19.039553+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    'dea4df9a-e437-44b1-a573-19bf70771288',
    'dea4df9a-e437-44b1-a573-19bf70771288',
    jsonb_build_object('sub', 'dea4df9a-e437-44b1-a573-19bf70771288', 'email', 'lelalusiana61@admin.sd.belajar.id'),
    'email',
    'dea4df9a-e437-44b1-a573-19bf70771288',
    '2026-02-26T01:43:44.45999+00:00',
    '2026-02-26T01:43:44.45999+00:00',
    '2026-04-27T02:44:19.039553+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: mukhlishandalusi72@guru.sd.belajar.id
  DELETE FROM auth.users WHERE id = '45e5a456-ab20-4f64-b50d-1cf895192655' OR email = 'mukhlishandalusi72@guru.sd.belajar.id';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    '45e5a456-ab20-4f64-b50d-1cf895192655',
    'authenticated',
    'authenticated',
    'mukhlishandalusi72@guru.sd.belajar.id',
    '$2a$10$LKz6oUnNFdqMEHsp8qMRrOWQ7sZ4Opl3QZxsJxfW4eRyqltkMhY2.',
    '2026-02-28T01:08:35.094458+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"mukhlishandalusi72@guru.sd.belajar.id","email_verified":true,"full_name":"Mukhlish Arauf Andalusi","phone_verified":false,"sub":"45e5a456-ab20-4f64-b50d-1cf895192655","whatsapp":"083820410480"}'::jsonb,
    '2026-02-28T01:08:34.965744+00:00',
    '2026-07-16T12:40:21.741046+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    '45e5a456-ab20-4f64-b50d-1cf895192655',
    '45e5a456-ab20-4f64-b50d-1cf895192655',
    jsonb_build_object('sub', '45e5a456-ab20-4f64-b50d-1cf895192655', 'email', 'mukhlishandalusi72@guru.sd.belajar.id'),
    'email',
    '45e5a456-ab20-4f64-b50d-1cf895192655',
    '2026-02-28T01:08:34.965744+00:00',
    '2026-02-28T01:08:34.965744+00:00',
    '2026-07-16T12:40:21.741046+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: setiagamarif19@gmail.com
  DELETE FROM auth.users WHERE id = '9794d648-544d-4497-ada6-380bf4c9dd62' OR email = 'setiagamarif19@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    '9794d648-544d-4497-ada6-380bf4c9dd62',
    'authenticated',
    'authenticated',
    'setiagamarif19@gmail.com',
    '$2a$10$dFx9kbz8rPuul4p/sJIRFuEBAK2ovdTomCJynOBEv0UzHmMgP8ma.',
    '2026-02-19T08:27:36.158622+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"setiagamarif19@gmail.com","email_verified":true,"full_name":"Arif Setiagam ","phone_verified":false,"sub":"9794d648-544d-4497-ada6-380bf4c9dd62","whatsapp":"089654640452"}'::jsonb,
    '2026-02-19T08:27:36.124628+00:00',
    '2026-05-29T09:21:12.145006+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    '9794d648-544d-4497-ada6-380bf4c9dd62',
    '9794d648-544d-4497-ada6-380bf4c9dd62',
    jsonb_build_object('sub', '9794d648-544d-4497-ada6-380bf4c9dd62', 'email', 'setiagamarif19@gmail.com'),
    'email',
    '9794d648-544d-4497-ada6-380bf4c9dd62',
    '2026-02-19T08:27:36.124628+00:00',
    '2026-02-19T08:27:36.124628+00:00',
    '2026-05-29T09:21:12.145006+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: fisikabudi893@gmail.com
  DELETE FROM auth.users WHERE id = 'cd876854-b020-4b92-a376-75c50611f3b4' OR email = 'fisikabudi893@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    'cd876854-b020-4b92-a376-75c50611f3b4',
    'authenticated',
    'authenticated',
    'fisikabudi893@gmail.com',
    '$2a$10$QN/fc/tM2YZyXoDKU8zdVOrOLryvwoFJ9pRNdbQzc0qN5ds1IukBe',
    '2026-02-19T07:22:03.299301+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"fisikabudi893@gmail.com","email_verified":true,"full_name":"Budi Hariyanto ","phone_verified":false,"sub":"cd876854-b020-4b92-a376-75c50611f3b4","whatsapp":"085812310609"}'::jsonb,
    '2026-02-19T07:22:03.223848+00:00',
    '2026-08-01T02:27:25.79841+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    'cd876854-b020-4b92-a376-75c50611f3b4',
    'cd876854-b020-4b92-a376-75c50611f3b4',
    jsonb_build_object('sub', 'cd876854-b020-4b92-a376-75c50611f3b4', 'email', 'fisikabudi893@gmail.com'),
    'email',
    'cd876854-b020-4b92-a376-75c50611f3b4',
    '2026-02-19T07:22:03.223848+00:00',
    '2026-02-19T07:22:03.223848+00:00',
    '2026-08-01T02:27:25.79841+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: jagofeed@gmail.com
  DELETE FROM auth.users WHERE id = '7853815c-9b1c-4cae-98b9-d8a11060b247' OR email = 'jagofeed@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    '7853815c-9b1c-4cae-98b9-d8a11060b247',
    'authenticated',
    'authenticated',
    'jagofeed@gmail.com',
    '$2a$10$uObgL11mfrlDAcGjB6orru6arwP3d3W8qY3kHsv4ydguUOImAPShG',
    '2026-02-27T15:17:25.996285+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email_verified":true,"full_name":"Jago","whatsapp":"1313546"}'::jsonb,
    '2026-02-27T15:17:25.963975+00:00',
    '2026-09-10T00:57:33.145397+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    '7853815c-9b1c-4cae-98b9-d8a11060b247',
    '7853815c-9b1c-4cae-98b9-d8a11060b247',
    jsonb_build_object('sub', '7853815c-9b1c-4cae-98b9-d8a11060b247', 'email', 'jagofeed@gmail.com'),
    'email',
    '7853815c-9b1c-4cae-98b9-d8a11060b247',
    '2026-02-27T15:17:25.963975+00:00',
    '2026-02-27T15:17:25.963975+00:00',
    '2026-09-10T00:57:33.145397+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: elchaw120@gmail.com
  DELETE FROM auth.users WHERE id = 'db408d01-39cf-42fc-a2b1-378a40493d75' OR email = 'elchaw120@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    'db408d01-39cf-42fc-a2b1-378a40493d75',
    'authenticated',
    'authenticated',
    'elchaw120@gmail.com',
    '$2a$10$I.J6RuE1XmAgHnHJ/q/DaO8yUDqh2x.ycSK9ZLet3BvGMzNFG0a4u',
    '2026-02-27T10:04:35.265022+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"elchaw120@gmail.com","email_verified":true,"full_name":"Eko Bagus Sunyoto ","phone_verified":false,"sub":"db408d01-39cf-42fc-a2b1-378a40493d75","whatsapp":"085330204050"}'::jsonb,
    '2026-02-27T10:04:35.170033+00:00',
    '2026-09-13T08:11:46.634223+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    'db408d01-39cf-42fc-a2b1-378a40493d75',
    'db408d01-39cf-42fc-a2b1-378a40493d75',
    jsonb_build_object('sub', 'db408d01-39cf-42fc-a2b1-378a40493d75', 'email', 'elchaw120@gmail.com'),
    'email',
    'db408d01-39cf-42fc-a2b1-378a40493d75',
    '2026-02-27T10:04:35.170033+00:00',
    '2026-02-27T10:04:35.170033+00:00',
    '2026-09-13T08:11:46.634223+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: mhwebmaster09@gmail.com
  DELETE FROM auth.users WHERE id = 'c43f28d7-6c57-4477-8916-d4358f663ea8' OR email = 'mhwebmaster09@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    'c43f28d7-6c57-4477-8916-d4358f663ea8',
    'authenticated',
    'authenticated',
    'mhwebmaster09@gmail.com',
    '$2a$10$20zY8mj3c58PXS8p9trLKuCaxuaEvsfcrNvQlAmlKH/YJmFd7V.8q',
    '2026-02-25T22:56:37.321288+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"mhwebmaster09@gmail.com","email_verified":true,"full_name":"Moch. Helmi","phone_verified":false,"sub":"c43f28d7-6c57-4477-8916-d4358f663ea8","whatsapp":"081330715754"}'::jsonb,
    '2026-02-25T22:56:37.227401+00:00',
    '2026-03-13T05:30:28.340401+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    'c43f28d7-6c57-4477-8916-d4358f663ea8',
    'c43f28d7-6c57-4477-8916-d4358f663ea8',
    jsonb_build_object('sub', 'c43f28d7-6c57-4477-8916-d4358f663ea8', 'email', 'mhwebmaster09@gmail.com'),
    'email',
    'c43f28d7-6c57-4477-8916-d4358f663ea8',
    '2026-02-25T22:56:37.227401+00:00',
    '2026-02-25T22:56:37.227401+00:00',
    '2026-03-13T05:30:28.340401+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: wildan12122025@gmail.com
  DELETE FROM auth.users WHERE id = '62762afa-e6d0-414b-91ba-309a0db8fbcb' OR email = 'wildan12122025@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    '62762afa-e6d0-414b-91ba-309a0db8fbcb',
    'authenticated',
    'authenticated',
    'wildan12122025@gmail.com',
    '$2a$10$Swmz48YUvPoNUmUc35nc3u0QxGz1qCdkFvpP2uCDvW.pkPFm/0Ree',
    '2026-02-28T19:02:06.104238+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"wildan12122025@gmail.com","email_verified":true,"full_name":"Mohammad Abduh ","phone_verified":false,"sub":"62762afa-e6d0-414b-91ba-309a0db8fbcb","whatsapp":"088976796834"}'::jsonb,
    '2026-02-28T19:02:05.958116+00:00',
    '2026-03-01T17:40:38.906758+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    '62762afa-e6d0-414b-91ba-309a0db8fbcb',
    '62762afa-e6d0-414b-91ba-309a0db8fbcb',
    jsonb_build_object('sub', '62762afa-e6d0-414b-91ba-309a0db8fbcb', 'email', 'wildan12122025@gmail.com'),
    'email',
    '62762afa-e6d0-414b-91ba-309a0db8fbcb',
    '2026-02-28T19:02:05.958116+00:00',
    '2026-02-28T19:02:05.958116+00:00',
    '2026-03-01T17:40:38.906758+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: pengumpulantugaspakhisyam@gmail.com
  DELETE FROM auth.users WHERE id = '4625528a-61e8-4e8c-948a-0c58bfaabcfd' OR email = 'pengumpulantugaspakhisyam@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    '4625528a-61e8-4e8c-948a-0c58bfaabcfd',
    'authenticated',
    'authenticated',
    'pengumpulantugaspakhisyam@gmail.com',
    '$2a$10$TU76JG9bSOPmhxeeeTr3C.yj.NN7MHxqDJQPmSCpWDyubE1DMgTUu',
    '2026-03-01T00:24:43.136889+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"pengumpulantugaspakhisyam@gmail.com","email_verified":true,"full_name":"Muhammad Hisam","phone_verified":false,"sub":"4625528a-61e8-4e8c-948a-0c58bfaabcfd","whatsapp":"081230278737"}'::jsonb,
    '2026-03-01T00:24:43.025871+00:00',
    '2026-03-13T02:26:48.062588+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    '4625528a-61e8-4e8c-948a-0c58bfaabcfd',
    '4625528a-61e8-4e8c-948a-0c58bfaabcfd',
    jsonb_build_object('sub', '4625528a-61e8-4e8c-948a-0c58bfaabcfd', 'email', 'pengumpulantugaspakhisyam@gmail.com'),
    'email',
    '4625528a-61e8-4e8c-948a-0c58bfaabcfd',
    '2026-03-01T00:24:43.025871+00:00',
    '2026-03-01T00:24:43.025871+00:00',
    '2026-03-13T02:26:48.062588+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: muh.mustafa78@gmail.com
  DELETE FROM auth.users WHERE id = 'd648deb6-0e1c-47c4-b18d-06829dc4b0d2' OR email = 'muh.mustafa78@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    'd648deb6-0e1c-47c4-b18d-06829dc4b0d2',
    'authenticated',
    'authenticated',
    'muh.mustafa78@gmail.com',
    '$2a$10$ANI9/PG/47.5l3Uuejv1C.qdz7QhnP44xaLXg.Tw1DPiamaTog9B2',
    '2026-03-03T22:40:43.031185+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"muh.mustafa78@gmail.com","email_verified":true,"full_name":"Ferry","phone_verified":false,"sub":"d648deb6-0e1c-47c4-b18d-06829dc4b0d2","whatsapp":"08115800501"}'::jsonb,
    '2026-03-03T22:40:42.920733+00:00',
    '2026-08-07T03:30:35.291187+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    'd648deb6-0e1c-47c4-b18d-06829dc4b0d2',
    'd648deb6-0e1c-47c4-b18d-06829dc4b0d2',
    jsonb_build_object('sub', 'd648deb6-0e1c-47c4-b18d-06829dc4b0d2', 'email', 'muh.mustafa78@gmail.com'),
    'email',
    'd648deb6-0e1c-47c4-b18d-06829dc4b0d2',
    '2026-03-03T22:40:42.920733+00:00',
    '2026-03-03T22:40:42.920733+00:00',
    '2026-08-07T03:30:35.291187+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: affiliate@gmail.com
  DELETE FROM auth.users WHERE id = '3a2f2cca-5a8c-4972-8629-13d4bd2174dd' OR email = 'affiliate@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    '3a2f2cca-5a8c-4972-8629-13d4bd2174dd',
    'authenticated',
    'authenticated',
    'affiliate@gmail.com',
    '$2a$10$tzq9EX5X3DUrvDb1QTQjw.aXak8sa9MDXTSUxCHLWtpQFTE8fYFL2',
    '2026-03-09T04:55:37.935364+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"affiliate@gmail.com","email_verified":true,"full_name":"Bahyudi","phone_verified":false,"sub":"3a2f2cca-5a8c-4972-8629-13d4bd2174dd","whatsapp":"0822209rtrtrt"}'::jsonb,
    '2026-03-09T04:55:37.814067+00:00',
    '2026-03-09T04:55:37.993498+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    '3a2f2cca-5a8c-4972-8629-13d4bd2174dd',
    '3a2f2cca-5a8c-4972-8629-13d4bd2174dd',
    jsonb_build_object('sub', '3a2f2cca-5a8c-4972-8629-13d4bd2174dd', 'email', 'affiliate@gmail.com'),
    'email',
    '3a2f2cca-5a8c-4972-8629-13d4bd2174dd',
    '2026-03-09T04:55:37.814067+00:00',
    '2026-03-09T04:55:37.814067+00:00',
    '2026-03-09T04:55:37.993498+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: 101tholib@gmail.com
  DELETE FROM auth.users WHERE id = '02bf5f4b-a30f-43cf-bcfd-48934fb81c6c' OR email = '101tholib@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    '02bf5f4b-a30f-43cf-bcfd-48934fb81c6c',
    'authenticated',
    'authenticated',
    '101tholib@gmail.com',
    '$2a$10$uVpBTFIzwC3hGnun7KAyWORZ0wYHwlEulK5lGZLVZSMtRAVVjz9mW',
    '2026-03-03T09:36:49.292257+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"101tholib@gmail.com","email_verified":true,"full_name":"M. Tholib","phone_verified":false,"sub":"02bf5f4b-a30f-43cf-bcfd-48934fb81c6c","whatsapp":"085645755240"}'::jsonb,
    '2026-03-03T09:36:49.15499+00:00',
    '2026-03-03T09:36:49.345008+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    '02bf5f4b-a30f-43cf-bcfd-48934fb81c6c',
    '02bf5f4b-a30f-43cf-bcfd-48934fb81c6c',
    jsonb_build_object('sub', '02bf5f4b-a30f-43cf-bcfd-48934fb81c6c', 'email', '101tholib@gmail.com'),
    'email',
    '02bf5f4b-a30f-43cf-bcfd-48934fb81c6c',
    '2026-03-03T09:36:49.15499+00:00',
    '2026-03-03T09:36:49.15499+00:00',
    '2026-03-03T09:36:49.345008+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: kelasbud85@gmail.com
  DELETE FROM auth.users WHERE id = '04039443-4fa9-4c7a-976f-57da87264a48' OR email = 'kelasbud85@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    '04039443-4fa9-4c7a-976f-57da87264a48',
    'authenticated',
    'authenticated',
    'kelasbud85@gmail.com',
    '$2a$10$szwNP8KrUW28sZixcdrvxekly6EtGlSyGItOgOrbbA1dWwMmk4WhK',
    '2026-03-05T03:30:57.653863+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"kelasbud85@gmail.com","email_verified":true,"full_name":"Dwi Rohjayanti ","phone_verified":false,"sub":"04039443-4fa9-4c7a-976f-57da87264a48","whatsapp":"082331358373"}'::jsonb,
    '2026-03-05T03:30:57.578596+00:00',
    '2026-03-05T06:49:23.998355+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    '04039443-4fa9-4c7a-976f-57da87264a48',
    '04039443-4fa9-4c7a-976f-57da87264a48',
    jsonb_build_object('sub', '04039443-4fa9-4c7a-976f-57da87264a48', 'email', 'kelasbud85@gmail.com'),
    'email',
    '04039443-4fa9-4c7a-976f-57da87264a48',
    '2026-03-05T03:30:57.578596+00:00',
    '2026-03-05T03:30:57.578596+00:00',
    '2026-03-05T06:49:23.998355+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: indrodionsp@gmail.com
  DELETE FROM auth.users WHERE id = 'ec1f882c-f80e-426b-9621-07efe09d0bbb' OR email = 'indrodionsp@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    'ec1f882c-f80e-426b-9621-07efe09d0bbb',
    'authenticated',
    'authenticated',
    'indrodionsp@gmail.com',
    '$2a$10$O5uL/s0tIKSKqSi3NEx3IeHdJcbeRU0sra.HbBEakpRDtsEywQr/.',
    '2026-03-09T10:40:46.232586+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"indrodionsp@gmail.com","email_verified":true,"full_name":"Indro Dion Sanjaya","phone_verified":false,"sub":"ec1f882c-f80e-426b-9621-07efe09d0bbb","whatsapp":"089665861698"}'::jsonb,
    '2026-03-09T10:40:46.137981+00:00',
    '2026-03-09T10:40:46.270278+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    'ec1f882c-f80e-426b-9621-07efe09d0bbb',
    'ec1f882c-f80e-426b-9621-07efe09d0bbb',
    jsonb_build_object('sub', 'ec1f882c-f80e-426b-9621-07efe09d0bbb', 'email', 'indrodionsp@gmail.com'),
    'email',
    'ec1f882c-f80e-426b-9621-07efe09d0bbb',
    '2026-03-09T10:40:46.137981+00:00',
    '2026-03-09T10:40:46.137981+00:00',
    '2026-03-09T10:40:46.270278+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: ikhwanfahrudin588@gmail.com
  DELETE FROM auth.users WHERE id = '174599a1-3ab0-468e-aba7-73bcfaade15b' OR email = 'ikhwanfahrudin588@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    '174599a1-3ab0-468e-aba7-73bcfaade15b',
    'authenticated',
    'authenticated',
    'ikhwanfahrudin588@gmail.com',
    '$2a$10$2QjTPZF93UFf8d4h.Tmy2uzF4K9Xf8b24f4AM4TbCoz3wRoYgTYe2',
    '2026-03-06T16:42:10.762432+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"ikhwanfahrudin588@gmail.com","email_verified":true,"full_name":"Ikhwan Fahrudin","phone_verified":false,"sub":"174599a1-3ab0-468e-aba7-73bcfaade15b","whatsapp":"081615344974"}'::jsonb,
    '2026-03-06T16:42:10.639955+00:00',
    '2026-03-06T16:42:10.809983+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    '174599a1-3ab0-468e-aba7-73bcfaade15b',
    '174599a1-3ab0-468e-aba7-73bcfaade15b',
    jsonb_build_object('sub', '174599a1-3ab0-468e-aba7-73bcfaade15b', 'email', 'ikhwanfahrudin588@gmail.com'),
    'email',
    '174599a1-3ab0-468e-aba7-73bcfaade15b',
    '2026-03-06T16:42:10.639955+00:00',
    '2026-03-06T16:42:10.639955+00:00',
    '2026-03-06T16:42:10.809983+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: abdularifzen@gmail.com
  DELETE FROM auth.users WHERE id = 'c2afa25a-ce61-4e5c-b41b-bc9c00928a86' OR email = 'abdularifzen@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    'c2afa25a-ce61-4e5c-b41b-bc9c00928a86',
    'authenticated',
    'authenticated',
    'abdularifzen@gmail.com',
    '$2a$10$eCV9RYAqHw8p0ooePZOMS.tfjVn3mHrTzclTqHdW90AMyAoPwizhK',
    '2026-03-02T04:50:10.055852+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"abdularifzen@gmail.com","email_verified":true,"full_name":"Abdul Arif Zen","phone_verified":false,"sub":"c2afa25a-ce61-4e5c-b41b-bc9c00928a86","whatsapp":"085790737138"}'::jsonb,
    '2026-03-02T04:50:09.921497+00:00',
    '2026-07-21T11:08:25.631023+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    'c2afa25a-ce61-4e5c-b41b-bc9c00928a86',
    'c2afa25a-ce61-4e5c-b41b-bc9c00928a86',
    jsonb_build_object('sub', 'c2afa25a-ce61-4e5c-b41b-bc9c00928a86', 'email', 'abdularifzen@gmail.com'),
    'email',
    'c2afa25a-ce61-4e5c-b41b-bc9c00928a86',
    '2026-03-02T04:50:09.921497+00:00',
    '2026-03-02T04:50:09.921497+00:00',
    '2026-07-21T11:08:25.631023+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: snarvon26@gmail.com
  DELETE FROM auth.users WHERE id = '6f735ea5-7329-40ba-a458-6169131105e2' OR email = 'snarvon26@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    '6f735ea5-7329-40ba-a458-6169131105e2',
    'authenticated',
    'authenticated',
    'snarvon26@gmail.com',
    '$2a$10$4jyXPbfyNmeTK8s8y3Y3EuODTr8fVFm5hNgBUCZut1QJPNDrJQyCi',
    '2026-03-09T15:57:00.147824+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"snarvon26@gmail.com","email_verified":true,"full_name":"Novran Sulisno","phone_verified":false,"sub":"6f735ea5-7329-40ba-a458-6169131105e2","whatsapp":"085382295779"}'::jsonb,
    '2026-03-09T15:57:00.014379+00:00',
    '2026-03-11T03:29:37.143531+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    '6f735ea5-7329-40ba-a458-6169131105e2',
    '6f735ea5-7329-40ba-a458-6169131105e2',
    jsonb_build_object('sub', '6f735ea5-7329-40ba-a458-6169131105e2', 'email', 'snarvon26@gmail.com'),
    'email',
    '6f735ea5-7329-40ba-a458-6169131105e2',
    '2026-03-09T15:57:00.014379+00:00',
    '2026-03-09T15:57:00.014379+00:00',
    '2026-03-11T03:29:37.143531+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: gmmrrnnr@gmail.com
  DELETE FROM auth.users WHERE id = 'a1361e1d-7c9a-4fa3-a66f-9af8ecb16f6f' OR email = 'gmmrrnnr@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    'a1361e1d-7c9a-4fa3-a66f-9af8ecb16f6f',
    'authenticated',
    'authenticated',
    'gmmrrnnr@gmail.com',
    '$2a$10$TlhYMdVtQ1MoI3ba7bzc.eS8Sowa64Ze4pLanPybYtD.mWDGPqh62',
    '2026-03-08T08:22:20.979768+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"gmmrrnnr@gmail.com","email_verified":true,"full_name":"Gammar Rainnur","phone_verified":false,"sub":"a1361e1d-7c9a-4fa3-a66f-9af8ecb16f6f","whatsapp":"085738961572"}'::jsonb,
    '2026-03-08T08:22:20.814628+00:00',
    '2026-08-01T13:41:39.050229+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    'a1361e1d-7c9a-4fa3-a66f-9af8ecb16f6f',
    'a1361e1d-7c9a-4fa3-a66f-9af8ecb16f6f',
    jsonb_build_object('sub', 'a1361e1d-7c9a-4fa3-a66f-9af8ecb16f6f', 'email', 'gmmrrnnr@gmail.com'),
    'email',
    'a1361e1d-7c9a-4fa3-a66f-9af8ecb16f6f',
    '2026-03-08T08:22:20.814628+00:00',
    '2026-03-08T08:22:20.814628+00:00',
    '2026-08-01T13:41:39.050229+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: khanifibnu94@gmail.com
  DELETE FROM auth.users WHERE id = '8348d867-2121-4a13-8903-e18cfe5afbd4' OR email = 'khanifibnu94@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    '8348d867-2121-4a13-8903-e18cfe5afbd4',
    'authenticated',
    'authenticated',
    'khanifibnu94@gmail.com',
    '$2a$10$Q/SfS3.bzPoDcZXx422IH.JZz4UNvks0ajwkJqnfLQiJwtP2HT0XG',
    '2026-03-01T05:28:44.779071+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"khanifibnu94@gmail.com","email_verified":true,"full_name":"Ibnu Khanif","phone_verified":false,"sub":"8348d867-2121-4a13-8903-e18cfe5afbd4","whatsapp":"Mibnuk443424"}'::jsonb,
    '2026-03-01T05:28:44.643303+00:00',
    '2026-05-28T03:07:49.236475+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    '8348d867-2121-4a13-8903-e18cfe5afbd4',
    '8348d867-2121-4a13-8903-e18cfe5afbd4',
    jsonb_build_object('sub', '8348d867-2121-4a13-8903-e18cfe5afbd4', 'email', 'khanifibnu94@gmail.com'),
    'email',
    '8348d867-2121-4a13-8903-e18cfe5afbd4',
    '2026-03-01T05:28:44.643303+00:00',
    '2026-03-01T05:28:44.643303+00:00',
    '2026-05-28T03:07:49.236475+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: danis.andrea88@gmail.com
  DELETE FROM auth.users WHERE id = '467fab3f-ad87-4a68-be3d-6bda3a0405ec' OR email = 'danis.andrea88@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    '467fab3f-ad87-4a68-be3d-6bda3a0405ec',
    'authenticated',
    'authenticated',
    'danis.andrea88@gmail.com',
    '$2a$10$n9S5zStNTLPaSSgz1M8vYeFrhz1xS/VXkzjnSBVSW7T4ePy4P1XTm',
    '2026-04-04T00:42:40.776448+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"danis.andrea88@gmail.com","email_verified":true,"full_name":"DANIS ANDREA","phone_verified":false,"sub":"467fab3f-ad87-4a68-be3d-6bda3a0405ec","whatsapp":"082385227660"}'::jsonb,
    '2026-04-04T00:42:40.619418+00:00',
    '2026-07-06T11:42:56.587425+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    '467fab3f-ad87-4a68-be3d-6bda3a0405ec',
    '467fab3f-ad87-4a68-be3d-6bda3a0405ec',
    jsonb_build_object('sub', '467fab3f-ad87-4a68-be3d-6bda3a0405ec', 'email', 'danis.andrea88@gmail.com'),
    'email',
    '467fab3f-ad87-4a68-be3d-6bda3a0405ec',
    '2026-04-04T00:42:40.619418+00:00',
    '2026-04-04T00:42:40.619418+00:00',
    '2026-07-06T11:42:56.587425+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: my.mochamadyusuf@gmail.com
  DELETE FROM auth.users WHERE id = '2af7630d-4ef7-44b1-ac46-2672c6b4e4b8' OR email = 'my.mochamadyusuf@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    '2af7630d-4ef7-44b1-ac46-2672c6b4e4b8',
    'authenticated',
    'authenticated',
    'my.mochamadyusuf@gmail.com',
    '$2a$10$Gp3mfJMasExdLfoWn3Gj0.Y766AGnegi3/YLdafK.ojJaLiit.x6S',
    '2026-04-02T06:48:59.230991+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"my.mochamadyusuf@gmail.com","email_verified":true,"full_name":"Mochamad Yusuf ","phone_verified":false,"sub":"2af7630d-4ef7-44b1-ac46-2672c6b4e4b8","whatsapp":"08973981541"}'::jsonb,
    '2026-04-02T06:48:59.141205+00:00',
    '2026-07-31T13:57:49.712918+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    '2af7630d-4ef7-44b1-ac46-2672c6b4e4b8',
    '2af7630d-4ef7-44b1-ac46-2672c6b4e4b8',
    jsonb_build_object('sub', '2af7630d-4ef7-44b1-ac46-2672c6b4e4b8', 'email', 'my.mochamadyusuf@gmail.com'),
    'email',
    '2af7630d-4ef7-44b1-ac46-2672c6b4e4b8',
    '2026-04-02T06:48:59.141205+00:00',
    '2026-04-02T06:48:59.141205+00:00',
    '2026-07-31T13:57:49.712918+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: adityanurkahfi05@gmail.com
  DELETE FROM auth.users WHERE id = '66c7cfd4-da37-4fbb-81ad-c0d225f0a610' OR email = 'adityanurkahfi05@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    '66c7cfd4-da37-4fbb-81ad-c0d225f0a610',
    'authenticated',
    'authenticated',
    'adityanurkahfi05@gmail.com',
    '$2a$10$DcLVlI4sY2MfI3knQU6xr.4CbtpvK4HGRWvGXDny32r7omvJoRhqi',
    '2026-04-14T04:04:53.213072+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"adityanurkahfi05@gmail.com","email_verified":true,"full_name":"Aditya Nur Kahfi","phone_verified":false,"sub":"66c7cfd4-da37-4fbb-81ad-c0d225f0a610","whatsapp":"083842064338"}'::jsonb,
    '2026-04-14T04:04:53.095337+00:00',
    '2026-04-14T06:04:49.196712+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    '66c7cfd4-da37-4fbb-81ad-c0d225f0a610',
    '66c7cfd4-da37-4fbb-81ad-c0d225f0a610',
    jsonb_build_object('sub', '66c7cfd4-da37-4fbb-81ad-c0d225f0a610', 'email', 'adityanurkahfi05@gmail.com'),
    'email',
    '66c7cfd4-da37-4fbb-81ad-c0d225f0a610',
    '2026-04-14T04:04:53.095337+00:00',
    '2026-04-14T04:04:53.095337+00:00',
    '2026-04-14T06:04:49.196712+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: ilyasmm1977@gmail.com
  DELETE FROM auth.users WHERE id = '664ccfd4-1488-489d-9d71-3536248ae842' OR email = 'ilyasmm1977@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    '664ccfd4-1488-489d-9d71-3536248ae842',
    'authenticated',
    'authenticated',
    'ilyasmm1977@gmail.com',
    '$2a$10$80.T1sRtxEuOfaGODeUd2O5MwL6w6aJQeTdYToEFbt78ppfBFvLu.',
    '2026-04-02T06:58:44.547712+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"ilyasmm1977@gmail.com","email_verified":true,"full_name":"Ilyas Muhammad Muklis ","phone_verified":false,"sub":"664ccfd4-1488-489d-9d71-3536248ae842"}'::jsonb,
    '2026-04-02T06:58:44.43155+00:00',
    '2026-07-04T13:43:02.704057+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    '664ccfd4-1488-489d-9d71-3536248ae842',
    '664ccfd4-1488-489d-9d71-3536248ae842',
    jsonb_build_object('sub', '664ccfd4-1488-489d-9d71-3536248ae842', 'email', 'ilyasmm1977@gmail.com'),
    'email',
    '664ccfd4-1488-489d-9d71-3536248ae842',
    '2026-04-02T06:58:44.43155+00:00',
    '2026-04-02T06:58:44.43155+00:00',
    '2026-07-04T13:43:02.704057+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: goodteacherok1@gmail.com
  DELETE FROM auth.users WHERE id = '079913b0-e580-4899-aaee-1ef001b60575' OR email = 'goodteacherok1@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    '079913b0-e580-4899-aaee-1ef001b60575',
    'authenticated',
    'authenticated',
    'goodteacherok1@gmail.com',
    '$2a$10$Ia3Tdd2vaSLjIxsei0CYtOrHZY1wbz/oJUV5LNR9ODM94h67ypepS',
    '2026-04-02T13:00:58.4313+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"goodteacherok1@gmail.com","email_verified":true,"full_name":"Arista Widianti","phone_verified":false,"sub":"079913b0-e580-4899-aaee-1ef001b60575","whatsapp":"081334922896"}'::jsonb,
    '2026-04-02T13:00:58.389515+00:00',
    '2026-04-02T13:00:58.451628+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    '079913b0-e580-4899-aaee-1ef001b60575',
    '079913b0-e580-4899-aaee-1ef001b60575',
    jsonb_build_object('sub', '079913b0-e580-4899-aaee-1ef001b60575', 'email', 'goodteacherok1@gmail.com'),
    'email',
    '079913b0-e580-4899-aaee-1ef001b60575',
    '2026-04-02T13:00:58.389515+00:00',
    '2026-04-02T13:00:58.389515+00:00',
    '2026-04-02T13:00:58.451628+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: herusutriman@gmail.com
  DELETE FROM auth.users WHERE id = 'fb9e0996-03ff-4e6f-ad13-5b96f802389d' OR email = 'herusutriman@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    'fb9e0996-03ff-4e6f-ad13-5b96f802389d',
    'authenticated',
    'authenticated',
    'herusutriman@gmail.com',
    '$2a$10$vR.4B8DvgK/X66ErJrHzOull.sYQWXm8x0B3PEwRr8WMceVaohckS',
    '2026-04-18T05:40:18.879899+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email_verified":true,"full_name":"Heru","whatsapp":null}'::jsonb,
    '2026-04-18T05:40:18.755545+00:00',
    '2026-07-31T19:55:02.475438+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    'fb9e0996-03ff-4e6f-ad13-5b96f802389d',
    'fb9e0996-03ff-4e6f-ad13-5b96f802389d',
    jsonb_build_object('sub', 'fb9e0996-03ff-4e6f-ad13-5b96f802389d', 'email', 'herusutriman@gmail.com'),
    'email',
    'fb9e0996-03ff-4e6f-ad13-5b96f802389d',
    '2026-04-18T05:40:18.755545+00:00',
    '2026-04-18T05:40:18.755545+00:00',
    '2026-07-31T19:55:02.475438+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: mr030601@gmail.com
  DELETE FROM auth.users WHERE id = 'aa788d09-9506-47bd-854f-a31a489c1460' OR email = 'mr030601@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    'aa788d09-9506-47bd-854f-a31a489c1460',
    'authenticated',
    'authenticated',
    'mr030601@gmail.com',
    '$2a$10$8OLK621adUFfLC6FmojFcuXoygZiiMmzigxnG0GMn1.JeSep2Fkcy',
    '2026-04-12T15:48:15.418658+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"mr030601@gmail.com","email_verified":true,"full_name":"Muhammad Rizky Firmansyah","phone_verified":false,"sub":"aa788d09-9506-47bd-854f-a31a489c1460"}'::jsonb,
    '2026-04-12T15:48:15.350241+00:00',
    '2026-04-13T11:45:20.798153+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    'aa788d09-9506-47bd-854f-a31a489c1460',
    'aa788d09-9506-47bd-854f-a31a489c1460',
    jsonb_build_object('sub', 'aa788d09-9506-47bd-854f-a31a489c1460', 'email', 'mr030601@gmail.com'),
    'email',
    'aa788d09-9506-47bd-854f-a31a489c1460',
    '2026-04-12T15:48:15.350241+00:00',
    '2026-04-12T15:48:15.350241+00:00',
    '2026-04-13T11:45:20.798153+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: taufiq@aidukasi.net
  DELETE FROM auth.users WHERE id = '13934bcf-c46d-418d-bdb2-2556848847f9' OR email = 'taufiq@aidukasi.net';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    '13934bcf-c46d-418d-bdb2-2556848847f9',
    'authenticated',
    'authenticated',
    'taufiq@aidukasi.net',
    '$2a$10$cL1kXvHL.iUfdGJ1NJ8GFObYc..4VOWvJLzIN5d6/oCVoXUmHVz2C',
    '2026-04-14T12:36:03.424802+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email_verified":true,"full_name":"M. Taufiq","whatsapp":"08123456789"}'::jsonb,
    '2026-04-14T12:36:03.317867+00:00',
    '2026-08-06T22:20:07.854616+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    '13934bcf-c46d-418d-bdb2-2556848847f9',
    '13934bcf-c46d-418d-bdb2-2556848847f9',
    jsonb_build_object('sub', '13934bcf-c46d-418d-bdb2-2556848847f9', 'email', 'taufiq@aidukasi.net'),
    'email',
    '13934bcf-c46d-418d-bdb2-2556848847f9',
    '2026-04-14T12:36:03.317867+00:00',
    '2026-04-14T12:36:03.317867+00:00',
    '2026-08-06T22:20:07.854616+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: ipaltrust@gmail.com
  DELETE FROM auth.users WHERE id = '72bccb12-7e3c-4176-a154-5b3e8b0629ed' OR email = 'ipaltrust@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    '72bccb12-7e3c-4176-a154-5b3e8b0629ed',
    'authenticated',
    'authenticated',
    'ipaltrust@gmail.com',
    '$2a$10$DOZMFqklwEuf76zJIPnE4.W7Hbe5xtke.08eHFLDySFzmijRac0Jy',
    '2026-04-02T07:09:49.272073+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"ipaltrust@gmail.com","email_verified":true,"full_name":"PakPal","phone_verified":false,"sub":"72bccb12-7e3c-4176-a154-5b3e8b0629ed","whatsapp":"083194026132"}'::jsonb,
    '2026-04-02T07:09:49.194524+00:00',
    '2026-09-13T13:08:26.720705+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    '72bccb12-7e3c-4176-a154-5b3e8b0629ed',
    '72bccb12-7e3c-4176-a154-5b3e8b0629ed',
    jsonb_build_object('sub', '72bccb12-7e3c-4176-a154-5b3e8b0629ed', 'email', 'ipaltrust@gmail.com'),
    'email',
    '72bccb12-7e3c-4176-a154-5b3e8b0629ed',
    '2026-04-02T07:09:49.194524+00:00',
    '2026-04-02T07:09:49.194524+00:00',
    '2026-09-13T13:08:26.720705+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: rizal087@gmail.com
  DELETE FROM auth.users WHERE id = 'c156e343-cf9b-431d-b186-659b6c510789' OR email = 'rizal087@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    'c156e343-cf9b-431d-b186-659b6c510789',
    'authenticated',
    'authenticated',
    'rizal087@gmail.com',
    '$2a$10$yUyTWDJWg5Y8mftWtDoZ..IulA6fJAxJuuutnW1cj7hwhLXF6nPsG',
    '2026-03-13T01:39:49.085121+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"rizal087@gmail.com","email_verified":true,"full_name":"Rizal Hanif S","phone_verified":false,"sub":"c156e343-cf9b-431d-b186-659b6c510789"}'::jsonb,
    '2026-03-13T01:39:49.002539+00:00',
    '2026-07-09T23:06:50.487646+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    'c156e343-cf9b-431d-b186-659b6c510789',
    'c156e343-cf9b-431d-b186-659b6c510789',
    jsonb_build_object('sub', 'c156e343-cf9b-431d-b186-659b6c510789', 'email', 'rizal087@gmail.com'),
    'email',
    'c156e343-cf9b-431d-b186-659b6c510789',
    '2026-03-13T01:39:49.002539+00:00',
    '2026-03-13T01:39:49.002539+00:00',
    '2026-07-09T23:06:50.487646+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: iqbaladji0@gmail.com
  DELETE FROM auth.users WHERE id = '08d9133c-244a-4fd8-b852-bd2e74eeacdf' OR email = 'iqbaladji0@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    '08d9133c-244a-4fd8-b852-bd2e74eeacdf',
    'authenticated',
    'authenticated',
    'iqbaladji0@gmail.com',
    '$2a$10$/suB.B5CX0e1GIeGXk0Tru153KlA6.plPm0G7jdbAeW.qS9kcGDSm',
    '2026-04-05T18:31:37.249879+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"iqbaladji0@gmail.com","email_verified":true,"full_name":"adji iqbal","phone_verified":false,"sub":"08d9133c-244a-4fd8-b852-bd2e74eeacdf","whatsapp":"+62 821-2140-9189"}'::jsonb,
    '2026-04-05T18:31:37.112659+00:00',
    '2026-04-05T18:31:37.326187+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    '08d9133c-244a-4fd8-b852-bd2e74eeacdf',
    '08d9133c-244a-4fd8-b852-bd2e74eeacdf',
    jsonb_build_object('sub', '08d9133c-244a-4fd8-b852-bd2e74eeacdf', 'email', 'iqbaladji0@gmail.com'),
    'email',
    '08d9133c-244a-4fd8-b852-bd2e74eeacdf',
    '2026-04-05T18:31:37.112659+00:00',
    '2026-04-05T18:31:37.112659+00:00',
    '2026-04-05T18:31:37.326187+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: andrian.firmanto@gmail.com
  DELETE FROM auth.users WHERE id = '0c41fc7e-c055-4b0f-8dd6-19f8a7fcee64' OR email = 'andrian.firmanto@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    '0c41fc7e-c055-4b0f-8dd6-19f8a7fcee64',
    'authenticated',
    'authenticated',
    'andrian.firmanto@gmail.com',
    '$2a$10$ssYl1RiloRidvsbhsAmk4uCo.hG4mebtYGO4f92Ec9h50vxXu0phu',
    '2026-04-02T06:54:05.659488+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"andrian.firmanto@gmail.com","email_verified":true,"full_name":"Andrian Firmanto","phone_verified":false,"sub":"0c41fc7e-c055-4b0f-8dd6-19f8a7fcee64","whatsapp":"085257566933"}'::jsonb,
    '2026-04-02T06:54:05.61189+00:00',
    '2026-04-16T03:45:17.405173+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    '0c41fc7e-c055-4b0f-8dd6-19f8a7fcee64',
    '0c41fc7e-c055-4b0f-8dd6-19f8a7fcee64',
    jsonb_build_object('sub', '0c41fc7e-c055-4b0f-8dd6-19f8a7fcee64', 'email', 'andrian.firmanto@gmail.com'),
    'email',
    '0c41fc7e-c055-4b0f-8dd6-19f8a7fcee64',
    '2026-04-02T06:54:05.61189+00:00',
    '2026-04-02T06:54:05.61189+00:00',
    '2026-04-16T03:45:17.405173+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: apagarank@gmail.com
  DELETE FROM auth.users WHERE id = '209adca4-2230-4254-935e-c8a8d0f9e3ff' OR email = 'apagarank@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    '209adca4-2230-4254-935e-c8a8d0f9e3ff',
    'authenticated',
    'authenticated',
    'apagarank@gmail.com',
    '$2a$10$2UlillbY82KnfEBPS8F6Pe7JIWmzdF.D.kqduaJxSXQ.JLVK5iyne',
    '2026-04-02T07:45:46.963103+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"apagarank@gmail.com","email_verified":true,"full_name":"Gustito ","phone_verified":false,"sub":"209adca4-2230-4254-935e-c8a8d0f9e3ff","whatsapp":"081244139827"}'::jsonb,
    '2026-04-02T07:45:46.862566+00:00',
    '2026-08-11T03:47:25.208271+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    '209adca4-2230-4254-935e-c8a8d0f9e3ff',
    '209adca4-2230-4254-935e-c8a8d0f9e3ff',
    jsonb_build_object('sub', '209adca4-2230-4254-935e-c8a8d0f9e3ff', 'email', 'apagarank@gmail.com'),
    'email',
    '209adca4-2230-4254-935e-c8a8d0f9e3ff',
    '2026-04-02T07:45:46.862566+00:00',
    '2026-04-02T07:45:46.862566+00:00',
    '2026-08-11T03:47:25.208271+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: elfrid.oetmusu7@gmail.com
  DELETE FROM auth.users WHERE id = '0c52b5fb-167b-44d7-a02c-7241f3ccebe8' OR email = 'elfrid.oetmusu7@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    '0c52b5fb-167b-44d7-a02c-7241f3ccebe8',
    'authenticated',
    'authenticated',
    'elfrid.oetmusu7@gmail.com',
    '$2a$10$wu9bVTCQhkcJrx47gmiYY.0AF6FyZdl3MFlEW7jbHQGN3iPyibm96',
    '2026-03-29T05:46:17.264609+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"elfrid.oetmusu7@gmail.com","email_verified":true,"full_name":"Elfrid Oetmusu","phone_verified":false,"sub":"0c52b5fb-167b-44d7-a02c-7241f3ccebe8","whatsapp":"085234003831 "}'::jsonb,
    '2026-03-29T05:46:17.169353+00:00',
    '2026-08-07T02:27:14.199312+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    '0c52b5fb-167b-44d7-a02c-7241f3ccebe8',
    '0c52b5fb-167b-44d7-a02c-7241f3ccebe8',
    jsonb_build_object('sub', '0c52b5fb-167b-44d7-a02c-7241f3ccebe8', 'email', 'elfrid.oetmusu7@gmail.com'),
    'email',
    '0c52b5fb-167b-44d7-a02c-7241f3ccebe8',
    '2026-03-29T05:46:17.169353+00:00',
    '2026-03-29T05:46:17.169353+00:00',
    '2026-08-07T02:27:14.199312+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: juniartopurnomo@smpbss.sch.id
  DELETE FROM auth.users WHERE id = 'b5b2b966-36d3-471d-84e7-2a4308360199' OR email = 'juniartopurnomo@smpbss.sch.id';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    'b5b2b966-36d3-471d-84e7-2a4308360199',
    'authenticated',
    'authenticated',
    'juniartopurnomo@smpbss.sch.id',
    '$2a$10$/Oi.mUHAgzLWawPToRbTqu0.wts7/Ib8OUo3knQZfPK88kjMDE9pi',
    '2026-04-19T05:20:06.207274+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"juniartopurnomo@smpbss.sch.id","email_verified":true,"full_name":"Juniarto Purnomo","phone_verified":false,"sub":"b5b2b966-36d3-471d-84e7-2a4308360199","whatsapp":"085785784745"}'::jsonb,
    '2026-04-19T05:20:06.104366+00:00',
    '2026-04-19T05:20:06.256113+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    'b5b2b966-36d3-471d-84e7-2a4308360199',
    'b5b2b966-36d3-471d-84e7-2a4308360199',
    jsonb_build_object('sub', 'b5b2b966-36d3-471d-84e7-2a4308360199', 'email', 'juniartopurnomo@smpbss.sch.id'),
    'email',
    'b5b2b966-36d3-471d-84e7-2a4308360199',
    '2026-04-19T05:20:06.104366+00:00',
    '2026-04-19T05:20:06.104366+00:00',
    '2026-04-19T05:20:06.256113+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: irmaniyah04@gmail.com
  DELETE FROM auth.users WHERE id = '3490cd83-ea96-434d-b84f-d01f6225f6a6' OR email = 'irmaniyah04@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    '3490cd83-ea96-434d-b84f-d01f6225f6a6',
    'authenticated',
    'authenticated',
    'irmaniyah04@gmail.com',
    '$2a$10$jyv2fF.wxKcC/2VdnoS1uOLRnb9Val6Ubfr.VHO2oJvsmH3Tg/bcm',
    '2026-04-24T13:14:39.071333+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"irmaniyah04@gmail.com","email_verified":true,"full_name":"Irma","phone_verified":false,"sub":"3490cd83-ea96-434d-b84f-d01f6225f6a6","whatsapp":"085799898939"}'::jsonb,
    '2026-04-24T13:14:38.940669+00:00',
    '2026-05-26T16:02:10.496884+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    '3490cd83-ea96-434d-b84f-d01f6225f6a6',
    '3490cd83-ea96-434d-b84f-d01f6225f6a6',
    jsonb_build_object('sub', '3490cd83-ea96-434d-b84f-d01f6225f6a6', 'email', 'irmaniyah04@gmail.com'),
    'email',
    '3490cd83-ea96-434d-b84f-d01f6225f6a6',
    '2026-04-24T13:14:38.940669+00:00',
    '2026-04-24T13:14:38.940669+00:00',
    '2026-05-26T16:02:10.496884+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: nafhin3@gmail.com
  DELETE FROM auth.users WHERE id = 'c49c8554-4937-429e-abf8-0fefd7793cbf' OR email = 'nafhin3@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    'c49c8554-4937-429e-abf8-0fefd7793cbf',
    'authenticated',
    'authenticated',
    'nafhin3@gmail.com',
    '$2a$10$eOJRS7UWQ5F0JLD79uG9hOMu.Y8YcU27e2lRPLQ1opq4DVSL79OIC',
    '2026-04-27T01:32:51.154421+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email_verified":true,"full_name":"Hanafi","whatsapp":null}'::jsonb,
    '2026-04-27T01:32:51.047645+00:00',
    '2026-08-09T16:18:41.403048+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    'c49c8554-4937-429e-abf8-0fefd7793cbf',
    'c49c8554-4937-429e-abf8-0fefd7793cbf',
    jsonb_build_object('sub', 'c49c8554-4937-429e-abf8-0fefd7793cbf', 'email', 'nafhin3@gmail.com'),
    'email',
    'c49c8554-4937-429e-abf8-0fefd7793cbf',
    '2026-04-27T01:32:51.047645+00:00',
    '2026-04-27T01:32:51.047645+00:00',
    '2026-08-09T16:18:41.403048+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: yunilatifa@gmail.com
  DELETE FROM auth.users WHERE id = '35ca8636-bec4-40c7-8687-633dec56016f' OR email = 'yunilatifa@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    '35ca8636-bec4-40c7-8687-633dec56016f',
    'authenticated',
    'authenticated',
    'yunilatifa@gmail.com',
    '$2a$10$sqMFY0Rl6ujFckWqrfAkJOEKYhL/QlFMAwcBISdRiPLRZx63snrPy',
    '2026-06-05T01:08:31.781634+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"yunilatifa@gmail.com","email_verified":true,"full_name":"YUNI LATIFA","phone_verified":false,"sub":"35ca8636-bec4-40c7-8687-633dec56016f"}'::jsonb,
    '2026-06-05T01:08:31.604533+00:00',
    '2026-06-05T01:08:31.864204+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    '35ca8636-bec4-40c7-8687-633dec56016f',
    '35ca8636-bec4-40c7-8687-633dec56016f',
    jsonb_build_object('sub', '35ca8636-bec4-40c7-8687-633dec56016f', 'email', 'yunilatifa@gmail.com'),
    'email',
    '35ca8636-bec4-40c7-8687-633dec56016f',
    '2026-06-05T01:08:31.604533+00:00',
    '2026-06-05T01:08:31.604533+00:00',
    '2026-06-05T01:08:31.864204+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: rumahdigitalwatampone@gmail.com
  DELETE FROM auth.users WHERE id = '3d64db73-475b-4861-9060-1918a63b0ca2' OR email = 'rumahdigitalwatampone@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    '3d64db73-475b-4861-9060-1918a63b0ca2',
    'authenticated',
    'authenticated',
    'rumahdigitalwatampone@gmail.com',
    '$2a$10$7sf0Y2H9UAP3f5a6r5p1qu9vusTdOH3ymYFyXpzR0DjtJPw1ZQKPO',
    '2026-04-27T05:57:38.341919+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"rumahdigitalwatampone@gmail.com","email_verified":true,"full_name":"Febryanto Boney","phone_verified":false,"sub":"3d64db73-475b-4861-9060-1918a63b0ca2","whatsapp":"085162699789"}'::jsonb,
    '2026-04-27T05:57:38.231697+00:00',
    '2026-06-03T06:10:00.022163+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    '3d64db73-475b-4861-9060-1918a63b0ca2',
    '3d64db73-475b-4861-9060-1918a63b0ca2',
    jsonb_build_object('sub', '3d64db73-475b-4861-9060-1918a63b0ca2', 'email', 'rumahdigitalwatampone@gmail.com'),
    'email',
    '3d64db73-475b-4861-9060-1918a63b0ca2',
    '2026-04-27T05:57:38.231697+00:00',
    '2026-04-27T05:57:38.231697+00:00',
    '2026-06-03T06:10:00.022163+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: frwakhid@gmail.com
  DELETE FROM auth.users WHERE id = '344ab86c-255d-4aa8-aa56-9050b0050c5c' OR email = 'frwakhid@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    '344ab86c-255d-4aa8-aa56-9050b0050c5c',
    'authenticated',
    'authenticated',
    'frwakhid@gmail.com',
    '$2a$10$nJf/5Sbk6XmzNxlOetMdlOjNYbg5tRJWVrjqFARi.za2O2erKz1da',
    '2026-05-12T06:13:08.447178+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"frwakhid@gmail.com","email_verified":true,"full_name":"FR Wakhid","phone_verified":false,"sub":"344ab86c-255d-4aa8-aa56-9050b0050c5c","whatsapp":"082336933181"}'::jsonb,
    '2026-05-12T06:13:08.276266+00:00',
    '2026-08-01T07:27:54.879587+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    '344ab86c-255d-4aa8-aa56-9050b0050c5c',
    '344ab86c-255d-4aa8-aa56-9050b0050c5c',
    jsonb_build_object('sub', '344ab86c-255d-4aa8-aa56-9050b0050c5c', 'email', 'frwakhid@gmail.com'),
    'email',
    '344ab86c-255d-4aa8-aa56-9050b0050c5c',
    '2026-05-12T06:13:08.276266+00:00',
    '2026-05-12T06:13:08.276266+00:00',
    '2026-08-01T07:27:54.879587+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: ilmansayil@gmail.com
  DELETE FROM auth.users WHERE id = '703a8ce2-57fb-436c-b8cd-772caeea583d' OR email = 'ilmansayil@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    '703a8ce2-57fb-436c-b8cd-772caeea583d',
    'authenticated',
    'authenticated',
    'ilmansayil@gmail.com',
    '$2a$10$R42EVVA6iDvHFtVA3yzkBeMC6ZIapoP.kAHm3VSUV8ZNv4.2I.bWG',
    '2026-06-16T09:00:32.34925+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"ilmansayil@gmail.com","email_verified":true,"full_name":"Iman ilman","phone_verified":false,"sub":"703a8ce2-57fb-436c-b8cd-772caeea583d","whatsapp":"08981178358"}'::jsonb,
    '2026-06-16T09:00:32.249274+00:00',
    '2026-06-29T07:56:22.296956+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    '703a8ce2-57fb-436c-b8cd-772caeea583d',
    '703a8ce2-57fb-436c-b8cd-772caeea583d',
    jsonb_build_object('sub', '703a8ce2-57fb-436c-b8cd-772caeea583d', 'email', 'ilmansayil@gmail.com'),
    'email',
    '703a8ce2-57fb-436c-b8cd-772caeea583d',
    '2026-06-16T09:00:32.249274+00:00',
    '2026-06-16T09:00:32.249274+00:00',
    '2026-06-29T07:56:22.296956+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: fahzen18@gmail.com
  DELETE FROM auth.users WHERE id = 'd9c2dd72-d344-43ce-90aa-b798265e7e8b' OR email = 'fahzen18@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    'd9c2dd72-d344-43ce-90aa-b798265e7e8b',
    'authenticated',
    'authenticated',
    'fahzen18@gmail.com',
    '$2a$10$DX3XA8JfDugS9dbnrp9hHugjf.YQkzXzR47JBPbZ9t0XMKVMz0YXS',
    '2026-05-20T14:56:05.728391+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"fahzen18@gmail.com","email_verified":true,"full_name":"Fahzen Rokhli","phone_verified":false,"sub":"d9c2dd72-d344-43ce-90aa-b798265e7e8b","whatsapp":"082333037505"}'::jsonb,
    '2026-05-20T14:56:05.528254+00:00',
    '2026-05-20T15:58:09.095864+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    'd9c2dd72-d344-43ce-90aa-b798265e7e8b',
    'd9c2dd72-d344-43ce-90aa-b798265e7e8b',
    jsonb_build_object('sub', 'd9c2dd72-d344-43ce-90aa-b798265e7e8b', 'email', 'fahzen18@gmail.com'),
    'email',
    'd9c2dd72-d344-43ce-90aa-b798265e7e8b',
    '2026-05-20T14:56:05.528254+00:00',
    '2026-05-20T14:56:05.528254+00:00',
    '2026-05-20T15:58:09.095864+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: rianlabscorner@gmail.com
  DELETE FROM auth.users WHERE id = '072f8f91-3983-4d4c-b23d-68eba341d201' OR email = 'rianlabscorner@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    '072f8f91-3983-4d4c-b23d-68eba341d201',
    'authenticated',
    'authenticated',
    'rianlabscorner@gmail.com',
    '$2a$10$ESxHHoNeEKSYeDAMpBOYnutnM8gBfG34LP61kJ3Coq0V02Kv8dEai',
    '2026-04-26T08:36:06.010262+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"rianlabscorner@gmail.com","email_verified":true,"full_name":"Rian Ariyana Putra","phone_verified":false,"sub":"072f8f91-3983-4d4c-b23d-68eba341d201","whatsapp":"089621428607"}'::jsonb,
    '2026-04-26T08:36:05.867295+00:00',
    '2026-07-24T07:57:54.02378+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    '072f8f91-3983-4d4c-b23d-68eba341d201',
    '072f8f91-3983-4d4c-b23d-68eba341d201',
    jsonb_build_object('sub', '072f8f91-3983-4d4c-b23d-68eba341d201', 'email', 'rianlabscorner@gmail.com'),
    'email',
    '072f8f91-3983-4d4c-b23d-68eba341d201',
    '2026-04-26T08:36:05.867295+00:00',
    '2026-04-26T08:36:05.867295+00:00',
    '2026-07-24T07:57:54.02378+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: aidukasinet@gmail.com
  DELETE FROM auth.users WHERE id = '260a3761-e8d7-4045-907b-7b7aa5e3634c' OR email = 'aidukasinet@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    '260a3761-e8d7-4045-907b-7b7aa5e3634c',
    'authenticated',
    'authenticated',
    'aidukasinet@gmail.com',
    '$2a$10$JPZ/P2ta9bAKHnWC1N52LODkrubp8Y2ltEiHHO5QaEWOdyhJ3Cf7e',
    '2026-06-20T05:40:44.865826+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email_verified":true}'::jsonb,
    '2026-06-20T05:40:44.786475+00:00',
    '2026-08-12T08:20:18.000635+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    '260a3761-e8d7-4045-907b-7b7aa5e3634c',
    '260a3761-e8d7-4045-907b-7b7aa5e3634c',
    jsonb_build_object('sub', '260a3761-e8d7-4045-907b-7b7aa5e3634c', 'email', 'aidukasinet@gmail.com'),
    'email',
    '260a3761-e8d7-4045-907b-7b7aa5e3634c',
    '2026-06-20T05:40:44.786475+00:00',
    '2026-06-20T05:40:44.786475+00:00',
    '2026-08-12T08:20:18.000635+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: azlan@madrasah.id
  DELETE FROM auth.users WHERE id = '34720a19-2e76-488f-af85-66ad88e6bba0' OR email = 'azlan@madrasah.id';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    '34720a19-2e76-488f-af85-66ad88e6bba0',
    'authenticated',
    'authenticated',
    'azlan@madrasah.id',
    '$2a$10$8xIbwUmR.jfOH9K7JhT2jO8a6HhNIvbhAahWIIuhCdiXAZc/GJ.sC',
    '2026-06-23T12:55:19.49515+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"azlan@madrasah.id","email_verified":true,"full_name":"Azlan Andaru","phone_verified":false,"sub":"34720a19-2e76-488f-af85-66ad88e6bba0","whatsapp":"08114442914"}'::jsonb,
    '2026-06-23T12:55:19.384014+00:00',
    '2026-09-13T12:40:45.026754+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    '34720a19-2e76-488f-af85-66ad88e6bba0',
    '34720a19-2e76-488f-af85-66ad88e6bba0',
    jsonb_build_object('sub', '34720a19-2e76-488f-af85-66ad88e6bba0', 'email', 'azlan@madrasah.id'),
    'email',
    '34720a19-2e76-488f-af85-66ad88e6bba0',
    '2026-06-23T12:55:19.384014+00:00',
    '2026-06-23T12:55:19.384014+00:00',
    '2026-09-13T12:40:45.026754+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: khusenahmed11@gmail.com
  DELETE FROM auth.users WHERE id = '621df397-56b5-40ac-818e-e4160a38e68c' OR email = 'khusenahmed11@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    '621df397-56b5-40ac-818e-e4160a38e68c',
    'authenticated',
    'authenticated',
    'khusenahmed11@gmail.com',
    '$2a$10$eq26D6/4qS.z5NFP6Zbj/elduKF35V39OX3w/lZhIG72mEOiU7VF.',
    '2026-05-10T14:02:12.190531+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"khusenahmed11@gmail.com","email_verified":true,"full_name":"Muhammad khuzain","phone_verified":false,"sub":"621df397-56b5-40ac-818e-e4160a38e68c","whatsapp":"085157413387"}'::jsonb,
    '2026-05-10T14:02:12.102175+00:00',
    '2026-07-29T04:26:13.226315+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    '621df397-56b5-40ac-818e-e4160a38e68c',
    '621df397-56b5-40ac-818e-e4160a38e68c',
    jsonb_build_object('sub', '621df397-56b5-40ac-818e-e4160a38e68c', 'email', 'khusenahmed11@gmail.com'),
    'email',
    '621df397-56b5-40ac-818e-e4160a38e68c',
    '2026-05-10T14:02:12.102175+00:00',
    '2026-05-10T14:02:12.102175+00:00',
    '2026-07-29T04:26:13.226315+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: novianandaaa7@gmail.com
  DELETE FROM auth.users WHERE id = '363f0edb-5a8f-4a15-a924-c870118f12d5' OR email = 'novianandaaa7@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    '363f0edb-5a8f-4a15-a924-c870118f12d5',
    'authenticated',
    'authenticated',
    'novianandaaa7@gmail.com',
    '$2a$10$ncki2aQEzhwSI34zqxhIZOWsj9DHPrAKJiPINgp1lymh/0YlKLjfq',
    '2026-07-12T05:06:09.155687+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"novianandaaa7@gmail.com","email_verified":true,"full_name":"Noviananda Abdul Aziz","phone_verified":false,"sub":"363f0edb-5a8f-4a15-a924-c870118f12d5"}'::jsonb,
    '2026-07-12T05:06:09.025141+00:00',
    '2026-07-19T06:43:00.474075+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    '363f0edb-5a8f-4a15-a924-c870118f12d5',
    '363f0edb-5a8f-4a15-a924-c870118f12d5',
    jsonb_build_object('sub', '363f0edb-5a8f-4a15-a924-c870118f12d5', 'email', 'novianandaaa7@gmail.com'),
    'email',
    '363f0edb-5a8f-4a15-a924-c870118f12d5',
    '2026-07-12T05:06:09.025141+00:00',
    '2026-07-12T05:06:09.025141+00:00',
    '2026-07-19T06:43:00.474075+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: geraiusahaku@gmail.com
  DELETE FROM auth.users WHERE id = 'ef73fbfc-fca3-46dd-9527-0b55c5126fc6' OR email = 'geraiusahaku@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    'ef73fbfc-fca3-46dd-9527-0b55c5126fc6',
    'authenticated',
    'authenticated',
    'geraiusahaku@gmail.com',
    '$2a$10$RGg789XM5kkvtNuhh9q.w.Rp6fSK8i.mTdv80I7W5hJmHXjnxn6Y2',
    '2026-06-23T17:49:29.018393+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"geraiusahaku@gmail.com","email_verified":true,"full_name":"Masroni","phone_verified":false,"sub":"ef73fbfc-fca3-46dd-9527-0b55c5126fc6","whatsapp":"089694995506"}'::jsonb,
    '2026-06-23T17:49:28.909342+00:00',
    '2026-08-19T07:40:08.046226+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    'ef73fbfc-fca3-46dd-9527-0b55c5126fc6',
    'ef73fbfc-fca3-46dd-9527-0b55c5126fc6',
    jsonb_build_object('sub', 'ef73fbfc-fca3-46dd-9527-0b55c5126fc6', 'email', 'geraiusahaku@gmail.com'),
    'email',
    'ef73fbfc-fca3-46dd-9527-0b55c5126fc6',
    '2026-06-23T17:49:28.909342+00:00',
    '2026-06-23T17:49:28.909342+00:00',
    '2026-08-19T07:40:08.046226+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: sahabateducation.id@gmail.com
  DELETE FROM auth.users WHERE id = '8aebcb99-896a-488e-9875-f67a3c03797e' OR email = 'sahabateducation.id@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    '8aebcb99-896a-488e-9875-f67a3c03797e',
    'authenticated',
    'authenticated',
    'sahabateducation.id@gmail.com',
    '$2a$10$PWt1MAJbvBJcgfENtoQSD.8pSckPxRv3kEJ775hpVA7POaMbRXNj6',
    '2026-06-24T00:40:09.280131+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"sahabateducation.id@gmail.com","email_verified":true,"full_name":"Mujianto","phone_verified":false,"sub":"8aebcb99-896a-488e-9875-f67a3c03797e","whatsapp":"081350023449"}'::jsonb,
    '2026-06-24T00:40:09.195032+00:00',
    '2026-09-13T10:01:59.904185+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    '8aebcb99-896a-488e-9875-f67a3c03797e',
    '8aebcb99-896a-488e-9875-f67a3c03797e',
    jsonb_build_object('sub', '8aebcb99-896a-488e-9875-f67a3c03797e', 'email', 'sahabateducation.id@gmail.com'),
    'email',
    '8aebcb99-896a-488e-9875-f67a3c03797e',
    '2026-06-24T00:40:09.195032+00:00',
    '2026-06-24T00:40:09.195032+00:00',
    '2026-09-13T10:01:59.904185+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: gurubertumbuh.id@gmail.com
  DELETE FROM auth.users WHERE id = '2306e247-fced-47b2-90a3-264963d8dd2b' OR email = 'gurubertumbuh.id@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    '2306e247-fced-47b2-90a3-264963d8dd2b',
    'authenticated',
    'authenticated',
    'gurubertumbuh.id@gmail.com',
    '$2a$10$y8JSEj3XfgdBha6bjHN6WOu6pYKlOCGHMuAoiY/dwESfHOT4LIu4W',
    '2026-07-09T06:05:10.455308+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"gurubertumbuh.id@gmail.com","email_verified":true,"full_name":"Rian Ariyana Putra","phone_verified":false,"sub":"2306e247-fced-47b2-90a3-264963d8dd2b"}'::jsonb,
    '2026-07-09T06:05:10.264907+00:00',
    '2026-08-09T15:39:40.911609+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    '2306e247-fced-47b2-90a3-264963d8dd2b',
    '2306e247-fced-47b2-90a3-264963d8dd2b',
    jsonb_build_object('sub', '2306e247-fced-47b2-90a3-264963d8dd2b', 'email', 'gurubertumbuh.id@gmail.com'),
    'email',
    '2306e247-fced-47b2-90a3-264963d8dd2b',
    '2026-07-09T06:05:10.264907+00:00',
    '2026-07-09T06:05:10.264907+00:00',
    '2026-08-09T15:39:40.911609+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: mahirppt@gmail.com
  DELETE FROM auth.users WHERE id = '291d64bd-1d3e-4b64-b696-80fcfeaedbe9' OR email = 'mahirppt@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    '291d64bd-1d3e-4b64-b696-80fcfeaedbe9',
    'authenticated',
    'authenticated',
    'mahirppt@gmail.com',
    '$2a$10$f9lXZHv1yMzgi23IKopv7u9QOkC41SPppvN/b18NsYUQGrqu1Uqdy',
    '2026-06-26T03:56:10.17177+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"mahirppt@gmail.com","email_verified":true,"full_name":"Marogi","phone_verified":false,"sub":"291d64bd-1d3e-4b64-b696-80fcfeaedbe9"}'::jsonb,
    '2026-06-26T03:56:09.999168+00:00',
    '2026-06-26T03:56:10.26019+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    '291d64bd-1d3e-4b64-b696-80fcfeaedbe9',
    '291d64bd-1d3e-4b64-b696-80fcfeaedbe9',
    jsonb_build_object('sub', '291d64bd-1d3e-4b64-b696-80fcfeaedbe9', 'email', 'mahirppt@gmail.com'),
    'email',
    '291d64bd-1d3e-4b64-b696-80fcfeaedbe9',
    '2026-06-26T03:56:09.999168+00:00',
    '2026-06-26T03:56:09.999168+00:00',
    '2026-06-26T03:56:10.26019+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: rabiatulraina8@gmail.com
  DELETE FROM auth.users WHERE id = 'dc8383e0-3461-4021-b951-1a54f4138d84' OR email = 'rabiatulraina8@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    'dc8383e0-3461-4021-b951-1a54f4138d84',
    'authenticated',
    'authenticated',
    'rabiatulraina8@gmail.com',
    '$2a$10$xnV5H0LISKishJHlZUmOSOno.2zOkpFc9GxhgO3H4JtHfR4VahNdm',
    '2026-07-05T03:26:47.452513+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"rabiatulraina8@gmail.com","email_verified":true,"full_name":"RAINA RABIATUL AWALIYAH","phone_verified":false,"sub":"dc8383e0-3461-4021-b951-1a54f4138d84","whatsapp":"089638052254"}'::jsonb,
    '2026-07-05T03:26:47.331642+00:00',
    '2026-07-05T04:32:07.776438+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    'dc8383e0-3461-4021-b951-1a54f4138d84',
    'dc8383e0-3461-4021-b951-1a54f4138d84',
    jsonb_build_object('sub', 'dc8383e0-3461-4021-b951-1a54f4138d84', 'email', 'rabiatulraina8@gmail.com'),
    'email',
    'dc8383e0-3461-4021-b951-1a54f4138d84',
    '2026-07-05T03:26:47.331642+00:00',
    '2026-07-05T03:26:47.331642+00:00',
    '2026-07-05T04:32:07.776438+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: wahyurizal1@gmail.com
  DELETE FROM auth.users WHERE id = 'd15f35b2-a4f7-4599-aad5-a5cb590945fc' OR email = 'wahyurizal1@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    'd15f35b2-a4f7-4599-aad5-a5cb590945fc',
    'authenticated',
    'authenticated',
    'wahyurizal1@gmail.com',
    '$2a$10$T.c7hiJH/c6a8J74fBMUZ.4AzhGivuLSzf3YvL4HCcHjX/fJPgvae',
    '2026-07-08T10:41:50.793364+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"wahyurizal1@gmail.com","email_verified":true,"full_name":"Wahyu","phone_verified":false,"sub":"d15f35b2-a4f7-4599-aad5-a5cb590945fc"}'::jsonb,
    '2026-07-08T10:41:50.672745+00:00',
    '2026-07-31T01:35:31.332557+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    'd15f35b2-a4f7-4599-aad5-a5cb590945fc',
    'd15f35b2-a4f7-4599-aad5-a5cb590945fc',
    jsonb_build_object('sub', 'd15f35b2-a4f7-4599-aad5-a5cb590945fc', 'email', 'wahyurizal1@gmail.com'),
    'email',
    'd15f35b2-a4f7-4599-aad5-a5cb590945fc',
    '2026-07-08T10:41:50.672745+00:00',
    '2026-07-08T10:41:50.672745+00:00',
    '2026-07-31T01:35:31.332557+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: d2k.net@gmail.com
  DELETE FROM auth.users WHERE id = '8d1e85dd-a63c-4f53-a865-004b48581c33' OR email = 'd2k.net@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    '8d1e85dd-a63c-4f53-a865-004b48581c33',
    'authenticated',
    'authenticated',
    'd2k.net@gmail.com',
    '$2a$10$gfV4uCZPRUkoJPsI37jZSOiIfuHe1xbj256.2itBz7XgrJ2oHO.4y',
    '2026-06-30T14:08:45.087549+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"d2k.net@gmail.com","email_verified":true,"full_name":"didik kiswoyo","phone_verified":false,"sub":"8d1e85dd-a63c-4f53-a865-004b48581c33","whatsapp":"081216082338"}'::jsonb,
    '2026-06-30T14:08:44.933616+00:00',
    '2026-07-01T06:31:54.605472+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    '8d1e85dd-a63c-4f53-a865-004b48581c33',
    '8d1e85dd-a63c-4f53-a865-004b48581c33',
    jsonb_build_object('sub', '8d1e85dd-a63c-4f53-a865-004b48581c33', 'email', 'd2k.net@gmail.com'),
    'email',
    '8d1e85dd-a63c-4f53-a865-004b48581c33',
    '2026-06-30T14:08:44.933616+00:00',
    '2026-06-30T14:08:44.933616+00:00',
    '2026-07-01T06:31:54.605472+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: ocinpriatna@gmail.com
  DELETE FROM auth.users WHERE id = 'b078099d-614d-4ee1-a193-0e2d55881aa2' OR email = 'ocinpriatna@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    'b078099d-614d-4ee1-a193-0e2d55881aa2',
    'authenticated',
    'authenticated',
    'ocinpriatna@gmail.com',
    '$2a$10$azXDYeO0tYAZU/qufk6Jie4wF0qZidMgkdAkdX2b6s32PcKUqisHe',
    '2026-07-13T06:09:23.111929+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"ocinpriatna@gmail.com","email_verified":true,"full_name":"Ocin priatna","phone_verified":false,"sub":"b078099d-614d-4ee1-a193-0e2d55881aa2","whatsapp":"085159956016"}'::jsonb,
    '2026-07-13T06:09:22.944754+00:00',
    '2026-07-13T06:09:23.173524+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    'b078099d-614d-4ee1-a193-0e2d55881aa2',
    'b078099d-614d-4ee1-a193-0e2d55881aa2',
    jsonb_build_object('sub', 'b078099d-614d-4ee1-a193-0e2d55881aa2', 'email', 'ocinpriatna@gmail.com'),
    'email',
    'b078099d-614d-4ee1-a193-0e2d55881aa2',
    '2026-07-13T06:09:22.944754+00:00',
    '2026-07-13T06:09:22.944754+00:00',
    '2026-07-13T06:09:23.173524+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: hanafidurgo@gmail.com
  DELETE FROM auth.users WHERE id = '18b7523e-025b-4c04-aa9f-33b9283dfe56' OR email = 'hanafidurgo@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    '18b7523e-025b-4c04-aa9f-33b9283dfe56',
    'authenticated',
    'authenticated',
    'hanafidurgo@gmail.com',
    '$2a$10$l0hbe1h.rmnZ1nxYcwv.ROKTyfr5Egn6lrw.2BWGBs.8UoLCe9GaK',
    '2026-07-08T23:32:01.631001+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"hanafidurgo@gmail.com","email_verified":true,"full_name":"mukhlis hanafi","phone_verified":false,"sub":"18b7523e-025b-4c04-aa9f-33b9283dfe56","whatsapp":"085228036611"}'::jsonb,
    '2026-07-08T23:32:01.407291+00:00',
    '2026-07-18T08:14:00.396726+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    '18b7523e-025b-4c04-aa9f-33b9283dfe56',
    '18b7523e-025b-4c04-aa9f-33b9283dfe56',
    jsonb_build_object('sub', '18b7523e-025b-4c04-aa9f-33b9283dfe56', 'email', 'hanafidurgo@gmail.com'),
    'email',
    '18b7523e-025b-4c04-aa9f-33b9283dfe56',
    '2026-07-08T23:32:01.407291+00:00',
    '2026-07-08T23:32:01.407291+00:00',
    '2026-07-18T08:14:00.396726+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: netramedia.agency@gmail.com
  DELETE FROM auth.users WHERE id = '22edc968-d427-42da-865c-81fa58406faf' OR email = 'netramedia.agency@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    '22edc968-d427-42da-865c-81fa58406faf',
    'authenticated',
    'authenticated',
    'netramedia.agency@gmail.com',
    '$2a$10$6ogzkBe4CIcecApiacL94.1WBn.Tdzm3BljB7bMnI0fV2JB4eU8xy',
    '2026-06-28T14:14:28.372375+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"netramedia.agency@gmail.com","email_verified":true,"full_name":"Netramedia ","phone_verified":false,"sub":"22edc968-d427-42da-865c-81fa58406faf"}'::jsonb,
    '2026-06-28T14:14:28.213467+00:00',
    '2026-08-12T04:13:09.743597+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    '22edc968-d427-42da-865c-81fa58406faf',
    '22edc968-d427-42da-865c-81fa58406faf',
    jsonb_build_object('sub', '22edc968-d427-42da-865c-81fa58406faf', 'email', 'netramedia.agency@gmail.com'),
    'email',
    '22edc968-d427-42da-865c-81fa58406faf',
    '2026-06-28T14:14:28.213467+00:00',
    '2026-06-28T14:14:28.213467+00:00',
    '2026-08-12T04:13:09.743597+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: hamkayns@gmail.com
  DELETE FROM auth.users WHERE id = '35d13451-747e-4a9b-957b-0552545dbaaa' OR email = 'hamkayns@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    '35d13451-747e-4a9b-957b-0552545dbaaa',
    'authenticated',
    'authenticated',
    'hamkayns@gmail.com',
    '$2a$10$RElc0TvYadlda9QsROvBXe2l8gYaUeWGwMIZ3q/bsFI8vM39LOeRW',
    '2026-06-23T16:11:56.467576+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"hamkayns@gmail.com","email_verified":true,"full_name":"Hamka","phone_verified":false,"sub":"35d13451-747e-4a9b-957b-0552545dbaaa","whatsapp":"085299510554"}'::jsonb,
    '2026-06-23T16:11:56.281305+00:00',
    '2026-07-25T07:53:24.074127+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    '35d13451-747e-4a9b-957b-0552545dbaaa',
    '35d13451-747e-4a9b-957b-0552545dbaaa',
    jsonb_build_object('sub', '35d13451-747e-4a9b-957b-0552545dbaaa', 'email', 'hamkayns@gmail.com'),
    'email',
    '35d13451-747e-4a9b-957b-0552545dbaaa',
    '2026-06-23T16:11:56.281305+00:00',
    '2026-06-23T16:11:56.281305+00:00',
    '2026-07-25T07:53:24.074127+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: umarpujakesuma@gmail.com
  DELETE FROM auth.users WHERE id = '9ec323e9-e961-466c-9bc6-f2220c76acbf' OR email = 'umarpujakesuma@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    '9ec323e9-e961-466c-9bc6-f2220c76acbf',
    'authenticated',
    'authenticated',
    'umarpujakesuma@gmail.com',
    '$2a$10$TYfsG2C/Y.KouBlMF9eUvuHHXUw41Xfu5VdwqiHGi0tY68mhcXX9O',
    '2026-07-21T08:05:55.29339+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"umarpujakesuma@gmail.com","email_verified":true,"full_name":"Umar Puja Kesuma","phone_verified":false,"sub":"9ec323e9-e961-466c-9bc6-f2220c76acbf","whatsapp":"085366787629"}'::jsonb,
    '2026-07-21T08:05:55.13137+00:00',
    '2026-07-21T08:05:55.361064+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    '9ec323e9-e961-466c-9bc6-f2220c76acbf',
    '9ec323e9-e961-466c-9bc6-f2220c76acbf',
    jsonb_build_object('sub', '9ec323e9-e961-466c-9bc6-f2220c76acbf', 'email', 'umarpujakesuma@gmail.com'),
    'email',
    '9ec323e9-e961-466c-9bc6-f2220c76acbf',
    '2026-07-21T08:05:55.13137+00:00',
    '2026-07-21T08:05:55.13137+00:00',
    '2026-07-21T08:05:55.361064+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: unnhazel@gmail.com
  DELETE FROM auth.users WHERE id = 'a6153391-3777-49d9-bc65-450693a5aad5' OR email = 'unnhazel@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    'a6153391-3777-49d9-bc65-450693a5aad5',
    'authenticated',
    'authenticated',
    'unnhazel@gmail.com',
    '$2a$10$qngjbx9UjKr7gKKqwB/Wyex7JPCgag5iivKAX2goxfI66Ayvn2kx6',
    '2026-07-29T04:30:45.286117+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"unnhazel@gmail.com","email_verified":true,"full_name":"Muhammad Subchan Munawwar","phone_verified":false,"sub":"a6153391-3777-49d9-bc65-450693a5aad5"}'::jsonb,
    '2026-07-29T04:30:45.238123+00:00',
    '2026-07-31T07:53:52.724349+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    'a6153391-3777-49d9-bc65-450693a5aad5',
    'a6153391-3777-49d9-bc65-450693a5aad5',
    jsonb_build_object('sub', 'a6153391-3777-49d9-bc65-450693a5aad5', 'email', 'unnhazel@gmail.com'),
    'email',
    'a6153391-3777-49d9-bc65-450693a5aad5',
    '2026-07-29T04:30:45.238123+00:00',
    '2026-07-29T04:30:45.238123+00:00',
    '2026-07-31T07:53:52.724349+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: mismifda238@gmail.com
  DELETE FROM auth.users WHERE id = '20c3b9b1-5291-45b9-8c69-dae5008d9070' OR email = 'mismifda238@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    '20c3b9b1-5291-45b9-8c69-dae5008d9070',
    'authenticated',
    'authenticated',
    'mismifda238@gmail.com',
    '$2a$10$oaNMiKgG4THZ9wMyfmAFuuIOcvIPiwMtAZfas0tgHsj04KVlYTaYO',
    '2026-07-28T03:29:53.915778+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"mismifda238@gmail.com","email_verified":true,"full_name":"Mahalli","phone_verified":false,"sub":"20c3b9b1-5291-45b9-8c69-dae5008d9070","whatsapp":"085745816460"}'::jsonb,
    '2026-07-28T03:29:53.776129+00:00',
    '2026-07-28T03:29:53.988898+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    '20c3b9b1-5291-45b9-8c69-dae5008d9070',
    '20c3b9b1-5291-45b9-8c69-dae5008d9070',
    jsonb_build_object('sub', '20c3b9b1-5291-45b9-8c69-dae5008d9070', 'email', 'mismifda238@gmail.com'),
    'email',
    '20c3b9b1-5291-45b9-8c69-dae5008d9070',
    '2026-07-28T03:29:53.776129+00:00',
    '2026-07-28T03:29:53.776129+00:00',
    '2026-07-28T03:29:53.988898+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: ucimasjap45@gmail.com
  DELETE FROM auth.users WHERE id = 'fc1dd554-4db3-4dec-a545-9e3a0edac1ff' OR email = 'ucimasjap45@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    'fc1dd554-4db3-4dec-a545-9e3a0edac1ff',
    'authenticated',
    'authenticated',
    'ucimasjap45@gmail.com',
    '$2a$10$1PPtmkbjRDIxfcyjcbIPsu0n8fZY8rleA3zqtdcbMj1ck7Q6cN0GC',
    '2026-08-04T01:28:33.581653+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"ucimasjap45@gmail.com","email_verified":true,"full_name":"Ociem","phone_verified":false,"sub":"fc1dd554-4db3-4dec-a545-9e3a0edac1ff","whatsapp":"08983690407"}'::jsonb,
    '2026-08-04T01:28:33.45907+00:00',
    '2026-08-04T01:28:33.655621+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    'fc1dd554-4db3-4dec-a545-9e3a0edac1ff',
    'fc1dd554-4db3-4dec-a545-9e3a0edac1ff',
    jsonb_build_object('sub', 'fc1dd554-4db3-4dec-a545-9e3a0edac1ff', 'email', 'ucimasjap45@gmail.com'),
    'email',
    'fc1dd554-4db3-4dec-a545-9e3a0edac1ff',
    '2026-08-04T01:28:33.45907+00:00',
    '2026-08-04T01:28:33.45907+00:00',
    '2026-08-04T01:28:33.655621+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: saverladoangin@gmail.com
  DELETE FROM auth.users WHERE id = '1bf051e0-cc9b-4f2e-8eb6-be59f6e130de' OR email = 'saverladoangin@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    '1bf051e0-cc9b-4f2e-8eb6-be59f6e130de',
    'authenticated',
    'authenticated',
    'saverladoangin@gmail.com',
    '$2a$10$E1RN5biM838u79opklApoeK5lELr/XotmaLDsridp21gmSCtlxe9O',
    '2026-07-28T05:52:44.19863+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"saverladoangin@gmail.com","email_verified":true,"full_name":"Hayu","phone_verified":false,"sub":"1bf051e0-cc9b-4f2e-8eb6-be59f6e130de","whatsapp":"082235131553"}'::jsonb,
    '2026-07-28T05:52:44.065993+00:00',
    '2026-08-07T06:59:42.480167+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    '1bf051e0-cc9b-4f2e-8eb6-be59f6e130de',
    '1bf051e0-cc9b-4f2e-8eb6-be59f6e130de',
    jsonb_build_object('sub', '1bf051e0-cc9b-4f2e-8eb6-be59f6e130de', 'email', 'saverladoangin@gmail.com'),
    'email',
    '1bf051e0-cc9b-4f2e-8eb6-be59f6e130de',
    '2026-07-28T05:52:44.065993+00:00',
    '2026-07-28T05:52:44.065993+00:00',
    '2026-08-07T06:59:42.480167+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: mochyf@duck.com
  DELETE FROM auth.users WHERE id = 'd8dce4b0-1413-4d8e-acb3-32ca82c44ff8' OR email = 'mochyf@duck.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    'd8dce4b0-1413-4d8e-acb3-32ca82c44ff8',
    'authenticated',
    'authenticated',
    'mochyf@duck.com',
    '$2a$10$k0nDwDv8YzGZTTzIni0zzOo20dRgkagkVjgzaE0YTGG/vIpJHMH92',
    '2026-07-29T04:43:14.590792+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"mochyf@duck.com","email_verified":true,"full_name":"jo","phone_verified":false,"sub":"d8dce4b0-1413-4d8e-acb3-32ca82c44ff8","whatsapp":"08"}'::jsonb,
    '2026-07-29T04:43:14.444692+00:00',
    '2026-07-29T04:43:14.664773+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    'd8dce4b0-1413-4d8e-acb3-32ca82c44ff8',
    'd8dce4b0-1413-4d8e-acb3-32ca82c44ff8',
    jsonb_build_object('sub', 'd8dce4b0-1413-4d8e-acb3-32ca82c44ff8', 'email', 'mochyf@duck.com'),
    'email',
    'd8dce4b0-1413-4d8e-acb3-32ca82c44ff8',
    '2026-07-29T04:43:14.444692+00:00',
    '2026-07-29T04:43:14.444692+00:00',
    '2026-07-29T04:43:14.664773+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: pakruri88@gmail.com
  DELETE FROM auth.users WHERE id = '179b4fd4-e530-4714-9d7c-4ecc6317e9df' OR email = 'pakruri88@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    '179b4fd4-e530-4714-9d7c-4ecc6317e9df',
    'authenticated',
    'authenticated',
    'pakruri88@gmail.com',
    '$2a$10$iTQ2dQhx3VvMp0JKBcl51exOkFDQSg.UA4Nd8hveTjkYBiK55WiPW',
    '2026-07-28T15:26:48.718117+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"pakruri88@gmail.com","email_verified":true,"full_name":"choirur rosyidin","phone_verified":false,"sub":"179b4fd4-e530-4714-9d7c-4ecc6317e9df","whatsapp":"085259958448"}'::jsonb,
    '2026-07-28T15:26:48.545424+00:00',
    '2026-07-29T00:25:55.614775+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    '179b4fd4-e530-4714-9d7c-4ecc6317e9df',
    '179b4fd4-e530-4714-9d7c-4ecc6317e9df',
    jsonb_build_object('sub', '179b4fd4-e530-4714-9d7c-4ecc6317e9df', 'email', 'pakruri88@gmail.com'),
    'email',
    '179b4fd4-e530-4714-9d7c-4ecc6317e9df',
    '2026-07-28T15:26:48.545424+00:00',
    '2026-07-28T15:26:48.545424+00:00',
    '2026-07-29T00:25:55.614775+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: nandranaim@gmail.com
  DELETE FROM auth.users WHERE id = '462a60cd-cac5-4388-875f-261c1d244c0e' OR email = 'nandranaim@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    '462a60cd-cac5-4388-875f-261c1d244c0e',
    'authenticated',
    'authenticated',
    'nandranaim@gmail.com',
    '$2a$10$opXirw5mCChvyhe8isdO8OaWxw/8xGWms77eynp6TzKA8zj.YLsFS',
    '2026-08-02T14:07:34.146306+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"nandranaim@gmail.com","email_verified":true,"full_name":"nandra naim","phone_verified":false,"sub":"462a60cd-cac5-4388-875f-261c1d244c0e","whatsapp":"082266261990"}'::jsonb,
    '2026-08-02T14:07:33.99951+00:00',
    '2026-08-02T23:11:09.847914+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    '462a60cd-cac5-4388-875f-261c1d244c0e',
    '462a60cd-cac5-4388-875f-261c1d244c0e',
    jsonb_build_object('sub', '462a60cd-cac5-4388-875f-261c1d244c0e', 'email', 'nandranaim@gmail.com'),
    'email',
    '462a60cd-cac5-4388-875f-261c1d244c0e',
    '2026-08-02T14:07:33.99951+00:00',
    '2026-08-02T14:07:33.99951+00:00',
    '2026-08-02T23:11:09.847914+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: faruqquerdo2@gmail.com
  DELETE FROM auth.users WHERE id = '6dc4c202-dc8e-4300-986a-7f63add02179' OR email = 'faruqquerdo2@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    '6dc4c202-dc8e-4300-986a-7f63add02179',
    'authenticated',
    'authenticated',
    'faruqquerdo2@gmail.com',
    '$2a$10$9fahYvpZQPNy2Pyc.TKAKOa9Ck8eTNcwYSCok3.x1lVIdzK4ojCwi',
    '2026-07-29T07:51:39.303113+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"faruqquerdo2@gmail.com","email_verified":true,"full_name":"Kamataro","phone_verified":false,"sub":"6dc4c202-dc8e-4300-986a-7f63add02179","whatsapp":"085810007551"}'::jsonb,
    '2026-07-29T07:51:39.110926+00:00',
    '2026-07-29T07:52:58.022945+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    '6dc4c202-dc8e-4300-986a-7f63add02179',
    '6dc4c202-dc8e-4300-986a-7f63add02179',
    jsonb_build_object('sub', '6dc4c202-dc8e-4300-986a-7f63add02179', 'email', 'faruqquerdo2@gmail.com'),
    'email',
    '6dc4c202-dc8e-4300-986a-7f63add02179',
    '2026-07-29T07:51:39.110926+00:00',
    '2026-07-29T07:51:39.110926+00:00',
    '2026-07-29T07:52:58.022945+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: fahminhk@gmail.com
  DELETE FROM auth.users WHERE id = '48b51f30-8dd2-4d88-89b3-ad0da3f2c073' OR email = 'fahminhk@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    '48b51f30-8dd2-4d88-89b3-ad0da3f2c073',
    'authenticated',
    'authenticated',
    'fahminhk@gmail.com',
    '$2a$10$wiw2RZChBNEKJthwLL4HaunptU9UCzn9orPGY8GA3aThiU45.GT8a',
    '2026-07-25T22:39:03.426918+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"fahminhk@gmail.com","email_verified":true,"full_name":"Said Fahmi","phone_verified":false,"sub":"48b51f30-8dd2-4d88-89b3-ad0da3f2c073","whatsapp":"085250070152"}'::jsonb,
    '2026-07-25T22:39:03.245763+00:00',
    '2026-08-11T12:20:44.878062+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    '48b51f30-8dd2-4d88-89b3-ad0da3f2c073',
    '48b51f30-8dd2-4d88-89b3-ad0da3f2c073',
    jsonb_build_object('sub', '48b51f30-8dd2-4d88-89b3-ad0da3f2c073', 'email', 'fahminhk@gmail.com'),
    'email',
    '48b51f30-8dd2-4d88-89b3-ad0da3f2c073',
    '2026-07-25T22:39:03.245763+00:00',
    '2026-07-25T22:39:03.245763+00:00',
    '2026-08-11T12:20:44.878062+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: muh.mustafa78@outlook.com
  DELETE FROM auth.users WHERE id = '4f8233bd-caab-4e34-b63f-bbb7d83f19b7' OR email = 'muh.mustafa78@outlook.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    '4f8233bd-caab-4e34-b63f-bbb7d83f19b7',
    'authenticated',
    'authenticated',
    'muh.mustafa78@outlook.com',
    '$2a$10$6QIYVuhhtgGJUck0D44tS.B7xWBoWP.Xbogm8EGZuUcJQCwFtZ.pa',
    '2026-07-29T08:23:44.290117+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"muh.mustafa78@outlook.com","email_verified":true,"full_name":"Muhammad Iman Mustafa","phone_verified":false,"sub":"4f8233bd-caab-4e34-b63f-bbb7d83f19b7","whatsapp":"08115800501"}'::jsonb,
    '2026-07-29T08:23:44.182744+00:00',
    '2026-07-29T08:23:44.350576+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    '4f8233bd-caab-4e34-b63f-bbb7d83f19b7',
    '4f8233bd-caab-4e34-b63f-bbb7d83f19b7',
    jsonb_build_object('sub', '4f8233bd-caab-4e34-b63f-bbb7d83f19b7', 'email', 'muh.mustafa78@outlook.com'),
    'email',
    '4f8233bd-caab-4e34-b63f-bbb7d83f19b7',
    '2026-07-29T08:23:44.182744+00:00',
    '2026-07-29T08:23:44.182744+00:00',
    '2026-07-29T08:23:44.350576+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: kangzacki@gmail.com
  DELETE FROM auth.users WHERE id = 'f477e82e-f017-4463-811b-785210a0b97b' OR email = 'kangzacki@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    'f477e82e-f017-4463-811b-785210a0b97b',
    'authenticated',
    'authenticated',
    'kangzacki@gmail.com',
    '$2a$10$s2V8eUmbxUVord7Ui3LtuOmp7dHPSxf8floQ2C/TejRwqahryACRq',
    '2026-07-29T04:24:53.254053+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"kangzacki@gmail.com","email_verified":true,"full_name":"Muhammad Nurrohim Muzakki","phone_verified":false,"sub":"f477e82e-f017-4463-811b-785210a0b97b","whatsapp":"085706781579"}'::jsonb,
    '2026-07-29T04:24:53.152427+00:00',
    '2026-08-07T03:55:34.78191+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    'f477e82e-f017-4463-811b-785210a0b97b',
    'f477e82e-f017-4463-811b-785210a0b97b',
    jsonb_build_object('sub', 'f477e82e-f017-4463-811b-785210a0b97b', 'email', 'kangzacki@gmail.com'),
    'email',
    'f477e82e-f017-4463-811b-785210a0b97b',
    '2026-07-29T04:24:53.152427+00:00',
    '2026-07-29T04:24:53.152427+00:00',
    '2026-08-07T03:55:34.78191+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: adismpithidayah@gmail.com
  DELETE FROM auth.users WHERE id = 'dd7c8d14-adcb-487c-9135-2baadd79fdce' OR email = 'adismpithidayah@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    'dd7c8d14-adcb-487c-9135-2baadd79fdce',
    'authenticated',
    'authenticated',
    'adismpithidayah@gmail.com',
    '$2a$10$yrs01SDEpzS8cBtKRvmElughbvYAJHvyRW7kWBGBr68M930Y4qEte',
    '2026-08-05T03:15:30.810463+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"adismpithidayah@gmail.com","email_verified":true,"full_name":"Adi Kurniawan","phone_verified":false,"sub":"dd7c8d14-adcb-487c-9135-2baadd79fdce"}'::jsonb,
    '2026-08-05T03:15:30.637928+00:00',
    '2026-08-05T03:15:30.88759+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    'dd7c8d14-adcb-487c-9135-2baadd79fdce',
    'dd7c8d14-adcb-487c-9135-2baadd79fdce',
    jsonb_build_object('sub', 'dd7c8d14-adcb-487c-9135-2baadd79fdce', 'email', 'adismpithidayah@gmail.com'),
    'email',
    'dd7c8d14-adcb-487c-9135-2baadd79fdce',
    '2026-08-05T03:15:30.637928+00:00',
    '2026-08-05T03:15:30.637928+00:00',
    '2026-08-05T03:15:30.88759+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: walidkafiy1215@gmail.com
  DELETE FROM auth.users WHERE id = '3237f821-b054-4b9d-b6e1-d6d75151401e' OR email = 'walidkafiy1215@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    '3237f821-b054-4b9d-b6e1-d6d75151401e',
    'authenticated',
    'authenticated',
    'walidkafiy1215@gmail.com',
    '$2a$10$x18NLbZ09T42S1uCnU7.MOHciUicNyUk1aidrjaPaJ0cwWTwSDDnO',
    '2026-09-10T08:21:17.376924+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"walidkafiy1215@gmail.com","email_verified":true,"full_name":"Walid Yuma Hilmiansyah","phone_verified":false,"sub":"3237f821-b054-4b9d-b6e1-d6d75151401e","whatsapp":"085138687634"}'::jsonb,
    '2026-09-10T08:21:17.22883+00:00',
    '2026-09-10T09:51:57.314814+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    '3237f821-b054-4b9d-b6e1-d6d75151401e',
    '3237f821-b054-4b9d-b6e1-d6d75151401e',
    jsonb_build_object('sub', '3237f821-b054-4b9d-b6e1-d6d75151401e', 'email', 'walidkafiy1215@gmail.com'),
    'email',
    '3237f821-b054-4b9d-b6e1-d6d75151401e',
    '2026-09-10T08:21:17.22883+00:00',
    '2026-09-10T08:21:17.22883+00:00',
    '2026-09-10T09:51:57.314814+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: gustito009@gmail.com
  DELETE FROM auth.users WHERE id = 'd6a677c8-6126-4a00-b2d3-6ae0a9aadc25' OR email = 'gustito009@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    'd6a677c8-6126-4a00-b2d3-6ae0a9aadc25',
    'authenticated',
    'authenticated',
    'gustito009@gmail.com',
    '$2a$10$aqk/aCeGlYKRDsO/CGkTXuizNIG3WjvhkvAOUHlXHWUffTpvEwgRe',
    '2026-08-06T02:42:23.311286+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"gustito009@gmail.com","email_verified":true,"full_name":"Gustito","phone_verified":false,"sub":"d6a677c8-6126-4a00-b2d3-6ae0a9aadc25","whatsapp":"081244139827"}'::jsonb,
    '2026-08-06T02:42:23.160384+00:00',
    '2026-08-11T15:52:45.330173+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    'd6a677c8-6126-4a00-b2d3-6ae0a9aadc25',
    'd6a677c8-6126-4a00-b2d3-6ae0a9aadc25',
    jsonb_build_object('sub', 'd6a677c8-6126-4a00-b2d3-6ae0a9aadc25', 'email', 'gustito009@gmail.com'),
    'email',
    'd6a677c8-6126-4a00-b2d3-6ae0a9aadc25',
    '2026-08-06T02:42:23.160384+00:00',
    '2026-08-06T02:42:23.160384+00:00',
    '2026-08-11T15:52:45.330173+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: eriardianto16@gmail.com
  DELETE FROM auth.users WHERE id = '34e6b82d-cbfb-4c1e-b7c4-56966ea75a25' OR email = 'eriardianto16@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    '34e6b82d-cbfb-4c1e-b7c4-56966ea75a25',
    'authenticated',
    'authenticated',
    'eriardianto16@gmail.com',
    '$2a$10$PP4D/gNslYI2CZYRhXTQs.UJi0uPm.92BVlGA4yzUF6gZ5Kl6M3DW',
    '2026-08-06T11:25:09.245112+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"eriardianto16@gmail.com","email_verified":true,"full_name":"Eri Ardianto","phone_verified":false,"sub":"34e6b82d-cbfb-4c1e-b7c4-56966ea75a25","whatsapp":"082281361601"}'::jsonb,
    '2026-08-06T11:25:09.072929+00:00',
    '2026-08-06T11:25:09.307389+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    '34e6b82d-cbfb-4c1e-b7c4-56966ea75a25',
    '34e6b82d-cbfb-4c1e-b7c4-56966ea75a25',
    jsonb_build_object('sub', '34e6b82d-cbfb-4c1e-b7c4-56966ea75a25', 'email', 'eriardianto16@gmail.com'),
    'email',
    '34e6b82d-cbfb-4c1e-b7c4-56966ea75a25',
    '2026-08-06T11:25:09.072929+00:00',
    '2026-08-06T11:25:09.072929+00:00',
    '2026-08-06T11:25:09.307389+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: iarbanat@gmail.com
  DELETE FROM auth.users WHERE id = '8bb21a0d-19d2-45c9-a40e-66db793d8a18' OR email = 'iarbanat@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    '8bb21a0d-19d2-45c9-a40e-66db793d8a18',
    'authenticated',
    'authenticated',
    'iarbanat@gmail.com',
    '$2a$10$9axFML7oBKnXJ2FiIeeNJOx9IJsTwOVkYvCOnxjFKt6T9eqs4GcR6',
    '2026-09-09T12:06:26.035334+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"iarbanat@gmail.com","email_verified":true,"full_name":"ijo arbanat","phone_verified":false,"sub":"8bb21a0d-19d2-45c9-a40e-66db793d8a18","whatsapp":"0895338395228"}'::jsonb,
    '2026-09-09T12:06:25.904456+00:00',
    '2026-09-09T12:06:26.101746+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    '8bb21a0d-19d2-45c9-a40e-66db793d8a18',
    '8bb21a0d-19d2-45c9-a40e-66db793d8a18',
    jsonb_build_object('sub', '8bb21a0d-19d2-45c9-a40e-66db793d8a18', 'email', 'iarbanat@gmail.com'),
    'email',
    '8bb21a0d-19d2-45c9-a40e-66db793d8a18',
    '2026-09-09T12:06:25.904456+00:00',
    '2026-09-09T12:06:25.904456+00:00',
    '2026-09-09T12:06:26.101746+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

  -- User: silvi.aqua4@gmail.com
  DELETE FROM auth.users WHERE id = '7ffa2952-71b9-4500-a85a-d8ae3c8a55e8' OR email = 'silvi.aqua4@gmail.com';

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    '7ffa2952-71b9-4500-a85a-d8ae3c8a55e8',
    'authenticated',
    'authenticated',
    'silvi.aqua4@gmail.com',
    '$2a$10$kqLjc5HuxhbKcmFidG4.zu4m9Df9ZMflII/6IBBgECqZS1IcZcVyW',
    '2026-08-13T01:35:44.106393+00:00',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"email":"silvi.aqua4@gmail.com","email_verified":true,"full_name":"L.Silvi","phone_verified":false,"sub":"7ffa2952-71b9-4500-a85a-d8ae3c8a55e8","whatsapp":"085815151417"}'::jsonb,
    '2026-08-13T01:35:43.916296+00:00',
    '2026-08-15T02:11:19.85893+00:00',
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    '7ffa2952-71b9-4500-a85a-d8ae3c8a55e8',
    '7ffa2952-71b9-4500-a85a-d8ae3c8a55e8',
    jsonb_build_object('sub', '7ffa2952-71b9-4500-a85a-d8ae3c8a55e8', 'email', 'silvi.aqua4@gmail.com'),
    'email',
    '7ffa2952-71b9-4500-a85a-d8ae3c8a55e8',
    '2026-08-13T01:35:43.916296+00:00',
    '2026-08-13T01:35:43.916296+00:00',
    '2026-08-15T02:11:19.85893+00:00'
  ) ON CONFLICT (provider, provider_id) DO NOTHING;

END $$;
