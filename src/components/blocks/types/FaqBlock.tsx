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
}

export function FaqBlock({ block }: FaqBlockProps) {
  const content = block.content as {
    items?: Array<{ question: string; answer: string }>;
  };

  if (!content.items || content.items.length === 0) {
    return null;
  }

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
