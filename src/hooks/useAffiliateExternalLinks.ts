import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export type AffiliateExternalLink = {
  id: string;
  label: string;
  url: string;
  description: string | null;
  icon: string | null;
  order_index: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export function useAffiliateExternalLinks() {
  return useQuery({
    queryKey: ['affiliate-external-links'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('affiliate_external_links')
        .select('*')
        .eq('is_active', true)
        .order('order_index', { ascending: true });
      if (error) throw error;
      return data as AffiliateExternalLink[];
    },
  });
}

export function useAffiliateExternalLinksAdmin() {
  const qc = useQueryClient();
  const { toast } = useToast();

  const query = useQuery({
    queryKey: ['affiliate-external-links-admin'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('affiliate_external_links')
        .select('*')
        .order('order_index', { ascending: true });
      if (error) throw error;
      return data as AffiliateExternalLink[];
    },
  });

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ['affiliate-external-links-admin'] });
    qc.invalidateQueries({ queryKey: ['affiliate-external-links'] });
  };

  const create = useMutation({
    mutationFn: async (values: Partial<AffiliateExternalLink>) => {
      const { error } = await supabase.from('affiliate_external_links').insert({
        label: values.label!,
        url: values.url!,
        description: values.description ?? null,
        icon: values.icon ?? null,
        order_index: values.order_index ?? 0,
        is_active: values.is_active ?? true,
      });
      if (error) throw error;
    },
    onSuccess: () => { invalidate(); toast({ title: 'Link ditambahkan' }); },
  });

  const update = useMutation({
    mutationFn: async ({ id, ...values }: Partial<AffiliateExternalLink> & { id: string }) => {
      const { error } = await supabase.from('affiliate_external_links').update(values).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => { invalidate(); toast({ title: 'Link diperbarui' }); },
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('affiliate_external_links').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => { invalidate(); toast({ title: 'Link dihapus' }); },
  });

  return { ...query, create, update, remove };
}
