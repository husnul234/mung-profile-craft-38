import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface SubscriptionPlan {
  id: string;
  tier: 'premium' | 'vip';
  duration_months: number;
  price: number;
  is_active: boolean;
  display_order: number;
  label: string | null;
  created_at: string;
  updated_at: string;
}

export function useSubscriptionPlans(onlyActive = false) {
  const qc = useQueryClient();
  const { toast } = useToast();

  const query = useQuery({
    queryKey: ['subscription-plans', onlyActive],
    queryFn: async () => {
      let q = supabase.from('subscription_plans' as any).select('*').order('tier').order('display_order');
      // Paket berbayar yang harganya belum diatur (price 0 dari seed awal)
      // tidak boleh tampil ke publik/member sebagai penawaran Rp0.
      if (onlyActive) q = q.eq('is_active', true).gt('price', 0);
      const { data, error } = await q;
      if (error) throw error;
      const plans = (data || []) as unknown as SubscriptionPlan[];
      return onlyActive ? plans.filter(pl => Number(pl.price) > 0) : plans;
    },
  });

  const upsert = useMutation({
    mutationFn: async (plan: Partial<SubscriptionPlan> & { id?: string }) => {
      const { id, ...rest } = plan;
      if (id) {
        const { error } = await supabase.from('subscription_plans' as any).update(rest as any).eq('id', id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('subscription_plans' as any).insert(rest as any);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['subscription-plans'] });
      toast({ title: 'Paket disimpan' });
    },
    onError: (e: any) => toast({ title: 'Gagal', description: e.message, variant: 'destructive' }),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('subscription_plans' as any).delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['subscription-plans'] });
      toast({ title: 'Paket dihapus' });
    },
  });

  return { ...query, upsert, remove };
}
