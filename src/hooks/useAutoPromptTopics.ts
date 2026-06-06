import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export type AutoPromptSegment = 'guru' | 'content_creator' | 'digital_product_creator' | 'image_creator';
export type AutoPromptTimeSlot = 'pagi' | 'siang' | 'sore';

export type AutoPromptContentType = 'prompt' | 'skill';

export interface AutoPromptTopic {
  id: string;
  segment: AutoPromptSegment;
  topic: string;
  time_slot: AutoPromptTimeSlot | null;
  is_active: boolean;
  last_used_at: string | null;
  created_at: string;
  updated_at: string;
  content_type: AutoPromptContentType;
}

export interface AutoPromptLog {
  id: string;
  run_at: string;
  time_slot: AutoPromptTimeSlot | null;
  segment: AutoPromptSegment | null;
  topic: string | null;
  used_key_label: string | null;
  used_model: string | null;
  status: string;
  error: string | null;
  prompt_id: string | null;
  skill_id: string | null;
  content_type: string | null;
  attempts: any;
}

export const SEGMENT_LABELS: Record<AutoPromptSegment, string> = {
  guru: 'Guru',
  content_creator: 'Content Creator',
  digital_product_creator: 'Digital Product Creator',
  image_creator: 'Image / Visual Creator',
};

export const TIME_SLOT_LABELS: Record<AutoPromptTimeSlot, string> = {
  pagi: 'Pagi (09:00 WIB)',
  siang: 'Siang (12:00 WIB)',
  sore: 'Sore (16:00 WIB)',
};

export const useAutoPromptTopics = (filters?: { segment?: AutoPromptSegment; time_slot?: AutoPromptTimeSlot }) => {
  return useQuery({
    queryKey: ['auto_prompt_topics', filters],
    queryFn: async () => {
      let q = supabase.from('auto_prompt_topics').select('*').order('segment').order('topic');
      if (filters?.segment) q = q.eq('segment', filters.segment);
      if (filters?.time_slot) q = q.eq('time_slot', filters.time_slot);
      const { data, error } = await q;
      if (error) throw error;
      return data as AutoPromptTopic[];
    },
  });
};

export const useCreateAutoPromptTopic = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { segment: AutoPromptSegment; topic: string; time_slot?: AutoPromptTimeSlot | null; is_active?: boolean; content_type?: AutoPromptContentType }) => {
      const { data, error } = await supabase.from('auto_prompt_topics').insert(payload).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['auto_prompt_topics'] }),
  });
};

export const useUpdateAutoPromptTopic = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: { id: string } & Partial<AutoPromptTopic>) => {
      const { error } = await supabase.from('auto_prompt_topics').update(updates).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['auto_prompt_topics'] }),
  });
};

export const useDeleteAutoPromptTopic = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('auto_prompt_topics').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['auto_prompt_topics'] }),
  });
};

export const useAutoPromptLogs = (limit = 100) => {
  return useQuery({
    queryKey: ['auto_prompt_logs', limit],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('auto_prompt_logs')
        .select('*')
        .order('run_at', { ascending: false })
        .limit(limit);
      if (error) throw error;
      return data as AutoPromptLog[];
    },
  });
};

export const useDeleteAutoPromptLog = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('auto_prompt_logs').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['auto_prompt_logs'] }),
  });
};
