import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export function usePortfolioTitles() {
  return useQuery({
    queryKey: ['portfolio_titles'],
    queryFn: async (): Promise<Set<string>> => {
      const { data, error } = await supabase
        .from('portfolios')
        .select('title');
      if (error) throw error;
      return new Set((data ?? []).map((r: any) => r.title));
    },
  });
}
