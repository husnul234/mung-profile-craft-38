import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface AddToPortfolioParams {
  title: string;
  description?: string | null;
  url?: string | null;
  image_url?: string | null;
  category: string;
  type: string;
  tags?: string[];
}

export function useAddToPortfolio() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: AddToPortfolioParams) => {
      // Check for duplicate by title
      const { data: existing } = await supabase
        .from('portfolios')
        .select('id')
        .eq('title', params.title)
        .maybeSingle();
      if (existing) {
        throw { duplicate: true, message: 'Item ini sudah ada di Portfolio' };
      }
      const { error } = await supabase.from('portfolios').insert([{
        title: params.title,
        description: params.description || null,
        url: params.url || null,
        image_url: params.image_url || null,
        category: params.category,
        type: params.type,
        tags: params.tags || [],
        is_active: true,
        is_featured: false,
        order_index: 0,
      }]);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['portfolios'] });
      queryClient.invalidateQueries({ queryKey: ['portfolio_titles'] });
      toast.success('Berhasil ditambahkan ke Portfolio!');
    },
    onError: (error: any) => {
      if (error?.duplicate) {
        toast.info(error.message);
      } else {
        toast.error(`Gagal: ${error.message}`);
      }
    },
  });
}
