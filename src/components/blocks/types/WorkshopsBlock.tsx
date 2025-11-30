import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Tables } from '@/integrations/supabase/types';
import { WorkshopSection } from '@/components/WorkshopSection';
import { Skeleton } from '@/components/ui/skeleton';
import { Presentation } from 'lucide-react';

type ContentBlock = Tables<'content_blocks'>;
type WorkshopItem = Tables<'workshop_items'>;

interface WorkshopsBlockProps {
  block: ContentBlock;
  layoutStyle?: string;
}

export function WorkshopsBlock({ block, layoutStyle = 'default' }: WorkshopsBlockProps) {
  const [workshops, setWorkshops] = useState<WorkshopItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchWorkshops();
  }, []);

  const fetchWorkshops = async () => {
    try {
      const { data, error } = await supabase
        .from('workshop_items')
        .select('*')
        .eq('is_active', true)
        .order('order_index', { ascending: true });

      if (error) throw error;
      setWorkshops(data || []);
    } catch (error) {
      console.error('Error fetching workshops:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Skeleton className="h-64 w-full" />;
  }

  const workshopGallery = workshops
    .filter(w => w.image_url)
    .map(w => ({
      image: w.image_url!,
      link: w.url || '#',
    }));

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
        <Presentation className="w-6 h-6" />
        {block.title}
      </h2>
      <WorkshopSection workshopGallery={workshopGallery} />
    </div>
  );
}
