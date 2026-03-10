import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export function useContestsAdmin() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const query = useQuery({
    queryKey: ['affiliate-contests-admin'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('affiliate_contests')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const createContest = useMutation({
    mutationFn: async (values: { title: string; description?: string; start_date: string; end_date: string; daily_bonus: any[]; final_bonus: any[]; is_active: boolean; product_ids: string[] }) => {
      const { product_ids, ...contestData } = values;
      const { data, error } = await supabase.from('affiliate_contests').insert(contestData).select('id').single();
      if (error) throw error;
      if (product_ids.length > 0) {
        const rows = product_ids.map(pid => ({ contest_id: data.id, product_id: pid }));
        const { error: pErr } = await supabase.from('affiliate_contest_products').insert(rows);
        if (pErr) throw pErr;
      }
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['affiliate-contests-admin'] });
      toast({ title: 'Kontes dibuat' });
    },
  });

  const updateContest = useMutation({
    mutationFn: async (values: { id: string; title: string; description?: string; start_date: string; end_date: string; daily_bonus: any[]; final_bonus: any[]; is_active: boolean; product_ids: string[] }) => {
      const { id, product_ids, ...contestData } = values;
      const { error } = await supabase.from('affiliate_contests').update({ ...contestData, updated_at: new Date().toISOString() }).eq('id', id);
      if (error) throw error;
      // Replace products
      await supabase.from('affiliate_contest_products').delete().eq('contest_id', id);
      if (product_ids.length > 0) {
        const rows = product_ids.map(pid => ({ contest_id: id, product_id: pid }));
        const { error: pErr } = await supabase.from('affiliate_contest_products').insert(rows);
        if (pErr) throw pErr;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['affiliate-contests-admin'] });
      toast({ title: 'Kontes diperbarui' });
    },
  });

  const deleteContest = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('affiliate_contests').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['affiliate-contests-admin'] });
      toast({ title: 'Kontes dihapus' });
    },
  });

  return { ...query, createContest, updateContest, deleteContest };
}

export function useContestProducts(contestId?: string) {
  return useQuery({
    queryKey: ['contest-products', contestId],
    enabled: !!contestId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('affiliate_contest_products')
        .select('product_id, products(title)')
        .eq('contest_id', contestId!);
      if (error) throw error;
      return data;
    },
  });
}

export function useContestLeaderboard(contestId?: string) {
  return useQuery({
    queryKey: ['contest-leaderboard', contestId],
    enabled: !!contestId,
    refetchInterval: 30000,
    queryFn: async () => {
      // Get contest info
      const { data: contest, error: cErr } = await supabase
        .from('affiliate_contests')
        .select('*')
        .eq('id', contestId!)
        .single();
      if (cErr) throw cErr;

      // Get contest products
      const { data: cProducts } = await supabase
        .from('affiliate_contest_products')
        .select('product_id')
        .eq('contest_id', contestId!);
      const productIds = cProducts?.map(p => p.product_id) || [];

      if (productIds.length === 0) return { contest, leaderboard: [] };

      // Get conversions within date range and products
      const { data: convs, error: convErr } = await supabase
        .from('affiliate_conversions')
        .select('affiliate_id, points')
        .in('product_id', productIds)
        .in('status', ['approved', 'paid'])
        .gte('created_at', contest.start_date)
        .lte('created_at', contest.end_date);
      if (convErr) throw convErr;

      // Aggregate by affiliate
      const map: Record<string, number> = {};
      convs?.forEach(c => {
        map[c.affiliate_id] = (map[c.affiliate_id] || 0) + (c.points || 0);
      });

      const affiliateIds = Object.keys(map);
      if (affiliateIds.length === 0) return { contest, leaderboard: [] };

      // Get affiliate names
      const { data: profiles } = await supabase
        .from('affiliate_profiles')
        .select('id, user_id, referral_code')
        .in('id', affiliateIds);

      const userIds = profiles?.map(p => p.user_id) || [];
      const { data: members } = await supabase
        .from('member_profiles')
        .select('user_id, full_name')
        .in('user_id', userIds);

      const nameMap: Record<string, string> = {};
      members?.forEach(m => { nameMap[m.user_id] = m.full_name; });

      const leaderboard = affiliateIds
        .map(aid => {
          const profile = profiles?.find(p => p.id === aid);
          return {
            affiliate_id: aid,
            user_id: profile?.user_id || '',
            name: profile ? (nameMap[profile.user_id] || profile.referral_code) : '-',
            total_points: map[aid],
          };
        })
        .sort((a, b) => b.total_points - a.total_points);

      return { contest, leaderboard };
    },
  });
}

export function useActiveContests() {
  return useQuery({
    queryKey: ['active-contests'],
    queryFn: async () => {
      const now = new Date().toISOString();
      const { data, error } = await supabase
        .from('affiliate_contests')
        .select('*')
        .eq('is_active', true)
        .lte('start_date', now)
        .gte('end_date', now)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}
