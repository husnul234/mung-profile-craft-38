import { Tables } from '@/integrations/supabase/types';
import { AspectRatio } from '@/components/ui/aspect-ratio';

type ContentBlock = Tables<'content_blocks'>;

interface LargeImageLayoutProps {
  block: ContentBlock;
}

export function LargeImageLayout({ block }: LargeImageLayoutProps) {
  const content = block.content as { image?: string; text?: string; caption?: string };

  return (
    <div className="space-y-4">
      <h3 className="text-3xl font-bold text-foreground">{block.title}</h3>
      {content.image && (
        <AspectRatio ratio={16 / 9} className="overflow-hidden rounded-lg">
          <img
            src={content.image}
            alt={block.title}
            className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
          />
        </AspectRatio>
      )}
      {content.text && (
        <div className="prose prose-lg max-w-none text-foreground">
          <p>{content.text}</p>
        </div>
      )}
      {content.caption && (
        <p className="text-sm text-muted-foreground italic">{content.caption}</p>
      )}
    </div>
  );
}
