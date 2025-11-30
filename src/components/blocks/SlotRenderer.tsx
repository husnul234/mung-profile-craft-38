import { Tables } from '@/integrations/supabase/types';
import { BlockWrapper } from './BlockWrapper';

type ContentBlock = Tables<'content_blocks'>;

interface SlotRendererProps {
  blocks: ContentBlock[];
  position: string;
}

export function SlotRenderer({ blocks, position }: SlotRendererProps) {
  const slotBlocks = blocks.filter(block => {
    const blockPosition = (block as any).position || 'middle';
    return blockPosition === position && block.is_active;
  }).sort((a, b) => a.order_index - b.order_index);

  if (slotBlocks.length === 0) {
    return null;
  }

  return (
    <div className="space-y-6">
      {slotBlocks.map((block) => (
        <BlockWrapper key={block.id} block={block} editMode={false} />
      ))}
    </div>
  );
}
