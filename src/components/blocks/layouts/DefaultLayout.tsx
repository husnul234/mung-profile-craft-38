import { Tables } from '@/integrations/supabase/types';

type ContentBlock = Tables<'content_blocks'>;

interface DefaultLayoutProps {
  block: ContentBlock;
}

export function DefaultLayout({ block }: DefaultLayoutProps) {
  return (
    <div className="bg-card rounded-lg p-6 shadow-sm border border-border">
      <h3 className="text-xl font-semibold text-foreground mb-4">{block.title}</h3>
      <div className="prose prose-sm max-w-none text-muted-foreground">
        {typeof block.content === 'object' && block.content !== null && 'text' in block.content ? (
          <p>{String(block.content.text)}</p>
        ) : (
          <pre className="text-xs">{JSON.stringify(block.content, null, 2)}</pre>
        )}
      </div>
    </div>
  );
}
