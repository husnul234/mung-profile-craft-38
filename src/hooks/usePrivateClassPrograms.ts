import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export type PrivateClassProgram = {
  id: string;
  title: string;
  description: string | null;
  image_url: string | null;
  duration_minutes: number;
  total_sessions: number;
  price: number | null;
  is_active: boolean;
  order_index: number;
  created_at: string;
  updated_at: string;
};

export const usePrivateClassPrograms = (onlyActive = false) => {
  const qc = useQueryClient();

  const { data: programs = [], isLoading } = useQuery({
    queryKey: ['private_class_programs', onlyActive],
    queryFn: async () => {
      let q = supabase.from('private_class_programs').select('*').order('order_index');
      if (onlyActive) q = q.eq('is_active', true);
      const { data, error } = await q;
      if (error) throw error;
      return data as PrivateClassProgram[];
    },
  });

  const upsert = useMutation({
    mutationFn: async (p: Partial<PrivateClassProgram> & { title: string }) => {
      if (p.id) {
        const { error } = await supabase.from('private_class_programs').update(p).eq('id', p.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('private_class_programs').insert(p as any);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['private_class_programs'] });
      toast.success('Program tersimpan');
    },
    onError: (e: any) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('private_class_programs').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['private_class_programs'] });
      toast.success('Program dihapus');
    },
    onError: (e: any) => toast.error(e.message),
  });

  return { programs, isLoading, upsert, remove };
};
