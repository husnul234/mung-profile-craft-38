import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export const useFreeResources = () => {
  return useQuery({
    queryKey: ['free-resources'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('free_resources')
        .select('*')
        .eq('is_active', true)
        .order('order_index');
      
      if (error) throw error;
      return data;
    },
  });
};
