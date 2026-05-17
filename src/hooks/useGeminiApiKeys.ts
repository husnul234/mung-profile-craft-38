import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface GeminiApiKey {
  id: string;
  label: string;
  api_key: string;
  is_active: boolean;
  order_index: number;
  last_used_at: string | null;
  last_used_model: string | null;
  last_error: string | null;
  sticky_key_idx: number | null;
  sticky_model_idx: number | null;
  sticky_date: string | null;
  created_at: string;
  updated_at: string;
}

export const useGeminiApiKeys = () => {
  return useQuery({
    queryKey: ['gemini_api_keys'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('gemini_api_keys')
        .select('*')
        .order('order_index', { ascending: true });
      if (error) throw error;
      return data as GeminiApiKey[];
    },
  });
};

export const useCreateGeminiApiKey = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { label: string; api_key: string; is_active?: boolean; order_index?: number }) => {
      const { data, error } = await supabase.from('gemini_api_keys').insert(payload).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['gemini_api_keys'] }),
  });
};

export const useUpdateGeminiApiKey = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: { id: string } & Partial<GeminiApiKey>) => {
      const { error } = await supabase.from('gemini_api_keys').update(updates).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['gemini_api_keys'] }),
  });
};

export const useDeleteGeminiApiKey = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('gemini_api_keys').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['gemini_api_keys'] }),
  });
};

export const maskKey = (k: string) => {
  if (!k) return '';
  if (k.length <= 8) return '****';
  return `${k.slice(0, 4)}••••${k.slice(-4)}`;
};

export const testGeminiKey = async (apiKey: string): Promise<{ ok: boolean; error?: string }> => {
  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: 'ping' }] }],
        generationConfig: { maxOutputTokens: 5 },
      }),
    });
    if (res.ok) return { ok: true };
    const txt = await res.text();
    return { ok: false, error: `HTTP ${res.status}: ${txt.slice(0, 200)}` };
  } catch (e: any) {
    return { ok: false, error: e?.message || 'Network error' };
  }
};
