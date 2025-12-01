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
      className={`relative group ${editMode ? 'border-2 border-dashed border-border rounded-lg p-2 md:p-4' : ''}`}
    >
      {editMode && (
        <>
          <div className="absolute -top-3 left-2 md:left-4 flex items-center gap-1 bg-background border border-border rounded-md px-1.5 md:px-2 py-1 shadow-sm z-10">
            <button
              {...attributes}
              {...listeners}
              className="cursor-grab active:cursor-grabbing hover:text-primary touch-none"
            >
              <GripVertical className="w-3 h-3 md:w-4 md:h-4" />
            </button>
            <span className="text-[10px] md:text-xs text-muted-foreground font-medium hidden sm:inline">{block.type}</span>
            <div className="w-px h-3 md:h-4 bg-border hidden sm:block" />
            <Button
              variant="ghost"
              size="icon"
              className="h-5 w-5 md:h-6 md:w-6"
              onClick={() => onToggleActive?.(block)}
              title={block.is_active ? 'Deactivate' : 'Activate'}
            >
              {block.is_active ? (
                <Eye className="w-3 h-3 text-green-600" />
              ) : (
                <EyeOff className="w-3 h-3 text-muted-foreground" />
              )}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-5 w-5 md:h-6 md:w-6"
              onClick={() => onEdit?.(block)}
            >
              <Edit className="w-3 h-3" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-5 w-5 md:h-6 md:w-6 text-destructive"
              onClick={() => setDeleteDialogOpen(true)}
            >
              <Trash2 className="w-3 h-3" />
            </Button>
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
