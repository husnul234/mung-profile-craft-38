import { Tables } from '@/integrations/supabase/types';
import { TextBlock } from '../types/TextBlock';
import { ToolsBlock } from '../types/ToolsBlock';
import { ProductsBlock } from '../types/ProductsBlock';
import { WorkshopsBlock } from '../types/WorkshopsBlock';
import { ResourcesBlock } from '../types/ResourcesBlock';
import { CustomHtmlBlock } from '../types/CustomHtmlBlock';
import { ImageGalleryBlock } from '../types/ImageGalleryBlock';

type ContentBlock = Tables<'content_blocks'>;

interface DefaultLayoutProps {
  block: ContentBlock;
}

export function DefaultLayout({ block }: DefaultLayoutProps) {
  // Route to specific block type component
  switch (block.type) {
    case 'text':
      return <TextBlock block={block} />;
    case 'tools':
      return <ToolsBlock block={block} />;
    case 'products':
      return <ProductsBlock block={block} />;
    case 'workshops':
      return <WorkshopsBlock block={block} />;
    case 'resources':
      return <ResourcesBlock block={block} />;
    case 'custom_html':
      return <CustomHtmlBlock block={block} />;
    case 'image_gallery':
      return <ImageGalleryBlock block={block} />;
    default:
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
}
