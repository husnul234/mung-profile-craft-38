import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { AccessTier } from '@/lib/promptAccess';

export interface Tutorial {
  id: string;
  title: string;
  url: string;
  duration: string | null;
  platform: string | null;
  thumbnail_url: string | null;
  is_active: boolean | null;
  order_index: number;
  created_at: string | null;
  access_tier: AccessTier;
}

export const useTutorials = () => {
  return useQuery({
    queryKey: ['tutorials'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('tutorials')
        .select('*')
        .order('order_index', { ascending: true });
      if (error) throw error;
      return data as Tutorial[];
    },
  });
};
