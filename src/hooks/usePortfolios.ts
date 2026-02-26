import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface Portfolio {
  id: string;
  title: string;
  description: string | null;
  url: string | null;
  image_url: string | null;
  category: string;
  type: string;
  tags: string[];
  is_featured: boolean;
  order_index: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export function usePortfolios() {
  return useQuery({
    queryKey: ['portfolios'],
    queryFn: async (): Promise<Portfolio[]> => {
      const { data, error } = await supabase
        .from('portfolios')
        .select('*')
        .order('order_index', { ascending: true });
      if (error) throw error;
      return (data as any[]) ?? [];
    },
  });
}
