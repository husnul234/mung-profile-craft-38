import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface ServiceItem {
  id: string;
  title: string;
  description: string | null;
  image_url: string | null;
  link: string | null;
  icon: string | null;
  type: 'cta' | 'service' | 'jasa';
  order_index: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export const useServices = () => {
  return useQuery({
    queryKey: ['service-items'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('service_items')
        .select('*')
        .eq('is_active', true)
        .order('order_index', { ascending: true });

      if (error) throw error;
      return data as ServiceItem[];
    },
  });
};

export const useCtaItems = () => {
  const { data, ...rest } = useServices();
  return {
    data: data?.filter(item => item.type === 'cta') || [],
    ...rest
  };
};

export const useServiceItems = () => {
  const { data, ...rest } = useServices();
  return {
    data: data?.filter(item => item.type === 'service') || [],
    ...rest
  };
};

export const useJasaItems = () => {
  const { data, ...rest } = useServices();
  return {
    data: data?.filter(item => item.type === 'jasa') || [],
    ...rest
  };
};
