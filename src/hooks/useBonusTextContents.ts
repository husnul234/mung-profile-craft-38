import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface BonusTextContent {
  id: string;
  bonus_type: string;
  bonus_id: string;
  title: string;
  content: string;
  order_index: number;
  created_at: string;
}

export function useBonusTextContents(bonusType: string, bonusId: string | null) {
  const { toast } = useToast();
  const qc = useQueryClient();
  const queryKey = ['bonus-text-contents', bonusType, bonusId];

  const textsQuery = useQuery({
    queryKey,
    enabled: !!bonusId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('bonus_text_contents' as any)
        .select('*')
        .eq('bonus_type', bonusType)
        .eq('bonus_id', bonusId!)
        .order('order_index');
      if (error) throw error;
      return data as unknown as BonusTextContent[];
    },
  });

  const createText = useMutation({
    mutationFn: async (payload: { title: string; content: string; order_index?: number }) => {
      const { error } = await supabase.from('bonus_text_contents' as any).insert({
        bonus_type: bonusType,
        bonus_id: bonusId,
        ...payload,
      } as any);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey });
      toast({ title: 'Teks bonus berhasil ditambahkan' });
    },
    onError: (e: any) => toast({ title: 'Gagal menambahkan teks', description: e.message, variant: 'destructive' }),
  });

  const updateText = useMutation({
    mutationFn: async ({ id, ...updates }: { id: string; title?: string; content?: string; order_index?: number }) => {
      const { error } = await supabase.from('bonus_text_contents' as any).update(updates as any).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey });
      toast({ title: 'Teks bonus berhasil diperbarui' });
    },
    onError: (e: any) => toast({ title: 'Gagal memperbarui teks', description: e.message, variant: 'destructive' }),
  });

  const deleteText = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('bonus_text_contents' as any).delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey });
      toast({ title: 'Teks bonus berhasil dihapus' });
    },
    onError: (e: any) => toast({ title: 'Gagal menghapus teks', description: e.message, variant: 'destructive' }),
  });

  return { textsQuery, createText, updateText, deleteText };
}
