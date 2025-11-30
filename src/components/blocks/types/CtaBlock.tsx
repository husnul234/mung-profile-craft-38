import { Tables } from '@/integrations/supabase/types';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';

type ContentBlock = Tables<'content_blocks'>;

interface CtaBlockProps {
  block: ContentBlock;
}

export function CtaBlock({ block }: CtaBlockProps) {
  const content = block.content as {
    heading?: string;
    subheading?: string;
    button_text?: string;
    button_url?: string;
    button_style?: 'primary' | 'secondary' | 'outline';
    background_color?: string;
  };

  const bgStyle = content.background_color?.includes('gradient')
    ? { background: content.background_color }
    : { backgroundColor: content.background_color || 'hsl(var(--primary))' };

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
          variant={content.button_style === 'primary' ? 'default' : content.button_style || 'secondary'}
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
