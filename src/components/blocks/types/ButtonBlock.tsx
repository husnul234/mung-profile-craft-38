import { Tables } from '@/integrations/supabase/types';
import { Button } from '@/components/ui/button';
import * as Icons from 'lucide-react';

type ContentBlock = Tables<'content_blocks'>;

interface ButtonBlockProps {
  block: ContentBlock;
  layoutStyle?: string;
}

export function ButtonBlock({ block, layoutStyle = 'default' }: ButtonBlockProps) {
  const content = block.content as {
    buttons?: Array<{
      text: string;
      url: string;
      style?: 'default' | 'secondary' | 'outline' | 'ghost';
      icon?: string;
    }>;
    alignment?: 'left' | 'center' | 'right';
  };

  if (!content.buttons || content.buttons.length === 0) {
    return null;
  }

  const alignmentClass = {
    left: 'justify-start',
    center: 'justify-center',
    right: 'justify-end',
  }[content.alignment || 'center'];

  // Compact layout - inline buttons
  if (layoutStyle === 'compact') {
    return (
      <div className="flex items-center gap-3 bg-muted/50 rounded-lg p-3 border border-border">
        {block.title && (
          <span className="font-semibold text-foreground text-sm">{block.title}</span>
        )}
        <div className="flex gap-2">
          {content.buttons.map((button, index) => {
            const IconComponent = button.icon && (Icons as any)[button.icon] ? (Icons as any)[button.icon] : null;
            return (
              <Button key={index} variant={button.style || 'default'} asChild size="sm">
                <a href={button.url} target="_blank" rel="noopener noreferrer">
                  {button.text}
                  {IconComponent && <IconComponent className="w-3 h-3 ml-1" />}
                </a>
              </Button>
            );
          })}
        </div>
      </div>
    );
  }

  // Grid layout - buttons in grid
  if (layoutStyle === 'grid') {
    return (
      <div className="bg-card rounded-lg p-4 shadow-sm border border-border">
        {block.title && (
          <h4 className="font-semibold text-foreground mb-3 text-sm">{block.title}</h4>
        )}
        <div className="grid grid-cols-2 gap-2">
          {content.buttons.map((button, index) => {
            const IconComponent = button.icon && (Icons as any)[button.icon] ? (Icons as any)[button.icon] : null;
            return (
              <Button key={index} variant={button.style || 'default'} asChild size="sm" className="w-full">
                <a href={button.url} target="_blank" rel="noopener noreferrer">
                  {button.text}
                  {IconComponent && <IconComponent className="w-3 h-3 ml-1" />}
                </a>
              </Button>
            );
          })}
        </div>
      </div>
    );
  }

  // Large image layout - large prominent buttons
  if (layoutStyle === 'large_image') {
    return (
      <div className="space-y-4">
        {block.title && (
          <h2 className="text-3xl font-bold text-foreground">{block.title}</h2>
        )}
        <div className={`flex flex-wrap gap-4 ${alignmentClass}`}>
          {content.buttons.map((button, index) => {
            const IconComponent = button.icon && (Icons as any)[button.icon] ? (Icons as any)[button.icon] : null;
            return (
              <Button key={index} variant={button.style || 'default'} asChild size="lg" className="text-lg px-8 py-6">
                <a href={button.url} target="_blank" rel="noopener noreferrer">
                  {button.text}
                  {IconComponent && <IconComponent className="w-5 h-5 ml-2" />}
                </a>
              </Button>
            );
          })}
        </div>
      </div>
    );
  }

  // Default layout
  return (
    <div className="bg-card rounded-lg p-6 shadow-sm border border-border">
      {block.title && (
        <h3 className="text-xl font-semibold text-foreground mb-4">{block.title}</h3>
      )}
      <div className={`flex flex-wrap gap-3 ${alignmentClass}`}>
        {content.buttons.map((button, index) => {
          const IconComponent = button.icon && (Icons as any)[button.icon]
            ? (Icons as any)[button.icon]
            : null;

          return (
            <Button
              key={index}
              variant={button.style || 'default'}
              asChild
              className="gap-2"
            >
              <a href={button.url} target="_blank" rel="noopener noreferrer">
                {button.text}
                {IconComponent && <IconComponent className="w-4 h-4" />}
              </a>
            </Button>
          );
        })}
      </div>
    </div>
  );
}
