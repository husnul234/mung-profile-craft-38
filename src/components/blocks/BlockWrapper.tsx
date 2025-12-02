import React, { useState } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Edit, Trash2, Eye, EyeOff } from 'lucide-react';
import { Tables } from '@/integrations/supabase/types';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { DefaultLayout } from './layouts/DefaultLayout';

type ContentBlock = Tables<'content_blocks'>;

interface BlockWrapperProps {
  block: ContentBlock;
  editMode: boolean;
  onUpdate?: () => void;
  onEdit?: (block: ContentBlock) => void;
  onDelete?: (blockId: string) => void;
  onToggleActive?: (block: ContentBlock) => void;
}

export const BlockWrapper = React.memo(({ block, editMode, onUpdate, onEdit, onDelete, onToggleActive }: BlockWrapperProps) => {
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  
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
    return <DefaultLayout block={block} layoutStyle={block.layout_style} />;
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`relative group w-full max-w-full ${editMode ? 'border-2 border-dashed border-border rounded-lg p-2 md:p-4' : ''}`}
    >
      {editMode && (
        <>
          <div className="flex items-center justify-between gap-2 mb-2 md:mb-0 md:absolute md:-top-3 md:left-4 bg-background border border-border rounded-md px-2 py-1 shadow-sm z-10 w-full md:w-auto">
            <div className="flex items-center gap-1 min-w-0">
              <button
                {...attributes}
                {...listeners}
                className="cursor-grab active:cursor-grabbing hover:text-primary touch-none shrink-0"
              >
                <GripVertical className="w-4 h-4 md:w-4 md:h-4" />
              </button>
              <span className="text-[11px] md:text-xs text-muted-foreground font-medium truncate">
                {block.type}
              </span>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 md:h-6 md:w-6"
                onClick={() => onToggleActive?.(block)}
                title={block.is_active ? 'Deactivate' : 'Activate'}
              >
                {block.is_active ? (
                  <Eye className="w-4 h-4 text-green-600" />
                ) : (
                  <EyeOff className="w-4 h-4 text-muted-foreground" />
                )}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 md:h-6 md:w-6"
                onClick={() => onEdit?.(block)}
              >
                <Edit className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 md:h-6 md:w-6 text-destructive"
                onClick={() => setDeleteDialogOpen(true)}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </div>

          <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will permanently delete the block "{block.title}". This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => {
                    onDelete?.(block.id);
                    setDeleteDialogOpen(false);
                  }}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </>
      )}
      {renderLayout()}
    </div>
  );
});
