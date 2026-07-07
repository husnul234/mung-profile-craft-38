import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { AccessTier } from '@/lib/promptAccess';

export interface FreeApp {
  id: string;
  title: string;
  description: string | null;
  url: string;
  image_url: string | null;
  order_index: number;
  is_active: boolean | null;
  access_url: string | null;
  pricing_type: string;
  price: number | null;
  created_at: string | null;
  updated_at: string | null;
  access_tier: AccessTier;
}

export const useFreeApps = () => {
  return useQuery({
    queryKey: ['free_apps'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('free_apps')
        .select('*')
        .order('order_index', { ascending: true });
      if (error) throw error;
      return data as FreeApp[];
    },
  });
};
