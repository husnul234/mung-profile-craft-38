import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export function useAffiliateProfile() {
  return useQuery({
    queryKey: ['affiliate-profile'],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return null;
      
      const { data, error } = await supabase
        .from('affiliate_profiles')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();
      
      if (error) throw error;
      return data;
    },
  });
}

export function useCreateAffiliateProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data: code } = await supabase.rpc('generate_referral_code');
      if (!code) throw new Error('Failed to generate referral code');

      const { data, error } = await supabase
        .from('affiliate_profiles')
        .insert({ user_id: user.id, referral_code: code })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['affiliate-profile'] });
    },
  });
}

export function useAffiliateConversions(affiliateId?: string) {
  return useQuery({
    queryKey: ['affiliate-conversions', affiliateId],
    enabled: !!affiliateId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('affiliate_conversions')
        .select('*, products(title)')
        .eq('affiliate_id', affiliateId!)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useAffiliatePayouts(affiliateId?: string) {
  return useQuery({
    queryKey: ['affiliate-payouts', affiliateId],
    enabled: !!affiliateId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('affiliate_payouts')
        .select('*')
        .eq('affiliate_id', affiliateId!)
        .order('paid_at', { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useUpdateBankInfo() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (values: { bank_name: string; bank_account_number: string; bank_account_name: string }) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { error } = await supabase
        .from('affiliate_profiles')
        .update(values)
        .eq('user_id', user.id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['affiliate-profile'] });
    },
  });
}

export function useAffiliateSettings() {
  return useQuery({
    queryKey: ['affiliate-settings'],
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
}
