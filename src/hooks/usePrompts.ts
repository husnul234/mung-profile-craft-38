import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface PromptCategory {
  id: string;
  name: string;
  description: string | null;
  order_index: number;
  is_active: boolean;
  created_at: string;
}

export interface PromptSection {
  label: string;
  text: string;
}

export type PromptAccessTier = 'public' | 'free' | 'premium' | 'vip';

export interface Prompt {
  id: string;
  category_id: string | null;
  title: string;
  content: string;
  description: string | null;
  image_url: string | null;
  tags: string[];
  status: string;
  order_index: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  sections: PromptSection[] | null;
  preview_url: string | null;
  preview_type: string;
  access_tier: PromptAccessTier;
  prompt_categories?: PromptCategory | null;
}

export const usePromptCategories = () => {
  return useQuery({
    queryKey: ['prompt-categories'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('prompt_categories')
        .select('*')
        .order('order_index');
      if (error) throw error;
      return data as PromptCategory[];
    },
  });
};

const db = supabase as any;

// Public/member catalog: metadata only (no prompt content leaves the server)
export const usePrompts = (categoryId?: string, search?: string) => {
  return useQuery({
    queryKey: ['prompts', categoryId, search],
    queryFn: async () => {
      let query = db.from('prompt_catalog').select('*').order('order_index');
      if (categoryId) query = query.eq('category_id', categoryId);
      if (search) query = query.ilike('title', `%${search}%`);

      const [{ data, error }, { data: cats }] = await Promise.all([
        query,
        supabase.from('prompt_categories').select('*'),
      ]);
      if (error) throw error;
      const catMap = new Map((cats ?? []).map((c: any) => [c.id, c]));
      return ((data ?? []) as any[]).map((p) => ({
        ...p,
        content: '',
        sections: null,
        prompt_categories: p.category_id ? catMap.get(p.category_id) ?? null : null,
      })) as unknown as Prompt[];
    },
  });
};

export const usePromptDetail = (id: string) => {
  return useQuery({
    queryKey: ['prompt', id],
    enabled: !!id,
    queryFn: async () => {
      const { data, error } = await db.from('prompt_catalog').select('*').eq('id', id).maybeSingle();
      if (error) throw error;
      if (!data) return null;
      let category: PromptCategory | null = null;
      if (data.category_id) {
        const { data: cat } = await supabase
          .from('prompt_categories')
          .select('*')
          .eq('id', data.category_id)
          .maybeSingle();
        category = (cat as PromptCategory) ?? null;
      }
      return { ...data, content: '', sections: null, prompt_categories: category } as unknown as Prompt;
    },
  });
};

export interface PromptAccessResult {
  granted: boolean;
  reason: string;
  content: string | null;
  sections: PromptSection[] | null;
}

// Server-side gate: content is only returned when the tier check passes
export const usePromptAccess = (id: string) => {
  return useQuery({
    queryKey: ['prompt-access', id],
    enabled: !!id,
    queryFn: async () => {
      const { data, error } = await db.rpc('get_prompt_access', { p_prompt_id: id });
      if (error) throw error;
      const row = Array.isArray(data) ? data[0] : data;
      return (row ?? { granted: false, reason: 'not_found', content: null, sections: null }) as PromptAccessResult;
    },
  });
};

// Admin: full list including content, via SECURITY DEFINER RPC
export const useAdminPrompts = () => {
  return useQuery({
    queryKey: ['admin-prompts'],
    queryFn: async () => {
      const { data, error } = await db.rpc('admin_list_prompts');
      if (error) throw error;
      const { data: cats } = await supabase.from('prompt_categories').select('*');
      const catMap = new Map((cats ?? []).map((c: any) => [c.id, c]));
      return ((data ?? []) as any[]).map((p) => ({
        ...p,
        prompt_categories: p.category_id ? catMap.get(p.category_id) ?? null : null,
      })) as unknown as Prompt[];
    },
  });
};


// Admin mutations
export const useCreateCategory = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (cat: { name: string; description?: string; order_index?: number }) => {
      const { data, error } = await supabase.from('prompt_categories').insert(cat).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['prompt-categories'] }),
  });
};

export const useUpdateCategory = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: { id: string; name?: string; description?: string; order_index?: number; is_active?: boolean }) => {
      const { error } = await supabase.from('prompt_categories').update(updates).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['prompt-categories'] }),
  });
};

export const useDeleteCategory = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('prompt_categories').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['prompt-categories'] }),
  });
};

type PromptInput = {
  id?: string;
  title: string;
  content?: string;
  sections?: PromptSection[] | null;
  category_id?: string | null;
  description?: string | null;
  image_url?: string | null;
  tags?: string[];
  status?: string;
  order_index?: number;
  is_active?: boolean;
  preview_url?: string | null;
  preview_type?: string;
  access_tier?: PromptAccessTier;
};

const upsertPromptRpc = async (input: PromptInput) => {
  const { data, error } = await db.rpc('admin_upsert_prompt', {
    p_id: input.id ?? null,
    p_title: input.title,
    p_content: input.content ?? '',
    p_sections: input.sections ?? null,
    p_category_id: input.category_id ?? null,
    p_description: input.description ?? null,
    p_image_url: input.image_url ?? null,
    p_tags: input.tags ?? [],
    p_status: input.status ?? 'published',
    p_order_index: input.order_index ?? 0,
    p_is_active: input.is_active ?? true,
    p_preview_url: input.preview_url ?? null,
    p_preview_type: input.preview_type ?? 'none',
    p_access_tier: input.access_tier ?? 'public',
  });
  if (error) throw error;
  return data as string;
};

const invalidatePrompts = (qc: ReturnType<typeof useQueryClient>) => {
  qc.invalidateQueries({ queryKey: ['prompts'] });
  qc.invalidateQueries({ queryKey: ['prompt'] });
  qc.invalidateQueries({ queryKey: ['prompt-access'] });
  qc.invalidateQueries({ queryKey: ['admin-prompts'] });
};

export const useCreatePrompt = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (prompt: PromptInput) => upsertPromptRpc(prompt),
    onSuccess: () => invalidatePrompts(qc),
  });
};

export const useUpdatePrompt = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...updates }: PromptInput & { id: string }) => upsertPromptRpc({ id, ...updates }),
    onSuccess: () => invalidatePrompts(qc),
  });
};

export const useDeletePrompt = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await db.rpc('admin_delete_prompt', { p_id: id });
      if (error) throw error;
    },
    onSuccess: () => invalidatePrompts(qc),
  });
};

