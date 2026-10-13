import { Tables } from '@/integrations/supabase/types';
import { sanitizeHtml } from '@/lib/sanitizeHtml';

type ContentBlock = Tables<'content_blocks'>;

interface TextBlockProps {
  block: ContentBlock;
  layoutStyle?: string;
}

export function TextBlock({ block, layoutStyle = 'default' }: TextBlockProps) {
  const content = block.content as { text?: string; html?: string };

  // Compact layout
  if (layoutStyle === 'compact') {
    return (
      <div className="bg-muted/50 rounded-lg p-4 border border-border">
        <h4 className="font-semibold text-foreground mb-2 text-sm">{block.title}</h4>
        {content.html ? (
          <div className="prose prose-xs max-w-none text-muted-foreground line-clamp-3" dangerouslySetInnerHTML={{ __html: sanitizeHtml(content.html) }} />
        ) : content.text ? (
          <p className="text-sm text-muted-foreground line-clamp-3">{content.text}</p>
        ) : null}
      </div>
    );
  }

  // Large image layout
  if (layoutStyle === 'large_image') {
    return (
      <div className="space-y-4">
        <h2 className="text-3xl font-bold text-foreground">{block.title}</h2>
        {content.html ? (
          <div className="prose prose-lg max-w-none text-foreground" dangerouslySetInnerHTML={{ __html: sanitizeHtml(content.html) }} />
        ) : content.text ? (
          <p className="text-lg text-muted-foreground whitespace-pre-wrap">{content.text}</p>
        ) : (
          <p className="text-muted-foreground">No content</p>
        )}
      </div>
    );
  }

  // Grid layout - for multiple text sections
  if (layoutStyle === 'grid') {
    return (
      <div className="bg-card rounded-lg p-4 shadow-sm border border-border h-full">
        <h4 className="font-semibold text-foreground mb-3 text-sm">{block.title}</h4>
        {content.html ? (
          <div className="prose prose-xs max-w-none text-muted-foreground" dangerouslySetInnerHTML={{ __html: sanitizeHtml(content.html) }} />
        ) : content.text ? (
          <p className="text-sm text-muted-foreground">{content.text}</p>
        ) : null}
      </div>
    );
  }

  // Default layout
  return (
    <div className="bg-card rounded-lg p-6 shadow-sm border border-border">
      <h3 className="text-2xl font-bold text-foreground mb-4">{block.title}</h3>
      {content.html ? (
        <div
          className="prose prose-sm max-w-none text-muted-foreground"
          dangerouslySetInnerHTML={{ __html: sanitizeHtml(content.html) }}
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
