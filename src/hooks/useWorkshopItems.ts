import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export const useWorkshopItems = (type: 'training' | 'gallery') => {
  return useQuery({
    queryKey: ['workshop-items', type],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('workshop_items')
        .select('*')
        .eq('type', type)
        .eq('is_active', true)
        .order('order_index');
      
      if (error) throw error;
      return data;
    },
  });
};
