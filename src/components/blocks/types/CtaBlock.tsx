import { Tables } from '@/integrations/supabase/types';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';

type ContentBlock = Tables<'content_blocks'>;

interface CtaBlockProps {
  block: ContentBlock;
  layoutStyle?: string;
}

export function CtaBlock({ block, layoutStyle = 'default' }: CtaBlockProps) {
  const content = block.content as {
    heading?: string;
    subheading?: string;
    button_text?: string;
    button_url?: string;
    button_style?: 'default' | 'secondary' | 'outline';
    background_color?: string;
  };

  const bgStyle = content.background_color?.includes('gradient')
    ? { background: content.background_color }
    : { backgroundColor: content.background_color || 'hsl(var(--primary))' };

  // Compact layout - inline button
  if (layoutStyle === 'compact') {
    return (
      <div className="flex items-center justify-between gap-4 bg-muted/50 rounded-lg p-4 border border-border">
        <div className="flex-1">
          {content.heading && (
            <h4 className="font-semibold text-foreground mb-1">{content.heading}</h4>
          )}
          {content.subheading && (
            <p className="text-sm text-muted-foreground">{content.subheading}</p>
          )}
        </div>
        {content.button_text && content.button_url && (
          <Button
            variant={content.button_style || 'default'}
            asChild
            size="sm"
          >
            <a href={content.button_url} target="_blank" rel="noopener noreferrer">
              {content.button_text}
            </a>
          </Button>
        )}
      </div>
    );
  }

  // Grid layout - side by side
  if (layoutStyle === 'grid') {
    return (
      <div className="bg-card rounded-lg p-6 shadow-sm border border-border">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex-1 text-left">
            {content.heading && (
              <h3 className="text-2xl font-bold text-foreground mb-2">{content.heading}</h3>
            )}
            {content.subheading && (
              <p className="text-muted-foreground">{content.subheading}</p>
            )}
          </div>
          {content.button_text && content.button_url && (
            <Button
              size="lg"
              variant={content.button_style || 'default'}
              asChild
              className="gap-2 flex-shrink-0"
            >
              <a href={content.button_url} target="_blank" rel="noopener noreferrer">
                {content.button_text}
                <ArrowRight className="w-5 h-5" />
              </a>
            </Button>
          )}
        </div>
      </div>
    );
  }

  // Large image layout - full width banner
  if (layoutStyle === 'large_image') {
    return (
      <div 
        className="rounded-lg p-16 shadow-xl border border-border text-center"
        style={bgStyle}
      >
        {content.heading && (
          <h2 className="text-4xl md:text-5xl font-bold text-primary-foreground mb-6">
            {content.heading}
          </h2>
        )}
        {content.subheading && (
          <p className="text-xl text-primary-foreground/90 mb-10 max-w-3xl mx-auto">
            {content.subheading}
          </p>
        )}
        {content.button_text && content.button_url && (
          <Button
            size="lg"
            variant={content.button_style || 'default'}
            asChild
            className="gap-2 text-lg px-8 py-6"
          >
            <a href={content.button_url} target="_blank" rel="noopener noreferrer">
              {content.button_text}
              <ArrowRight className="w-6 h-6" />
            </a>
          </Button>
        )}
      </div>
    );
  }

  // Default layout
  return (
    <div 
      className="rounded-lg p-12 shadow-lg border border-border text-center"
      style={bgStyle}
    >
      {content.heading && (
        <h2 className="text-3xl font-bold text-primary-foreground mb-4">
          {content.heading}
        </h2>
      )}
      {content.subheading && (
        <p className="text-lg text-primary-foreground/90 mb-8 max-w-2xl mx-auto">
          {content.subheading}
        </p>
      )}
      {content.button_text && content.button_url && (
        <Button
          size="lg"
          variant={content.button_style || 'default'}
          asChild
          className="gap-2"
        >
          <a href={content.button_url} target="_blank" rel="noopener noreferrer">
            {content.button_text}
            <ArrowRight className="w-5 h-5" />
          </a>
        </Button>
      )}
    </div>
  );
}
