import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Tables } from '@/integrations/supabase/types';
import { FreeResourcesCarousel } from '@/components/FreeResourcesCarousel';
import { Skeleton } from '@/components/ui/skeleton';
import { Gift } from 'lucide-react';

type ContentBlock = Tables<'content_blocks'>;
type FreeResource = Tables<'free_resources'>;

interface ResourcesBlockProps {
  block: ContentBlock;
  layoutStyle?: string;
}

export function ResourcesBlock({ block, layoutStyle = 'default' }: ResourcesBlockProps) {
  const [resources, setResources] = useState<FreeResource[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchResources();
  }, []);

  const fetchResources = async () => {
    try {
      const { data, error } = await supabase
        .from('free_resources')
        .select('*')
        .eq('is_active', true)
        .order('order_index', { ascending: true });

      if (error) throw error;
      setResources(data || []);
    } catch (error) {
      console.error('Error fetching resources:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Skeleton className="h-48 w-full" />;
  }

  const formattedResources = resources.map(r => ({
    image: r.image_url,
    link: r.link,
  }));

  return (
    <div className="bg-card rounded-lg border border-border p-4 shadow-sm">
      <div className="flex items-center gap-2 mb-4">
        <Gift className="w-5 h-5 text-primary" />
        <h3 className="text-xl font-semibold text-foreground">{block.title}</h3>
      </div>
      <FreeResourcesCarousel resources={formattedResources} />
    </div>
  );
}
