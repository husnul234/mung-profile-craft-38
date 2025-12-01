import React, { useState, useEffect } from 'react';
import { DndContext, closestCenter, DragEndEvent } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { supabase } from '@/integrations/supabase/client';
import { Tables } from '@/integrations/supabase/types';
import { BlockWrapper } from './BlockWrapper';
import { Skeleton } from '@/components/ui/skeleton';

type ContentBlock = Tables<'content_blocks'>;

interface BlockRendererProps {
  editMode?: boolean;
  onBlockUpdate?: () => void;
}

export const BlockRenderer = React.memo(({ editMode = false, onBlockUpdate }: BlockRendererProps) => {
  const [blocks, setBlocks] = useState<ContentBlock[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBlocks();
  }, []);

  const fetchBlocks = async () => {
    try {
      const { data, error } = await supabase
        .from('content_blocks')
        .select('*')
        .eq('is_active', true)
        .order('order_index', { ascending: true });

      if (error) throw error;
      setBlocks(data || []);
    } catch (error) {
      console.error('Error fetching blocks:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    
    if (!over || active.id === over.id) return;

    const oldIndex = blocks.findIndex((b) => b.id === active.id);
    const newIndex = blocks.findIndex((b) => b.id === over.id);

    const newBlocks = [...blocks];
    const [movedBlock] = newBlocks.splice(oldIndex, 1);
    newBlocks.splice(newIndex, 0, movedBlock);

    // Update order_index for all blocks
    const updates = newBlocks.map((block, index) => ({
      id: block.id,
      order_index: index,
    }));

    setBlocks(newBlocks);

    try {
      for (const update of updates) {
        await supabase
          .from('content_blocks')
          .update({ order_index: update.order_index })
          .eq('id', update.id);
      }
      onBlockUpdate?.();
    } catch (error) {
      console.error('Error updating block order:', error);
      fetchBlocks(); // Revert on error
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  if (!editMode) {
    return (
      <div className="space-y-6">
        {blocks.map((block) => (
          <BlockWrapper key={block.id} block={block} editMode={false} />
        ))}
      </div>
    );
  }

  return (
    <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={blocks.map((b) => b.id)} strategy={verticalListSortingStrategy}>
        <div className="space-y-6">
          {blocks.map((block) => (
            <BlockWrapper key={block.id} block={block} editMode={editMode} onUpdate={fetchBlocks} />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
});
