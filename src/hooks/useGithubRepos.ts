import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { AccessTier } from '@/lib/promptAccess';

export interface GithubRepo {
  id: string;
  title: string;
  description: string | null;
  repo_url: string;
  demo_url: string | null;
  language: string | null;
  tech_stack: string[] | null;
  stars_count: number | null;
  order_index: number;
  is_active: boolean | null;
  created_at: string | null;
  updated_at: string | null;
  access_tier: AccessTier;
}

export const useGithubRepos = () => {
  return useQuery({
    queryKey: ['github_repos'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('github_repos' as any)
        .select('*')
        .order('order_index', { ascending: true });
      if (error) throw error;
      return (data || []) as GithubRepo[];
    },
  });
};
