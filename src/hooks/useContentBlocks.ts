import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Tables } from '@/integrations/supabase/types';

type ContentBlock = Tables<'content_blocks'>;

export function useContentBlocks() {
  const [blocks, setBlocks] = useState<ContentBlock[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    fetchBlocks();
  }, []);

  const fetchBlocks = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const { data, error: fetchError } = await supabase
        .from('content_blocks')
        .select('*')
        .eq('is_active', true)
        .order('order_index', { ascending: true });

      if (fetchError) throw fetchError;
      
      setBlocks(data || []);
    } catch (err) {
      console.error('Error fetching content blocks:', err);
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  return { blocks, loading, error, refetch: fetchBlocks };
}
