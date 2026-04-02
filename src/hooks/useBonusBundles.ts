import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface BonusBundle {
  id: string;
  title: string;
  description: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface BonusBundleItem {
  id: string;
  bundle_id: string;
  source_type: string;
  source_id: string;
  discount_percent: number;
  discount_code: string | null;
  custom_link: string | null;
  order_index: number;
  // joined
  title?: string;
  description?: string | null;
  image_url?: string | null;
  original_link?: string;
  price?: number | null;
}

export interface BonusBundleMember {
  id: string;
  bundle_id: string;
  member_id: string;
  created_at: string;
  // joined
  full_name?: string;
  whatsapp?: string | null;
  tier?: string;
}

export function useBonusBundles() {
  const { toast } = useToast();
  const qc = useQueryClient();

  // Admin: list all bundles
  const bundlesQuery = useQuery({
    queryKey: ['admin-bonus-bundles'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('bonus_bundles')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as BonusBundle[];
    },
  });

  const createBundle = useMutation({
    mutationFn: async (payload: { title: string; description?: string }) => {
      const { error } = await supabase.from('bonus_bundles').insert(payload as any);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-bonus-bundles'] });
      toast({ title: 'Bundle berhasil dibuat' });
    },
    onError: (e: any) => toast({ title: 'Gagal membuat bundle', description: e.message, variant: 'destructive' }),
  });

  const updateBundle = useMutation({
    mutationFn: async ({ id, ...updates }: { id: string; [key: string]: any }) => {
      const { error } = await supabase.from('bonus_bundles').update(updates).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-bonus-bundles'] });
      toast({ title: 'Bundle berhasil diperbarui' });
    },
    onError: (e: any) => toast({ title: 'Gagal memperbarui bundle', description: e.message, variant: 'destructive' }),
  });

  const deleteBundle = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('bonus_bundles').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-bonus-bundles'] });
      toast({ title: 'Bundle berhasil dihapus' });
    },
    onError: (e: any) => toast({ title: 'Gagal menghapus bundle', description: e.message, variant: 'destructive' }),
  });

  return { bundlesQuery, createBundle, updateBundle, deleteBundle };
}

export function useBundleItems(bundleId: string | null) {
  const { toast } = useToast();
  const qc = useQueryClient();

  const itemsQuery = useQuery({
    queryKey: ['bundle-items', bundleId],
    enabled: !!bundleId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('bonus_bundle_items')
        .select('*')
        .eq('bundle_id', bundleId!)
        .order('order_index');
      if (error) throw error;

      const productIds = data.filter(i => i.source_type === 'product').map(i => i.source_id);
      const appIds = data.filter(i => i.source_type === 'app').map(i => i.source_id);

      const [productsRes, appsRes] = await Promise.all([
        productIds.length > 0 ? supabase.from('products').select('id, title, image_url, price, link').in('id', productIds) : { data: [], error: null },
        appIds.length > 0 ? supabase.from('free_apps').select('id, title, image_url, price, url').in('id', appIds) : { data: [], error: null },
      ]);

      const map = new Map<string, any>();
      (productsRes.data || []).forEach(p => map.set(p.id, { ...p, original_link: p.link }));
      (appsRes.data || []).forEach(a => map.set(a.id, { ...a, original_link: a.url }));

      return data.map(item => {
        const source = map.get(item.source_id);
        return {
          ...item,
          title: source?.title || '(tidak ditemukan)',
          image_url: source?.image_url,
          price: source?.price,
          original_link: source?.original_link,
        } as BonusBundleItem;
      });
    },
  });

  const addItem = useMutation({
    mutationFn: async (payload: { bundle_id: string; source_type: string; source_id: string; discount_percent: number; discount_code?: string; custom_link?: string }) => {
      const { error } = await supabase.from('bonus_bundle_items').insert(payload as any);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['bundle-items', bundleId] });
      toast({ title: 'Item berhasil ditambahkan' });
    },
    onError: (e: any) => toast({ title: 'Gagal menambahkan item', description: e.message, variant: 'destructive' }),
  });

  const updateItem = useMutation({
    mutationFn: async ({ id, ...updates }: { id: string; [key: string]: any }) => {
      const { error } = await supabase.from('bonus_bundle_items').update(updates).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['bundle-items', bundleId] });
    },
    onError: (e: any) => toast({ title: 'Gagal update item', description: e.message, variant: 'destructive' }),
  });

  const deleteItem = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('bonus_bundle_items').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['bundle-items', bundleId] });
      toast({ title: 'Item berhasil dihapus' });
    },
    onError: (e: any) => toast({ title: 'Gagal menghapus item', description: e.message, variant: 'destructive' }),
  });

  return { itemsQuery, addItem, updateItem, deleteItem };
}

export function useBundleMembers(bundleId: string | null) {
  const { toast } = useToast();
  const qc = useQueryClient();

  const membersQuery = useQuery({
    queryKey: ['bundle-members', bundleId],
    enabled: !!bundleId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('bonus_bundle_members')
        .select('*, member_profiles:member_id(full_name, whatsapp, tier)')
        .eq('bundle_id', bundleId!)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data.map((m: any) => ({
        id: m.id,
        bundle_id: m.bundle_id,
        member_id: m.member_id,
        created_at: m.created_at,
        full_name: m.member_profiles?.full_name,
        whatsapp: m.member_profiles?.whatsapp,
        tier: m.member_profiles?.tier,
      })) as BonusBundleMember[];
    },
  });

  const addMember = useMutation({
    mutationFn: async (payload: { bundle_id: string; member_id: string }) => {
      const { error } = await supabase.from('bonus_bundle_members').insert(payload as any);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['bundle-members', bundleId] });
      toast({ title: 'Member berhasil ditambahkan' });
    },
    onError: (e: any) => toast({ title: 'Gagal menambahkan member', description: e.message, variant: 'destructive' }),
  });

  const removeMember = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('bonus_bundle_members').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['bundle-members', bundleId] });
      toast({ title: 'Member berhasil dihapus dari bundle' });
    },
    onError: (e: any) => toast({ title: 'Gagal menghapus member', description: e.message, variant: 'destructive' }),
  });

  const bulkImport = useMutation({
    mutationFn: async (emails: string[]) => {
      const { data, error } = await supabase.functions.invoke('bulk-import-bundle-members', {
        body: { bundle_id: bundleId, emails },
      });
      if (error) throw error;
      return data;
    },
    onSuccess: (data: any) => {
      qc.invalidateQueries({ queryKey: ['bundle-members', bundleId] });
      toast({
        title: `Import selesai: ${data.inserted} ditambahkan`,
        description: data.not_found?.length > 0 ? `${data.not_found.length} email tidak ditemukan` : undefined,
      });
    },
    onError: (e: any) => toast({ title: 'Gagal import member', description: e.message, variant: 'destructive' }),
  });

  return { membersQuery, addMember, removeMember, bulkImport };
}

// Member: fetch bundles assigned to current user
export function useMyBonusBundles() {
  return useQuery({
    queryKey: ['my-bonus-bundles'],
    queryFn: async () => {
      // Get current user's member profile id
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return [];

      const { data: profile } = await supabase
        .from('member_profiles')
        .select('id')
        .eq('user_id', user.id)
        .single();
      if (!profile) return [];

      // Get bundle memberships
      const { data: memberships, error: memErr } = await supabase
        .from('bonus_bundle_members')
        .select('bundle_id')
        .eq('member_id', profile.id);
      if (memErr) throw memErr;
      if (!memberships || memberships.length === 0) return [];

      const bundleIds = memberships.map(m => m.bundle_id);

      // Get bundles
      const { data: bundles, error: bundleErr } = await supabase
        .from('bonus_bundles')
        .select('*')
        .in('id', bundleIds)
        .eq('is_active', true);
      if (bundleErr) throw bundleErr;

      // Get items for those bundles
      const { data: items, error: itemErr } = await supabase
        .from('bonus_bundle_items')
        .select('*')
        .in('bundle_id', bundleIds)
        .order('order_index');
      if (itemErr) throw itemErr;

      // Fetch source data
      const productIds = (items || []).filter(i => i.source_type === 'product').map(i => i.source_id);
      const appIds = (items || []).filter(i => i.source_type === 'app').map(i => i.source_id);

      const [productsRes, appsRes] = await Promise.all([
        productIds.length > 0 ? supabase.from('products').select('*').in('id', productIds) : { data: [], error: null },
        appIds.length > 0 ? supabase.from('free_apps').select('*').in('id', appIds) : { data: [], error: null },
      ]);

      const sourceMap = new Map<string, any>();
      (productsRes.data || []).forEach(p => sourceMap.set(p.id, { title: p.title, description: p.description, image_url: p.image_url, original_link: p.link, price: p.price }));
      (appsRes.data || []).forEach(a => sourceMap.set(a.id, { title: a.title, description: a.description, image_url: a.image_url, original_link: a.access_url || a.url, price: a.price }));

      const enrichedItems = (items || []).map(item => {
        const source = sourceMap.get(item.source_id);
        return { ...item, ...(source || { title: '(tidak ditemukan)' }) };
      });

      return (bundles || []).map(bundle => ({
        ...bundle,
        items: enrichedItems.filter(i => i.bundle_id === bundle.id),
      }));
    },
  });
}
