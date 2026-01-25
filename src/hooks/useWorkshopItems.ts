import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface WorkshopItem {
  id: string;
  title: string;
  description: string | null;
  icon: string | null;
  url: string | null;
  password: string | null;
  type: string;
  image_url: string | null;
  is_locked: boolean;
  order_index: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export const useWorkshopItems = (type?: 'training' | 'gallery') => {
  const query = useQuery({
    queryKey: ['workshop-items', type || 'all'],
    queryFn: async () => {
      let queryBuilder = supabase
        .from('workshop_items')
        .select('*')
        .eq('is_active', true)
        .order('order_index');
      
      if (type) {
        queryBuilder = queryBuilder.eq('type', type);
      }
      
      const { data, error } = await queryBuilder;
      
      if (error) throw error;
      return data as WorkshopItem[];
    },
  });

  // Filter by type for convenience
  const trainingItems = query.data?.filter(item => item.type === 'training') || [];
  const galleryItems = query.data?.filter(item => item.type === 'gallery') || [];

  return {
    ...query,
    trainingItems,
    galleryItems,
  };
};
