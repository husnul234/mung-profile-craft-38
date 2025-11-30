import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Tables } from '@/integrations/supabase/types';
import ToolsSection from '@/components/ToolsSection';
import { Skeleton } from '@/components/ui/skeleton';

type ContentBlock = Tables<'content_blocks'>;

interface ToolsBlockProps {
  block: ContentBlock;
  layoutStyle?: string;
}

export function ToolsBlock({ block, layoutStyle = 'default' }: ToolsBlockProps) {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Small delay to simulate loading
    const timer = setTimeout(() => setLoading(false), 300);
    return () => clearTimeout(timer);
  }, []);

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold text-foreground">{block.title}</h2>
      <ToolsSection />
    </div>
  );
}
