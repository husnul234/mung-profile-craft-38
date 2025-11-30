import { Tables } from '@/integrations/supabase/types';
import { Check, Circle, Square } from 'lucide-react';

type ContentBlock = Tables<'content_blocks'>;

interface ListBlockProps {
  block: ContentBlock;
}

export function ListBlock({ block }: ListBlockProps) {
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
