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

export const usePrompts = (categoryId?: string, search?: string) => {
  return useQuery({
    queryKey: ['prompts', categoryId, search],
    queryFn: async () => {
      let query = supabase
        .from('prompts')
        .select('*, prompt_categories(*)')
        .order('order_index');

      if (categoryId) {
        query = query.eq('category_id', categoryId);
      }
      if (search) {
        query = query.ilike('title', `%${search}%`);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data as unknown as Prompt[];
    },
  });
};

export const usePromptDetail = (id: string) => {
  return useQuery({
    queryKey: ['prompt', id],
    enabled: !!id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('prompts')
        .select('*, prompt_categories(*)')
        .eq('id', id)
        .single();
      if (error) throw error;
      return data as unknown as Prompt;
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

export const useCreatePrompt = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (prompt: { title: string; content: string; category_id?: string; description?: string; image_url?: string; tags?: string[]; status?: string; order_index?: number }) => {
      const { data, error } = await supabase.from('prompts').insert(prompt).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['prompts'] }),
  });
};

export const useUpdatePrompt = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: { id: string; [key: string]: any }) => {
      const { error } = await supabase.from('prompts').update(updates).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['prompts'] });
      qc.invalidateQueries({ queryKey: ['prompt'] });
    },
  });
};

export const useDeletePrompt = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('prompts').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['prompts'] }),
  });
};
