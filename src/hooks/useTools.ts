import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export const useTools = (category: 'pm' | 'kbc') => {
  return useQuery({
    queryKey: ['tools', category],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('tools')
        .select('*')
        .eq('category', category)
        .eq('is_active', true)
        .order('order_index');
      
      if (error) throw error;
      return data;
    },
  });
};
