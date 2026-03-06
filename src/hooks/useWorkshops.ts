import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface Workshop {
  id: string;
  title: string;
  description: string | null;
  image_url: string | null;
  link: string | null;
  button_text: string | null;
  order_index: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export function useWorkshops() {
  return useQuery({
    queryKey: ['workshops'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('workshops')
        .select('*')
        .order('order_index');
      if (error) throw error;
      return data as Workshop[];
    },
  });
}

export function useActiveWorkshops() {
  return useQuery({
    queryKey: ['workshops', 'active'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('workshops')
        .select('*')
        .eq('is_active', true)
        .order('order_index');
      if (error) throw error;
      return data as Workshop[];
    },
  });
}

export function useWorkshopMutations() {
  const qc = useQueryClient();
  const invalidate = () => qc.invalidateQueries({ queryKey: ['workshops'] });

  const create = useMutation({
    mutationFn: async (w: Partial<Workshop> & { title: string }) => {
      const { error } = await supabase.from('workshops').insert([w as any]);
      if (error) throw error;
    },
    onSuccess: invalidate,
  });

  const update = useMutation({
    mutationFn: async (w: Partial<Workshop> & { id: string }) => {
      const { id, ...rest } = w;
      const { error } = await supabase.from('workshops').update(rest).eq('id', id);
      if (error) throw error;
    },
    onSuccess: invalidate,
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('workshops').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: invalidate,
  });

  return { create, update, remove };
}
