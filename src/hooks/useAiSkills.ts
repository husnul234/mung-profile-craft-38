import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { AccessTier } from '@/lib/promptAccess';

export interface AiSkillCategory {
  id: string;
  name: string;
  slug: string;
  order_index: number;
}

export interface AiSkill {
  id: string;
  category_id: string | null;
  skill_category_id: string | null;
  title: string;
  description: string | null;
  skill_content: string | null;
  use_case: string | null;
  url: string | null;
  tags: string[];
  status: string;
  order_index: number;
  is_active: boolean;
  image_url: string | null;
  segment: string | null;
  is_auto_generated: boolean;
  access_tier: AccessTier;
  created_at: string;
  updated_at: string;
  // Paid skill fields
  price: number | null;
  original_price: number | null;
  gallery_images: string[] | null;
  video_url: string | null;
  bonus_file_url: string | null;
  tagline: string | null;
  long_description: string | null;
  for_whom: string[] | null;
  what_you_get: string[] | null;
  how_to_use: string | null;
  total_sales: number | null;
  is_featured: boolean | null;
  prompt_categories?: { id: string; name: string } | null;
  ai_skill_categories?: AiSkillCategory | null;
}

export const useAiSkillCategories = () => {
  return useQuery({
    queryKey: ['ai_skill_categories'],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from('ai_skill_categories')
        .select('*')
        .eq('is_active', true)
        .order('order_index');
      if (error) throw error;
      return data as AiSkillCategory[];
    },
  });
};

export const useAiSkills = (categoryId?: string, search?: string) => {
  return useQuery({
    queryKey: ['ai_skills', categoryId, search],
    queryFn: async () => {
      let q = (supabase as any)
        .from('ai_skills')
        .select('*, ai_skill_categories(*)')
        .eq('status', 'published')
        .order('order_index');
      if (categoryId) q = q.eq('skill_category_id', categoryId);
      if (search) q = q.ilike('title', `%${search}%`);
      const { data, error } = await q;
      if (error) throw error;
      return data as unknown as AiSkill[];
    },
  });
};

export const useAiSkillDetail = (id: string) => {
  return useQuery({
    queryKey: ['ai_skill', id],
    enabled: !!id,
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from('ai_skills')
        .select('*, ai_skill_categories(*)')
        .eq('id', id)
        .single();
      if (error) throw error;
      return data as unknown as AiSkill;
    },
  });
};

export const useCreateAiSkill = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (skill: any) => {
      const { data, error } = await (supabase as any)
        .from('ai_skills').insert(skill).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['ai_skills'] }),
  });
};

export const useUpdateAiSkill = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: { id: string; [key: string]: any }) => {
      const { error } = await (supabase as any)
        .from('ai_skills').update(updates).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['ai_skills'] });
      qc.invalidateQueries({ queryKey: ['ai_skill'] });
    },
  });
};

export const useDeleteAiSkill = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await (supabase as any)
        .from('ai_skills').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['ai_skills'] }),
  });
};

export const useAllAiSkills = () => {
  return useQuery({
    queryKey: ['ai_skills_all'],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from('ai_skills')
        .select('*, ai_skill_categories(*)')
        .order('order_index');
      if (error) throw error;
      return data as unknown as AiSkill[];
    },
  });
};

/**
 * Cek apakah user sudah membeli skill tertentu (berdasarkan orders yang sudah paid)
 */
export const useCheckSkillPurchase = (skillId: string | undefined, userEmail: string | undefined) => {
  return useQuery({
    queryKey: ['skill_purchase', skillId, userEmail],
    enabled: !!skillId && !!userEmail,
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from('orders')
        .select('id, status')
        .eq('item_type', 'skill')
        .eq('item_id', skillId)
        .eq('buyer_email', userEmail!.toLowerCase().trim())
        .eq('status', 'paid')
        .maybeSingle();
      if (error) return false;
      return !!data;
    },
  });
};

/**
 * Ambil semua order untuk skill tertentu (admin)
 */
export const useSkillOrders = (skillId?: string) => {
  return useQuery({
    queryKey: ['skill_orders', skillId],
    enabled: !!skillId,
    queryFn: async () => {
      let q = (supabase as any)
        .from('orders')
        .select('*')
        .eq('item_type', 'skill')
        .order('created_at', { ascending: false });
      if (skillId) q = q.eq('item_id', skillId);
      const { data, error } = await q;
      if (error) throw error;
      return data;
    },
  });
};
