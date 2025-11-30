import { Tables } from '@/integrations/supabase/types';
import { AlertCircle } from 'lucide-react';

type ContentBlock = Tables<'content_blocks'>;

interface CustomHtmlBlockProps {
  block: ContentBlock;
  layoutStyle?: string;
}

export function CustomHtmlBlock({ block, layoutStyle = 'default' }: CustomHtmlBlockProps) {
  const content = block.content as { html?: string };

  if (!content.html) {
    return (
      <div className="bg-muted/50 rounded-lg p-6 border border-border">
        <div className="flex items-center gap-2 text-muted-foreground">
          <AlertCircle className="w-5 h-5" />
          <p>No HTML content provided</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-lg p-6 shadow-sm border border-border">
      <h3 className="text-2xl font-bold text-foreground mb-4">{block.title}</h3>
      <div
        className="custom-html-content"
        dangerouslySetInnerHTML={{ __html: content.html }}
      />
    </div>
  );
}
