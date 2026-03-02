import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

type MemberTier = 'free' | 'premium' | 'vip';

export interface PromoMaterial {
  id: string;
  title: string;
  description: string | null;
  type: string;
  min_tier: MemberTier;
  product_id: string | null;
  order_index: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface PromoMaterialFile {
  id: string;
  material_id: string;
  file_url: string;
  file_type: string;
  file_name: string;
  caption: string | null;
  content: string | null;
  order_index: number;
  created_at: string;
}

export function usePromoMaterials() {
  const materialsQuery = useQuery({
    queryKey: ['promo-materials'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('promo_materials')
        .select('*')
        .eq('is_active', true)
        .order('order_index', { ascending: true });
      if (error) throw error;
      return data as unknown as PromoMaterial[];
    },
  });

  const filesQuery = (materialId: string) =>
    useQuery({
      queryKey: ['promo-material-files', materialId],
      queryFn: async () => {
        const { data, error } = await supabase
          .from('promo_material_files')
          .select('*')
          .eq('material_id', materialId)
          .order('order_index', { ascending: true });
        if (error) throw error;
        return data as unknown as PromoMaterialFile[];
      },
      enabled: !!materialId,
    });

  return { materialsQuery, filesQuery };
}

export function useAdminPromoMaterials() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const materialsQuery = useQuery({
    queryKey: ['admin-promo-materials'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('promo_materials')
        .select('*')
        .order('order_index', { ascending: true });
      if (error) throw error;
      return data as unknown as PromoMaterial[];
    },
  });

  const createMaterial = useMutation({
    mutationFn: async (material: Partial<PromoMaterial>) => {
      const { data, error } = await supabase
        .from('promo_materials')
        .insert(material as any)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-promo-materials'] });
      toast({ title: 'Materi berhasil ditambahkan' });
    },
    onError: (e: Error) => {
      toast({ title: 'Gagal menambah materi', description: e.message, variant: 'destructive' });
    },
  });

  const updateMaterial = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<PromoMaterial> & { id: string }) => {
      const { error } = await supabase
        .from('promo_materials')
        .update(updates as any)
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-promo-materials'] });
      toast({ title: 'Materi berhasil diupdate' });
    },
    onError: (e: Error) => {
      toast({ title: 'Gagal update materi', description: e.message, variant: 'destructive' });
    },
  });

  const deleteMaterial = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('promo_materials').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-promo-materials'] });
      toast({ title: 'Materi berhasil dihapus' });
    },
    onError: (e: Error) => {
      toast({ title: 'Gagal hapus materi', description: e.message, variant: 'destructive' });
    },
  });

  const addFile = useMutation({
    mutationFn: async (file: Partial<PromoMaterialFile>) => {
      const { data, error } = await supabase
        .from('promo_material_files')
        .insert(file as any)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['promo-material-files'] });
      toast({ title: 'File berhasil ditambahkan' });
    },
    onError: (e: Error) => {
      toast({ title: 'Gagal menambah file', description: e.message, variant: 'destructive' });
    },
  });

  const deleteFile = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('promo_material_files').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['promo-material-files'] });
      toast({ title: 'File berhasil dihapus' });
    },
    onError: (e: Error) => {
      toast({ title: 'Gagal hapus file', description: e.message, variant: 'destructive' });
    },
  });

  const uploadFile = async (file: File, path: string) => {
    const { data, error } = await supabase.storage
      .from('promo-materials')
      .upload(path, file, { upsert: true });
    if (error) throw error;
    const { data: urlData } = supabase.storage.from('promo-materials').getPublicUrl(data.path);
    return urlData.publicUrl;
  };

  return { materialsQuery, createMaterial, updateMaterial, deleteMaterial, addFile, deleteFile, uploadFile };
}
