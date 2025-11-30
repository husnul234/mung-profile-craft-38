import { Tables } from '@/integrations/supabase/types';
import { Check, Circle, Square } from 'lucide-react';

type ContentBlock = Tables<'content_blocks'>;

interface ListBlockProps {
  block: ContentBlock;
  layoutStyle?: string;
}

export function ListBlock({ block, layoutStyle = 'default' }: ListBlockProps) {
  const content = block.content as {
    list_style?: 'bullet' | 'number' | 'check' | 'none';
    items?: Array<{ text: string }>;
  };

  if (!content.items || content.items.length === 0) {
    return null;
  }

  const style = content.list_style || 'bullet';

  const renderIcon = () => {
    switch (style) {
      case 'check':
        return <Check className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />;
      case 'bullet':
        return <Circle className="w-2 h-2 fill-current text-foreground flex-shrink-0 mt-2" />;
      default:
        return null;
    }
  };

  // Compact layout - horizontal list
  if (layoutStyle === 'compact') {
    return (
      <div className="bg-muted/50 rounded-lg p-3 border border-border">
        {block.title && (
          <h4 className="font-semibold text-foreground mb-2 text-sm">{block.title}</h4>
        )}
        <div className="flex flex-wrap gap-2">
          {content.items.map((item, index) => (
            <span key={index} className="text-sm text-muted-foreground bg-background px-2 py-1 rounded">
              {item.text}
            </span>
          ))}
        </div>
      </div>
    );
  }

  // Grid layout - multi-column
  if (layoutStyle === 'grid') {
    return (
      <div className="bg-card rounded-lg p-6 shadow-sm border border-border">
        {block.title && (
          <h3 className="text-xl font-semibold text-foreground mb-4">{block.title}</h3>
        )}
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2">
          {content.items.map((item, index) => (
            <li key={index} className="flex gap-3 items-start">
              {style === 'number' ? (
                <span className="font-semibold text-primary flex-shrink-0">{index + 1}.</span>
              ) : (
                renderIcon()
              )}
              <span className="text-foreground text-sm">{item.text}</span>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  // Large image layout - large icons
  if (layoutStyle === 'large_image') {
    return (
      <div className="space-y-4">
        {block.title && (
          <h2 className="text-3xl font-bold text-foreground">{block.title}</h2>
        )}
        <ul className="space-y-4">
          {content.items.map((item, index) => (
            <li key={index} className="flex gap-4 items-start bg-card p-4 rounded-lg border border-border">
              {style === 'number' ? (
                <span className="font-bold text-2xl text-primary flex-shrink-0">{index + 1}.</span>
              ) : style === 'check' ? (
                <Check className="w-8 h-8 text-primary flex-shrink-0" />
              ) : (
                <Circle className="w-4 h-4 fill-current text-primary flex-shrink-0 mt-2" />
              )}
              <span className="text-foreground text-lg">{item.text}</span>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  // Default layout
  return (
    <div className="bg-card rounded-lg p-6 shadow-sm border border-border">
      {block.title && (
        <h3 className="text-xl font-semibold text-foreground mb-4">{block.title}</h3>
      )}
      <ul className="space-y-3">
        {content.items.map((item, index) => (
          <li key={index} className="flex gap-3 items-start">
            {style === 'number' ? (
              <span className="font-semibold text-primary flex-shrink-0">{index + 1}.</span>
            ) : (
              renderIcon()
            )}
            <span className="text-foreground">{item.text}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
