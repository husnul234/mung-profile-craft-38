import { Tables } from '@/integrations/supabase/types';

type ContentBlock = Tables<'content_blocks'>;

interface EmbedBlockProps {
  block: ContentBlock;
  layoutStyle?: string;
}

export function EmbedBlock({ block, layoutStyle = 'default' }: EmbedBlockProps) {
  const content = block.content as {
    embed_code?: string;
    height?: string;
  };

  if (!content.embed_code) {
    return null;
  }

  return (
    <div className="bg-card rounded-lg p-6 shadow-sm border border-border">
      {block.title && (
        <h3 className="text-xl font-semibold text-foreground mb-4">{block.title}</h3>
      )}
      <div 
        className="w-full overflow-hidden rounded-lg"
        style={{ height: content.height || '400px' }}
        dangerouslySetInnerHTML={{ __html: content.embed_code }}
      />
    </div>
  );
}
