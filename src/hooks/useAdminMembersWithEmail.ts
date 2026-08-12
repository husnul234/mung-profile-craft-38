import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface AdminMemberWithEmail {
  member_id: string;
  user_id: string;
  full_name: string | null;
  email: string | null;
  whatsapp: string | null;
  tier: 'free' | 'premium' | 'vip';
  access_mode: string | null;
  subscription_status: string | null;
  subscription_started_at: string | null;
  subscription_expires_at: string | null;
  is_approved: boolean;
}

/**
 * Admin-only member directory (includes email) via SECURITY DEFINER RPC.
 * Non-admin callers receive FORBIDDEN from the database.
 */
export function useAdminMembersWithEmail() {
  return useQuery({
    queryKey: ['admin-members-with-email'],
    queryFn: async () => {
      const { data, error } = await (supabase.rpc as any)('admin_list_members_with_email');
      if (error) throw error;
      return (data || []) as AdminMemberWithEmail[];
    },
  });
}

export function matchMemberQuery(m: AdminMemberWithEmail, query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return (
    (m.full_name || '').toLowerCase().includes(q) ||
    (m.email || '').toLowerCase().includes(q) ||
    (m.whatsapp || '').toLowerCase().includes(q)
  );
}
