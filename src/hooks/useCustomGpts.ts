import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { AccessTier } from '@/lib/promptAccess';

export interface CustomGpt {
  id: string;
  title: string;
  description: string | null;
  url: string;
  image_url: string | null;
  order_index: number;
  is_active: boolean | null;
  created_at: string | null;
  updated_at: string | null;
  access_tier: AccessTier;
}

export const useCustomGpts = () => {
  return useQuery({
    queryKey: ['custom_gpts'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('custom_gpts')
        .select('*')
        .order('order_index', { ascending: true });
      if (error) throw error;
      return data as CustomGpt[];
    },
  });
};
