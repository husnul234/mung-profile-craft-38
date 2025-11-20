import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Edit, Trash2 } from 'lucide-react';
import { Tables } from '@/integrations/supabase/types';
import { Button } from '@/components/ui/button';
import { DefaultLayout } from './layouts/DefaultLayout';
import { GridLayout } from './layouts/GridLayout';
import { LargeImageLayout } from './layouts/LargeImageLayout';
import { CompactLayout } from './layouts/CompactLayout';

type ContentBlock = Tables<'content_blocks'>;

interface BlockWrapperProps {
  block: ContentBlock;
  editMode: boolean;
  onUpdate?: () => void;
}

export function BlockWrapper({ block, editMode, onUpdate }: BlockWrapperProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: block.id, disabled: !editMode });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const renderLayout = () => {
    const layoutProps = { block };

    switch (block.layout_style) {
      case 'grid':
        return <GridLayout {...layoutProps} />;
      case 'large_image':
        return <LargeImageLayout {...layoutProps} />;
      case 'compact':
        return <CompactLayout {...layoutProps} />;
      default:
        return <DefaultLayout {...layoutProps} />;
    }
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`relative group ${editMode ? 'border-2 border-dashed border-border rounded-lg p-4' : ''}`}
    >
      {editMode && (
        <div className="absolute -top-3 left-4 flex items-center gap-2 bg-background border border-border rounded-md px-2 py-1 shadow-sm z-10">
          <button
            {...attributes}
            {...listeners}
            className="cursor-grab active:cursor-grabbing hover:text-primary"
          >
            <GripVertical className="w-4 h-4" />
          </button>
          <span className="text-xs text-muted-foreground">{block.type}</span>
          <Button variant="ghost" size="icon" className="h-6 w-6">
            <Edit className="w-3 h-3" />
          </Button>
          <Button variant="ghost" size="icon" className="h-6 w-6 text-destructive">
            <Trash2 className="w-3 h-3" />
          </Button>
        </div>
      )}
      {renderLayout()}
    </div>
  );
}
