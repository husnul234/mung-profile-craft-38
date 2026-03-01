import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface SocialProofSettings {
  id: string;
  is_active: boolean;
  message_template: string;
  description: string;
  names: string[];
  products: string[];
  min_interval_seconds: number;
  max_interval_seconds: number;
  initial_delay_seconds: number;
  duration_ms: number;
  show_on_landing: boolean;
  show_on_member: boolean;
}

export function useSocialProofSettings() {
  return useQuery({
    queryKey: ['social-proof-settings'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('social_proof_settings' as any)
        .select('*')
        .limit(1)
        .single();
      if (error) throw error;
      return data as unknown as SocialProofSettings;
    },
    staleTime: 60000,
  });
}
