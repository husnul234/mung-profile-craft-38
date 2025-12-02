import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { DndContext, closestCenter, DragEndEvent } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Plus, Eye, EyeOff } from 'lucide-react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { supabase } from '@/integrations/supabase/client';
import { Tables } from '@/integrations/supabase/types';
import { useToast } from '@/hooks/use-toast';
import { BlockWrapper } from '@/components/blocks/BlockWrapper';
import { BlockFormDialog } from '@/components/blocks/admin/BlockFormDialog';
import { BlockRenderer } from '@/components/blocks/BlockRenderer';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { useLayoutPreferences } from '@/hooks/useLayoutPreferences';

type ContentBlock = Tables<'content_blocks'>;

export default function AdminPageBuilder() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [blocks, setBlocks] = useState<ContentBlock[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingBlock, setEditingBlock] = useState<ContentBlock | null>(null);
  const [previewMode, setPreviewMode] = useState(false);
  const { preferences, loading: preferencesLoading, updatePreference } = useLayoutPreferences();

  useEffect(() => {
    checkAuth();
    fetchBlocks();
  }, []);

  const checkAuth = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      navigate('/admin/login');
      return;
    }

    const { data: isAdmin } = await supabase.rpc('is_admin', {
      user_id: session.user.id,
    });

    if (!isAdmin) {
      navigate('/');
      toast({
        title: "Access Denied",
        description: "You don't have permission to access this page.",
        variant: "destructive",
      });
    }
  };

  const fetchBlocks = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('content_blocks')
        .select('*')
        .order('order_index', { ascending: true });

      if (error) throw error;
      setBlocks(data || []);
    } catch (error) {
      console.error('Error fetching blocks:', error);
      toast({
        title: "Error",
        description: "Failed to load blocks",
        variant: "destructive",
      });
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
      toast({
        title: "Success",
        description: "Block order updated",
      });
    } catch (error) {
      console.error('Error updating block order:', error);
      toast({
        title: "Error",
        description: "Failed to update block order",
        variant: "destructive",
      });
      fetchBlocks();
    }
  };

  const handleAddBlock = () => {
    setEditingBlock(null);
    setIsFormOpen(true);
  };

  const handleEditBlock = (block: ContentBlock) => {
    setEditingBlock(block);
    setIsFormOpen(true);
  };

  const handleFormClose = () => {
    setIsFormOpen(false);
    setEditingBlock(null);
    fetchBlocks();
  };

  const handleDeleteBlock = async (blockId: string) => {
    try {
      const { error } = await supabase
        .from('content_blocks')
        .delete()
        .eq('id', blockId);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Block deleted successfully",
      });
      fetchBlocks();
    } catch (error) {
      console.error('Error deleting block:', error);
      toast({
        title: "Error",
        description: "Failed to delete block",
        variant: "destructive",
      });
    }
  };

  const handleToggleActive = async (block: ContentBlock) => {
    try {
      const { error } = await supabase
        .from('content_blocks')
        .update({ is_active: !block.is_active })
        .eq('id', block.id);

      if (error) throw error;

      toast({
        title: "Success",
        description: `Block ${!block.is_active ? 'activated' : 'deactivated'}`,
      });
      fetchBlocks();
    } catch (error) {
      console.error('Error toggling block:', error);
      toast({
        title: "Error",
        description: "Failed to toggle block status",
        variant: "destructive",
      });
    }
  };

  const handleToggleBlockSystem = async (enabled: boolean) => {
    const success = await updatePreference(enabled);
    if (success) {
      toast({
        title: "Success",
        description: `Block system ${enabled ? 'enabled' : 'disabled'}`,
      });
    } else {
      toast({
        title: "Error",
        description: "Failed to update block system setting",
        variant: "destructive",
      });
    }
  };

  return (
    <AdminLayout title="Page Builder">
      <div className="space-y-4 md:space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground">Page Builder</h1>
            <p className="text-sm md:text-base text-muted-foreground mt-1">
              Create and manage dynamic content blocks
            </p>
          </div>
          <Button onClick={handleAddBlock} size="lg" className="w-full sm:w-auto">
            <Plus className="w-4 h-4 mr-2" />
            Add Block
          </Button>
        </div>

        {/* Block System Toggle */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-muted/50 p-3 md:p-4 rounded-lg border">
          <div className="space-y-1">
            <Label htmlFor="block-system-toggle" className="text-sm md:text-base font-semibold">
              Enable Block System
            </Label>
            <p className="text-xs md:text-sm text-muted-foreground">
              {preferences?.enable_block_system 
                ? 'Dynamic blocks are displayed on the public page'
                : 'Static content is displayed on the public page'}
            </p>
          </div>
          <Switch
            id="block-system-toggle"
            checked={preferences?.enable_block_system ?? false}
            onCheckedChange={handleToggleBlockSystem}
            disabled={preferencesLoading}
            className="shrink-0"
          />
        </div>

        <Tabs defaultValue="edit" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="edit" onClick={() => setPreviewMode(false)} className="text-xs sm:text-sm">
              <Eye className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
              <span className="hidden sm:inline">Edit Mode</span>
              <span className="sm:hidden">Edit</span>
            </TabsTrigger>
            <TabsTrigger value="preview" onClick={() => setPreviewMode(true)} className="text-xs sm:text-sm">
              <EyeOff className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
              Preview
            </TabsTrigger>
          </TabsList>

          <TabsContent value="edit" className="mt-6">
            <div className="w-full max-w-full overflow-x-hidden">
              {loading ? (
                <div className="space-y-4">
                  <Skeleton className="h-32 w-full" />
                  <Skeleton className="h-32 w-full" />
                  <Skeleton className="h-32 w-full" />
                </div>
              ) : blocks.length === 0 ? (
                <div className="text-center py-8 md:py-12 border-2 border-dashed rounded-lg px-4">
                  <p className="text-sm md:text-base text-muted-foreground mb-4">No blocks yet. Create your first block!</p>
                  <Button onClick={handleAddBlock} className="w-full sm:w-auto">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Block
                  </Button>
                </div>
              ) : (
                <div className="border-2 border-dashed rounded-lg p-2 md:p-4 min-w-0 w-full">
                  <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                    <SortableContext items={blocks.map((b) => b.id)} strategy={verticalListSortingStrategy}>
                      <div className="space-y-6">
                        {blocks.map((block) => (
                          <BlockWrapper
                            key={block.id}
                            block={block}
                            editMode={true}
                            onUpdate={fetchBlocks}
                            onEdit={handleEditBlock}
                            onDelete={handleDeleteBlock}
                            onToggleActive={handleToggleActive}
                          />
                        ))}
                      </div>
                    </SortableContext>
                  </DndContext>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="preview" className="mt-6">
            <div className="w-full max-w-full overflow-x-hidden bg-muted/30 rounded-lg p-3 md:p-6">
              <div className="max-w-md md:max-w-lg mx-auto w-full">
                <BlockRenderer editMode={false} />
              </div>
            </div>
          </TabsContent>
        </Tabs>

        <BlockFormDialog
          open={isFormOpen}
          onClose={handleFormClose}
          block={editingBlock}
        />
      </div>
    </AdminLayout>
  );
}
