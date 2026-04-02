import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface MemberBonus {
  id: string;
  source_type: 'product' | 'app';
  source_id: string;
  min_tier: 'free' | 'premium' | 'vip';
  discount_percent: number;
  discount_code: string | null;
  custom_link: string | null;
  is_active: boolean;
  order_index: number;
  created_at: string;
  // Joined data
  title?: string;
  description?: string | null;
  image_url?: string | null;
  original_link?: string;
  price?: number | null;
}

export function useMemberBonuses() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const bonusesQuery = useQuery({
    queryKey: ['member-bonuses'],
    queryFn: async () => {
      const { data: bonuses, error } = await supabase
        .from('member_bonuses')
        .select('*')
        .eq('is_active', true)
        .order('order_index');

      if (error) throw error;

      // Fetch products and apps to join
      const productIds = bonuses.filter(b => b.source_type === 'product').map(b => b.source_id);
      const appIds = bonuses.filter(b => b.source_type === 'app').map(b => b.source_id);

      const [productsRes, appsRes] = await Promise.all([
        productIds.length > 0
          ? supabase.from('products').select('*').in('id', productIds)
          : { data: [], error: null },
        appIds.length > 0
          ? supabase.from('free_apps').select('*').in('id', appIds)
          : { data: [], error: null },
      ]);

      const productsMap = new Map((productsRes.data || []).map(p => [p.id, p]));
      const appsMap = new Map((appsRes.data || []).map(a => [a.id, a]));

      return bonuses.map(bonus => {
        if (bonus.source_type === 'product') {
          const product = productsMap.get(bonus.source_id);
          return {
            ...bonus,
            title: product?.title || 'Produk tidak ditemukan',
            description: product?.description,
            image_url: product?.image_url,
            original_link: product?.link,
            price: product?.price,
          } as MemberBonus;
        } else {
          const app = appsMap.get(bonus.source_id);
          return {
            ...bonus,
            title: app?.title || 'App tidak ditemukan',
            description: app?.description,
            image_url: app?.image_url,
            original_link: app?.access_url || app?.url,
            price: app?.price,
          } as MemberBonus;
        }
      });
    },
  });

  // Admin: fetch all bonuses (including inactive)
  const adminBonusesQuery = useQuery({
    queryKey: ['admin-member-bonuses'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('member_bonuses')
        .select('*')
        .order('order_index');
      if (error) throw error;

      const productIds = data.filter(b => b.source_type === 'product').map(b => b.source_id);
      const appIds = data.filter(b => b.source_type === 'app').map(b => b.source_id);

      const [productsRes, appsRes] = await Promise.all([
        productIds.length > 0
          ? supabase.from('products').select('id, title').in('id', productIds)
          : { data: [], error: null },
        appIds.length > 0
          ? supabase.from('free_apps').select('id, title').in('id', appIds)
          : { data: [], error: null },
      ]);

      const nameMap = new Map([
        ...(productsRes.data || []).map(p => [p.id, p.title] as [string, string]),
        ...(appsRes.data || []).map(a => [a.id, a.title] as [string, string]),
      ]);

      return data.map(b => ({ ...b, title: nameMap.get(b.source_id) || '(unknown)' }));
    },
  });

  const createBonus = useMutation({
    mutationFn: async (bonus: {
      source_type: string;
      source_id: string;
      min_tier: string;
      discount_percent: number;
      discount_code?: string;
      custom_link?: string;
      order_index?: number;
    }) => {
      const { error } = await supabase.from('member_bonuses').insert(bonus as any);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-member-bonuses'] });
      queryClient.invalidateQueries({ queryKey: ['member-bonuses'] });
      toast({ title: 'Bonus berhasil ditambahkan' });
    },
    onError: (e: any) => toast({ title: 'Gagal menambahkan bonus', description: e.message, variant: 'destructive' }),
  });

  const updateBonus = useMutation({
    mutationFn: async ({ id, ...updates }: { id: string; [key: string]: any }) => {
      const { error } = await supabase.from('member_bonuses').update(updates).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-member-bonuses'] });
      queryClient.invalidateQueries({ queryKey: ['member-bonuses'] });
      toast({ title: 'Bonus berhasil diperbarui' });
    },
    onError: (e: any) => toast({ title: 'Gagal memperbarui bonus', description: e.message, variant: 'destructive' }),
  });

  const deleteBonus = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('member_bonuses').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-member-bonuses'] });
      queryClient.invalidateQueries({ queryKey: ['member-bonuses'] });
      toast({ title: 'Bonus berhasil dihapus' });
    },
    onError: (e: any) => toast({ title: 'Gagal menghapus bonus', description: e.message, variant: 'destructive' }),
  });

  return { bonusesQuery, adminBonusesQuery, createBonus, updateBonus, deleteBonus };
}
