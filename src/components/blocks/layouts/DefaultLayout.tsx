import { Tables } from '@/integrations/supabase/types';
import { TextBlock } from '../types/TextBlock';
import { ToolsBlock } from '../types/ToolsBlock';
import { ProductsBlock } from '../types/ProductsBlock';
import { WorkshopsBlock } from '../types/WorkshopsBlock';
import { ResourcesBlock } from '../types/ResourcesBlock';
import { CustomHtmlBlock } from '../types/CustomHtmlBlock';
import { ImageGalleryBlock } from '../types/ImageGalleryBlock';
import { VideoBlock } from '../types/VideoBlock';
import { FaqBlock } from '../types/FaqBlock';
import { TestimonialBlock } from '../types/TestimonialBlock';
import { ContactFormBlock } from '../types/ContactFormBlock';
import { CtaBlock } from '../types/CtaBlock';
import { ButtonBlock } from '../types/ButtonBlock';
import { ListBlock } from '../types/ListBlock';
import { EmbedBlock } from '../types/EmbedBlock';
import { DividerBlock } from '../types/DividerBlock';
import { SpacerBlock } from '../types/SpacerBlock';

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
    case 'video':
      return <VideoBlock block={block} />;
    case 'faq':
      return <FaqBlock block={block} />;
    case 'testimonial':
      return <TestimonialBlock block={block} />;
    case 'contact_form':
      return <ContactFormBlock block={block} />;
    case 'cta':
      return <CtaBlock block={block} />;
    case 'button':
      return <ButtonBlock block={block} />;
    case 'list':
      return <ListBlock block={block} />;
    case 'embed':
      return <EmbedBlock block={block} />;
    case 'divider':
      return <DividerBlock block={block} />;
    case 'spacer':
      return <SpacerBlock block={block} />;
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
