import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface Portfolio {
  id: string;
  title: string;
  slug: string | null;
  description: string | null;
  content: string | null;
  url: string | null;
  image_url: string | null;
  gallery: string[];
  category: string;
  type: string;
  tags: string[];
  client_name: string | null;
  role: string | null;
  timeline: string | null;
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
        .order('order_index', { ascending: true })
        .order('created_at', { ascending: false });
      if (error) throw error;
      return (data as any[]) ?? [];
    },
  });
}
