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
  layoutStyle?: string;
}

export function DefaultLayout({ block, layoutStyle = 'default' }: DefaultLayoutProps) {
  // Plain Text block - render naked without Card wrapper
  if (block.type === 'plain_text') {
    const content = block.content as { html?: string };
    return (
      <div className="w-full">
        {content.html ? (
          <div
            className="prose prose-lg prose-custom max-w-none dark:prose-invert"
            dangerouslySetInnerHTML={{ __html: content.html }}
          />
        ) : (
          <p className="text-muted-foreground">No content</p>
        )}
      </div>
    );
  }

  // Route to specific block type component with layoutStyle
  switch (block.type) {
    case 'text':
      return <TextBlock block={block} layoutStyle={layoutStyle} />;
    case 'tools':
      return <ToolsBlock block={block} layoutStyle={layoutStyle} />;
    case 'products':
      return <ProductsBlock block={block} layoutStyle={layoutStyle} />;
    case 'workshops':
      return <WorkshopsBlock block={block} layoutStyle={layoutStyle} />;
    case 'resources':
      return <ResourcesBlock block={block} layoutStyle={layoutStyle} />;
    case 'custom_html':
      return <CustomHtmlBlock block={block} layoutStyle={layoutStyle} />;
    case 'image_gallery':
      return <ImageGalleryBlock block={block} layoutStyle={layoutStyle} />;
    case 'video':
      return <VideoBlock block={block} layoutStyle={layoutStyle} />;
    case 'faq':
      return <FaqBlock block={block} layoutStyle={layoutStyle} />;
    case 'testimonial':
      return <TestimonialBlock block={block} layoutStyle={layoutStyle} />;
    case 'contact_form':
      return <ContactFormBlock block={block} layoutStyle={layoutStyle} />;
    case 'cta':
      return <CtaBlock block={block} layoutStyle={layoutStyle} />;
    case 'button':
      return <ButtonBlock block={block} layoutStyle={layoutStyle} />;
    case 'list':
      return <ListBlock block={block} layoutStyle={layoutStyle} />;
    case 'embed':
      return <EmbedBlock block={block} layoutStyle={layoutStyle} />;
    case 'divider':
      return <DividerBlock block={block} layoutStyle={layoutStyle} />;
    case 'spacer':
      return <SpacerBlock block={block} layoutStyle={layoutStyle} />;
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
