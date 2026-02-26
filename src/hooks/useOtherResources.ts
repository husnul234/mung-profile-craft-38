import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface OtherResource {
  id: string;
  title: string;
  description: string | null;
  url: string;
  image_url: string | null;
  order_index: number;
  is_active: boolean | null;
  created_at: string | null;
  updated_at: string | null;
}

export const useOtherResources = () => {
  return useQuery({
    queryKey: ['other_resources'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('other_resources')
        .select('*')
        .order('order_index', { ascending: true });
      if (error) throw error;
      return data as OtherResource[];
    },
  });
};
