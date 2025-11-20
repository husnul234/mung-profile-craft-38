import { Tables } from '@/integrations/supabase/types';

type ContentBlock = Tables<'content_blocks'>;

interface TextBlockProps {
  block: ContentBlock;
}

export function TextBlock({ block }: TextBlockProps) {
  const content = block.content as { text?: string; html?: string };

  return (
    <div className="bg-card rounded-lg p-6 shadow-sm border border-border">
      <h3 className="text-2xl font-bold text-foreground mb-4">{block.title}</h3>
      {content.html ? (
        <div
          className="prose prose-sm max-w-none text-muted-foreground"
          dangerouslySetInnerHTML={{ __html: content.html }}
        />
      ) : content.text ? (
        <div className="prose prose-sm max-w-none text-muted-foreground whitespace-pre-wrap">
          {content.text}
        </div>
      ) : (
        <p className="text-muted-foreground">No content</p>
      )}
    </div>
  );
}
