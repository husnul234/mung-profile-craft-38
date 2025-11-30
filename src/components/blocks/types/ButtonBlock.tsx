import { Tables } from '@/integrations/supabase/types';
import { Button } from '@/components/ui/button';
import * as Icons from 'lucide-react';

type ContentBlock = Tables<'content_blocks'>;

interface ButtonBlockProps {
  block: ContentBlock;
}

export function ButtonBlock({ block }: ButtonBlockProps) {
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
