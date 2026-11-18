import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export type SocialLockerPlatform = 'tiktok' | 'youtube' | 'instagram' | 'threads' | 'whatsapp' | 'other';

export type SocialLockerSection =
  | 'free_resources'
  | 'free_apps'
  | 'free_products'
  | 'ai_skills'
  | 'github_repos'
  | 'other_resources'
  | 'tutorials';

export interface SocialLockerChannel {
  id: string;
  platform: SocialLockerPlatform;
  label: string;
  action_text: string;
  url: string;
  enabled: boolean;
}

export interface SocialLockerSettings {
  id?: string;
  is_enabled: boolean;
  title: string;
  subtitle: string;
  verify_delay_seconds: number;
  remember_days: number;
  channels: SocialLockerChannel[];
  enabled_sections: Record<SocialLockerSection, boolean>;
  updated_at?: string;
}

export const DEFAULT_SOCIAL_LOCKER_SETTINGS: SocialLockerSettings = {
  is_enabled: true,
  title: 'Follow untuk Membuka Akses Gratis',
  subtitle:
    'Dukung kami dengan mengikuti akun TikTok & YouTube di bawah ini, lalu link download / aplikasi langsung terbuka otomatis!',
  verify_delay_seconds: 5,
  remember_days: 30,
  channels: [
    {
      id: 'tiktok-default',
      platform: 'tiktok',
      label: 'TikTok @pakhusnul.id',
      action_text: 'Follow TikTok',
      url: 'https://www.tiktok.com/@pakhusnul.id',
      enabled: true,
    },
    {
      id: 'youtube-default',
      platform: 'youtube',
      label: 'YouTube @pakhusnulid',
      action_text: 'Subscribe YouTube',
      url: 'https://www.youtube.com/@pakhusnulid',
      enabled: true,
    },
  ],
  enabled_sections: {
    free_resources: true,
    free_apps: true,
    free_products: true,
    ai_skills: true,
    github_repos: true,
    other_resources: true,
    tutorials: false,
  },
};

const LOCAL_SETTINGS_KEY = 'husnul_social_locker_settings_v1';
const LOCAL_UNLOCKED_KEY = 'husnul_social_locker_unlocked_at_v1';

export const SOCIAL_LOCKER_SQL = `-- ============================================================================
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
  );`;

export function hasUnlockedSocialLocker(rememberDays: number): boolean {
  if (rememberDays <= 0) return false;
  try {
    const raw = localStorage.getItem(LOCAL_UNLOCKED_KEY);
    if (!raw) return false;
    const unlockedAt = parseInt(raw, 10);
    if (isNaN(unlockedAt)) return false;
    const expiryMs = rememberDays * 24 * 60 * 60 * 1000;
    return Date.now() - unlockedAt < expiryMs;
  } catch {
    return false;
  }
}

export function markSocialLockerUnlocked(): void {
  try {
    localStorage.setItem(LOCAL_UNLOCKED_KEY, String(Date.now()));
  } catch {}
}

export function resetSocialLockerUnlock(): void {
  try {
    localStorage.removeItem(LOCAL_UNLOCKED_KEY);
  } catch {}
}

function mergeSettings(raw: Partial<SocialLockerSettings> | null | undefined): SocialLockerSettings {
  if (!raw) return DEFAULT_SOCIAL_LOCKER_SETTINGS;
  return {
    id: raw.id,
    is_enabled: raw.is_enabled ?? DEFAULT_SOCIAL_LOCKER_SETTINGS.is_enabled,
    title: raw.title || DEFAULT_SOCIAL_LOCKER_SETTINGS.title,
    subtitle: raw.subtitle || DEFAULT_SOCIAL_LOCKER_SETTINGS.subtitle,
    verify_delay_seconds:
      typeof raw.verify_delay_seconds === 'number' && raw.verify_delay_seconds >= 1
        ? raw.verify_delay_seconds
        : DEFAULT_SOCIAL_LOCKER_SETTINGS.verify_delay_seconds,
    remember_days:
      typeof raw.remember_days === 'number' && raw.remember_days >= 0
        ? raw.remember_days
        : DEFAULT_SOCIAL_LOCKER_SETTINGS.remember_days,
    channels:
      Array.isArray(raw.channels) && raw.channels.length > 0
        ? raw.channels
        : DEFAULT_SOCIAL_LOCKER_SETTINGS.channels,
    enabled_sections: {
      ...DEFAULT_SOCIAL_LOCKER_SETTINGS.enabled_sections,
      ...(raw.enabled_sections || {}),
    },
    updated_at: raw.updated_at,
  };
}

export function useSocialLockerSettings() {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['social-locker-settings'],
    queryFn: async (): Promise<SocialLockerSettings> => {
      try {
        const { data, error } = await (supabase as any)
          .from('social_locker_settings')
          .select('*')
          .limit(1)
          .maybeSingle();

        if (!error && data) {
          const merged = mergeSettings(data);
          try {
            localStorage.setItem(LOCAL_SETTINGS_KEY, JSON.stringify(merged));
          } catch {}
          return merged;
        }
      } catch {
        // Fallback silently if table not created yet
      }

      try {
        const localRaw = localStorage.getItem(LOCAL_SETTINGS_KEY);
        if (localRaw) {
          return mergeSettings(JSON.parse(localRaw));
        }
      } catch {}

      return DEFAULT_SOCIAL_LOCKER_SETTINGS;
    },
    staleTime: 5 * 60 * 1000,
  });

  const updateMutation = useMutation({
    mutationFn: async (next: SocialLockerSettings) => {
      const payload = {
        is_enabled: next.is_enabled,
        title: next.title,
        subtitle: next.subtitle,
        verify_delay_seconds: Math.max(1, Math.min(30, Number(next.verify_delay_seconds) || 5)),
        remember_days: Math.max(0, Number(next.remember_days) || 0),
        channels: next.channels,
        enabled_sections: next.enabled_sections,
        updated_at: new Date().toISOString(),
      };

      // Always persist locally first
      try {
        localStorage.setItem(LOCAL_SETTINGS_KEY, JSON.stringify({ ...next, ...payload }));
      } catch {}

      // Try persisting to Supabase
      try {
        const { data: existing } = await (supabase as any)
          .from('social_locker_settings')
          .select('id')
          .limit(1)
          .maybeSingle();

        if (existing?.id) {
          const { error } = await (supabase as any)
            .from('social_locker_settings')
            .update(payload)
            .eq('id', existing.id);
          if (error) throw error;
        } else {
          const { error } = await (supabase as any)
            .from('social_locker_settings')
            .insert([payload]);
          if (error) throw error;
        }
        return { syncedRemote: true, settings: { ...next, ...payload } };
      } catch {
        return { syncedRemote: false, settings: { ...next, ...payload } };
      }
    },
    onSuccess: (res) => {
      queryClient.setQueryData(['social-locker-settings'], res.settings);
      queryClient.invalidateQueries({ queryKey: ['social-locker-settings'] });
      if (res.syncedRemote) {
        toast.success('Pengaturan Social Locker tersimpan & tersinkron!');
      } else {
        toast.success('Tersimpan secara lokal (jalankan SQL di Supabase agar perubahan kustom tersinkron ke semua pengunjung).');
      }
    },
    onError: (err: any) => {
      toast.error('Gagal menyimpan pengaturan: ' + (err?.message || 'Error'));
    },
  });

  return {
    settings: query.data ?? DEFAULT_SOCIAL_LOCKER_SETTINGS,
    isLoading: query.isLoading,
    updateSettings: updateMutation.mutateAsync,
    isUpdating: updateMutation.isPending,
  };
}
