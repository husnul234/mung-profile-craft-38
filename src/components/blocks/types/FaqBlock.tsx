import { Tables } from '@/integrations/supabase/types';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

type ContentBlock = Tables<'content_blocks'>;

interface FaqBlockProps {
  block: ContentBlock;
  layoutStyle?: string;
}

export function FaqBlock({ block, layoutStyle = 'default' }: FaqBlockProps) {
  const content = block.content as {
    items?: Array<{ question: string; answer: string }>;
  };

  if (!content.items || content.items.length === 0) {
    return null;
  }

  // Compact layout - simple list
  if (layoutStyle === 'compact') {
    return (
      <div className="bg-muted/50 rounded-lg p-4 border border-border">
        {block.title && (
          <h4 className="font-semibold text-foreground mb-3">{block.title}</h4>
        )}
        <ul className="space-y-2 text-sm">
          {content.items.map((item, index) => (
            <li key={index} className="text-muted-foreground">
              <strong className="text-foreground">{item.question}</strong>
              <p className="mt-1">{item.answer}</p>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  // Grid layout - questions in grid
  if (layoutStyle === 'grid') {
    return (
      <div className="space-y-4">
        {block.title && (
          <h3 className="text-xl font-semibold text-foreground">{block.title}</h3>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {content.items.map((item, index) => (
            <div key={index} className="bg-card rounded-lg p-4 shadow-sm border border-border">
              <h4 className="font-semibold text-foreground mb-2 text-sm">{item.question}</h4>
              <p className="text-sm text-muted-foreground">{item.answer}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Large image layout - bigger accordion
  if (layoutStyle === 'large_image') {
    return (
      <div className="space-y-4">
        {block.title && (
          <h2 className="text-3xl font-bold text-foreground">{block.title}</h2>
        )}
        <Accordion type="single" collapsible className="w-full space-y-3">
          {content.items.map((item, index) => (
            <AccordionItem key={index} value={`item-${index}`} className="border border-border rounded-lg px-6">
              <AccordionTrigger className="text-left text-lg font-semibold hover:no-underline">
                {item.question}
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground text-base">
                {item.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    );
  }

  // Default layout
  return (
    <div className="bg-card rounded-lg p-6 shadow-sm border border-border">
      {block.title && (
        <h3 className="text-xl font-semibold text-foreground mb-4">{block.title}</h3>
      )}
      <Accordion type="single" collapsible className="w-full">
        {content.items.map((item, index) => (
          <AccordionItem key={index} value={`item-${index}`}>
            <AccordionTrigger className="text-left">
              {item.question}
            </AccordionTrigger>
            <AccordionContent className="text-muted-foreground">
              {item.answer}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
