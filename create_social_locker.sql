-- ============================================================================
-- MIGRATION: Social Locker (Follow-to-Unlock) Settings Table
-- Jalankan di SQL Editor Supabase:
-- https://supabase.com/dashboard/project/vcdetvaxofphwdcsecos/sql
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.social_locker_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  is_enabled BOOLEAN NOT NULL DEFAULT true,
  title TEXT NOT NULL DEFAULT 'Follow untuk Membuka Akses Gratis',
  subtitle TEXT NOT NULL DEFAULT 'Dukung kami dengan mengikuti akun TikTok & YouTube di bawah ini, lalu link download / aplikasi langsung terbuka otomatis!',
  verify_delay_seconds INTEGER NOT NULL DEFAULT 5,
  remember_days INTEGER NOT NULL DEFAULT 30,
  channels JSONB NOT NULL DEFAULT '[]'::jsonb,
  enabled_sections JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.social_locker_settings ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.social_locker_settings TO anon, authenticated;
GRANT ALL ON public.social_locker_settings TO service_role;
GRANT INSERT, UPDATE, DELETE ON public.social_locker_settings TO authenticated;

DROP POLICY IF EXISTS "Public can view social locker settings" ON public.social_locker_settings;
CREATE POLICY "Public can view social locker settings"
  ON public.social_locker_settings FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Admins can manage social locker settings" ON public.social_locker_settings;
CREATE POLICY "Admins can manage social locker settings"
  ON public.social_locker_settings FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_roles.user_id = auth.uid() AND user_roles.role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_roles.user_id = auth.uid() AND user_roles.role = 'admin'
    )
  );
