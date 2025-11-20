import { Tables } from '@/integrations/supabase/types';

type ContentBlock = Tables<'content_blocks'>;

interface CompactLayoutProps {
  block: ContentBlock;
}

export function CompactLayout({ block }: CompactLayoutProps) {
  const content = block.content as { text?: string; icon?: string };

  return (
    <div className="flex items-start gap-4 bg-muted/50 rounded-lg p-4 border border-border">
      {content.icon && (
        <div className="flex-shrink-0 w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
          <span className="text-xl">{content.icon}</span>
        </div>
      )}
      <div className="flex-1 min-w-0">
        <h4 className="font-semibold text-foreground mb-1">{block.title}</h4>
        {content.text && (
          <p className="text-sm text-muted-foreground line-clamp-2">{content.text}</p>
        )}
      </div>
    </div>
  );
}
