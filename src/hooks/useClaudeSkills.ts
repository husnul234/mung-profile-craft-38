import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface ClaudeSkill {
  id: string;
  category_id: string | null;
  title: string;
  description: string | null;
  skill_content: string;
  use_case: string | null;
  tags: string[];
  status: string;
  order_index: number;
  is_active: boolean;
  image_url: string | null;
  segment: string | null;
  is_auto_generated: boolean;
  created_at: string;
  updated_at: string;
  prompt_categories?: { id: string; name: string } | null;
}

export const useClaudeSkills = (categoryId?: string, search?: string) => {
  return useQuery({
    queryKey: ['claude_skills', categoryId, search],
    queryFn: async () => {
      let q = (supabase as any)
        .from('claude_skills')
        .select('*, prompt_categories(*)')
        .eq('status', 'published')
        .order('order_index');
      if (categoryId) q = q.eq('category_id', categoryId);
      if (search) q = q.ilike('title', `%${search}%`);
      const { data, error } = await q;
      if (error) throw error;
      return data as unknown as ClaudeSkill[];
    },
  });
};

export const useClaudeSkillDetail = (id: string) => {
  return useQuery({
    queryKey: ['claude_skill', id],
    enabled: !!id,
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from('claude_skills')
        .select('*, prompt_categories(*)')
        .eq('id', id)
        .single();
      if (error) throw error;
      return data as unknown as ClaudeSkill;
    },
  });
};

export const useCreateClaudeSkill = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (skill: any) => {
      const { data, error } = await (supabase as any)
        .from('claude_skills').insert(skill).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['claude_skills'] }),
  });
};

export const useUpdateClaudeSkill = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: { id: string; [key: string]: any }) => {
      const { error } = await (supabase as any)
        .from('claude_skills').update(updates).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['claude_skills'] });
      qc.invalidateQueries({ queryKey: ['claude_skill'] });
    },
  });
};

export const useDeleteClaudeSkill = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await (supabase as any)
        .from('claude_skills').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['claude_skills'] }),
  });
};

export const useAllClaudeSkills = () => {
  return useQuery({
    queryKey: ['claude_skills_all'],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from('claude_skills')
        .select('*, prompt_categories(*)')
        .order('order_index');
      if (error) throw error;
      return data as unknown as ClaudeSkill[];
    },
  });
};
