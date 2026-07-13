import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface SubscriptionTransaction {
  id: string;
  member_id: string;
  user_id: string;
  tier: 'premium' | 'vip';
  duration_months: number;
  amount: number;
  currency: string;
  payment_method: string;
  payment_reference: string | null;
  status: 'pending' | 'paid' | 'rejected' | 'refunded';
  starts_at: string | null;
  expires_at: string | null;
  notes: string | null;
  created_by: string | null;
  paid_at: string | null;
  created_at: string;
  updated_at: string;
  member?: { full_name: string; whatsapp: string | null } | null;
}

export function useAdminSubscriptionTransactions() {
  const qc = useQueryClient();
  const { toast } = useToast();

  const query = useQuery({
    queryKey: ['admin-subscription-transactions'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('subscription_transactions' as any)
        .select('*, member:member_profiles!subscription_transactions_member_id_fkey(full_name, whatsapp)')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return (data || []) as unknown as SubscriptionTransaction[];
    },
  });

  const create = useMutation({
    mutationFn: async (payload: {
      member_id: string;
      user_id: string;
      tier: 'premium' | 'vip';
      duration_months: number;
      amount: number;
      payment_method?: string;
      payment_reference?: string | null;
      notes?: string | null;
      status?: 'pending' | 'paid';
    }) => {
      const { data: { user } } = await supabase.auth.getUser();
      const { error } = await supabase.from('subscription_transactions' as any).insert({
        ...payload,
        status: payload.status ?? 'pending',
        created_by: user?.id ?? null,
      } as any);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-subscription-transactions'] });
      qc.invalidateQueries({ queryKey: ['admin-members'] });
      toast({ title: 'Transaksi ditambahkan' });
    },
    onError: (e: any) => toast({ title: 'Gagal', description: e.message, variant: 'destructive' }),
  });

  const updateStatus = useMutation({
    mutationFn: async ({ id, status, notes }: { id: string; status: 'paid' | 'rejected' | 'refunded' | 'pending'; notes?: string }) => {
      const { data: { user } } = await supabase.auth.getUser();
      const patch: any = { status };
      if (notes !== undefined) patch.notes = notes;
      if (status === 'paid') { patch.paid_at = new Date().toISOString(); patch.created_by = user?.id ?? null; }
      const { error } = await supabase.from('subscription_transactions' as any).update(patch).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-subscription-transactions'] });
      qc.invalidateQueries({ queryKey: ['admin-members'] });
      toast({ title: 'Status diperbarui' });
    },
    onError: (e: any) => toast({ title: 'Gagal', description: e.message, variant: 'destructive' }),
  });

  return { ...query, create, updateStatus };
}

export function useMyTransactions(userId?: string) {
  return useQuery({
    queryKey: ['my-subscription-transactions', userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('subscription_transactions' as any)
        .select('*')
        .eq('user_id', userId!)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return (data || []) as unknown as SubscriptionTransaction[];
    },
  });
}
