import { Tables } from '@/integrations/supabase/types';

type ContentBlock = Tables<'content_blocks'>;

interface GridLayoutProps {
  block: ContentBlock;
}

export function GridLayout({ block }: GridLayoutProps) {
  const items = typeof block.content === 'object' && block.content !== null && 'items' in block.content
    ? (block.content.items as Array<{ title?: string; description?: string; image?: string }>)
    : [];

  return (
    <div className="space-y-4">
      <h3 className="text-2xl font-bold text-foreground">{block.title}</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((item, index) => (
          <div
            key={index}
            className="bg-card rounded-lg p-4 shadow-sm border border-border hover:shadow-md transition-shadow"
          >
            {item.image && (
              <img
                src={item.image}
                alt={item.title || ''}
                className="w-full h-32 object-cover rounded-md mb-3"
              />
            )}
            {item.title && (
              <h4 className="font-semibold text-foreground mb-2">{item.title}</h4>
            )}
            {item.description && (
              <p className="text-sm text-muted-foreground">{item.description}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
