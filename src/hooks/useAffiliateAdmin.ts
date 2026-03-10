import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export function useAffiliateSettingsAdmin() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const query = useQuery({
    queryKey: ['affiliate-settings-admin'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('affiliate_settings')
        .select('*')
        .limit(1)
        .single();
      if (error) throw error;
      return data;
    },
  });

  const update = useMutation({
    mutationFn: async (values: { commission_percent: number; cookie_days: number; min_payout: number; is_active: boolean }) => {
      const { data: existing } = await supabase.from('affiliate_settings').select('id').limit(1).single();
      if (!existing) throw new Error('No settings row');
      const { error } = await supabase.from('affiliate_settings').update({ ...values, updated_at: new Date().toISOString() }).eq('id', existing.id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['affiliate-settings-admin'] });
      toast({ title: 'Settings disimpan' });
    },
  });

  return { ...query, update };
}

export function useProductCommissionsAdmin() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const query = useQuery({
    queryKey: ['product-commissions-admin'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('product_commissions')
        .select('*, products(title)')
        .order('created_at');
      if (error) throw error;
      return data;
    },
  });

  const upsert = useMutation({
    mutationFn: async (values: { product_id: string; commission_percent: number }) => {
      const { error } = await supabase.from('product_commissions').upsert(values, { onConflict: 'product_id' });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['product-commissions-admin'] });
      toast({ title: 'Override komisi disimpan' });
    },
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('product_commissions').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['product-commissions-admin'] });
      toast({ title: 'Override komisi dihapus' });
    },
  });

  return { ...query, upsert, remove };
}

export function useAllAffiliates() {
  return useQuery({
    queryKey: ['all-affiliates'],
    queryFn: async () => {
      const { data: affiliates, error } = await supabase
        .from('affiliate_profiles')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;

      // Fetch member names by user_id
      const userIds = affiliates.map(a => a.user_id);
      const { data: members } = await supabase
        .from('member_profiles')
        .select('user_id, full_name')
        .in('user_id', userIds);

      const nameMap: Record<string, string> = {};
      members?.forEach(m => { nameMap[m.user_id] = m.full_name; });

      return affiliates.map(a => ({ ...a, full_name: nameMap[a.user_id] || '-' }));
    },
  });
}

export function useAllConversions() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const query = useQuery({
    queryKey: ['all-conversions'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('affiliate_conversions')
        .select('*, products(title), affiliate_profiles(referral_code, user_id)')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const addConversion = useMutation({
    mutationFn: async (values: {
      affiliate_id: string;
      product_id: string;
      sale_amount: number;
      commission_percent: number;
      commission_amount: number;
      points?: number;
      buyer_name?: string;
      buyer_contact?: string;
      notes?: string;
      created_at?: string;
    }) => {
      const insertData: any = { ...values };
      if (values.created_at) {
        insertData.created_at = values.created_at;
      }
      const { error } = await supabase.from('affiliate_conversions').insert(insertData);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['all-conversions'] });
      queryClient.invalidateQueries({ queryKey: ['all-affiliates'] });
      toast({ title: 'Konversi ditambahkan' });
    },
  });

  const updateStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const updates: any = { status };
      if (status === 'approved') updates.approved_at = new Date().toISOString();
      const { error } = await supabase.from('affiliate_conversions').update(updates).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['all-conversions'] });
      queryClient.invalidateQueries({ queryKey: ['all-affiliates'] });
      toast({ title: 'Status diupdate' });
    },
  });

  const editConversion = useMutation({
    mutationFn: async ({ id, ...values }: { id: string; product_id: string; sale_amount: number; commission_percent: number; commission_amount: number; points?: number; buyer_name?: string; buyer_contact?: string; notes?: string; created_at?: string }) => {
      const { error } = await supabase.from('affiliate_conversions').update(values).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['all-conversions'] });
      queryClient.invalidateQueries({ queryKey: ['all-affiliates'] });
      toast({ title: 'Konversi diperbarui' });
    },
  });

  const deleteConversion = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('affiliate_conversions').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['all-conversions'] });
      queryClient.invalidateQueries({ queryKey: ['all-affiliates'] });
      toast({ title: 'Konversi dihapus' });
    },
  });

  return { ...query, addConversion, updateStatus, editConversion, deleteConversion };
}

export function useAllPayouts() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const query = useQuery({
    queryKey: ['all-payouts'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('affiliate_payouts')
        .select('*, affiliate_profiles(referral_code, user_id)')
        .order('paid_at', { ascending: false });
      if (error) throw error;

      // Resolve member names
      const userIds = data
        .map(p => (p as any).affiliate_profiles?.user_id)
        .filter(Boolean);
      const { data: members } = await supabase
        .from('member_profiles')
        .select('user_id, full_name')
        .in('user_id', userIds);
      const nameMap: Record<string, string> = {};
      members?.forEach(m => { nameMap[m.user_id] = m.full_name; });

      return data.map(p => ({
        ...p,
        full_name: nameMap[(p as any).affiliate_profiles?.user_id] || (p as any).affiliate_profiles?.referral_code || '-',
      }));
    },
  });

  const addPayout = useMutation({
    mutationFn: async (values: { affiliate_id: string; amount: number; method?: string; reference?: string; notes?: string }) => {
      const { error } = await supabase.from('affiliate_payouts').insert(values);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['all-payouts'] });
      queryClient.invalidateQueries({ queryKey: ['all-affiliates'] });
      toast({ title: 'Pembayaran dicatat' });
    },
  });

  const editPayout = useMutation({
    mutationFn: async ({ id, ...values }: { id: string; amount: number; method?: string; reference?: string; notes?: string }) => {
      const { error } = await supabase.from('affiliate_payouts').update(values).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['all-payouts'] });
      queryClient.invalidateQueries({ queryKey: ['all-affiliates'] });
      toast({ title: 'Pembayaran diperbarui' });
    },
  });

  const deletePayout = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('affiliate_payouts').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['all-payouts'] });
      queryClient.invalidateQueries({ queryKey: ['all-affiliates'] });
      toast({ title: 'Pembayaran dihapus' });
    },
  });

  return { ...query, addPayout, editPayout, deletePayout };
}
