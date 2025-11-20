import { AdminLayout } from '@/components/admin/AdminLayout';
import { useWorkshopItems } from '@/hooks/useWorkshopItems';
import { Button } from '@/components/ui/button';
import { ArrowUp, ArrowDown } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface WorkshopItem {
  id: string;
  title: string;
  type: string;
  order_index: number;
  url?: string;
}

const AdminWorkshops = () => {
  const { data: trainings } = useWorkshopItems('training');
  const { data: gallery } = useWorkshopItems('gallery');
  const queryClient = useQueryClient();

  // Reorder mutation
  const reorderMutation = useMutation({
    mutationFn: async ({ id, newOrder }: { id: string; newOrder: number }) => {
      const { error } = await supabase
        .from('workshop_items')
        .update({ order_index: newOrder })
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workshop-items'] });
      toast.success('Urutan berhasil diubah!');
    },
    onError: (error: any) => {
      toast.error(`Gagal mengubah urutan: ${error.message}`);
    },
  });

  const handleMoveUp = (items: WorkshopItem[] | undefined, item: WorkshopItem, index: number) => {
    if (index === 0 || !items) return;
    const prevItem = items[index - 1];
    reorderMutation.mutate({ id: item.id, newOrder: prevItem.order_index });
    reorderMutation.mutate({ id: prevItem.id, newOrder: item.order_index });
  };

  const handleMoveDown = (items: WorkshopItem[] | undefined, item: WorkshopItem, index: number) => {
    if (!items || index === items.length - 1) return;
    const nextItem = items[index + 1];
    reorderMutation.mutate({ id: item.id, newOrder: nextItem.order_index });
    reorderMutation.mutate({ id: nextItem.id, newOrder: item.order_index });
  };

  return (
    <AdminLayout title="Workshop & Training">
      <h2 className="text-lg font-semibold mb-3">Training Items</h2>
      <ul className="space-y-2 mb-6">
        {trainings?.map((item, index) => (
          <li key={item.id} className="border rounded-md px-3 py-2 flex justify-between items-center">
            <div className="flex-1">
              <p className="font-semibold">{item.title}</p>
              <p className="text-xs text-muted-foreground">{item.type} • Order: {item.order_index}</p>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleMoveUp(trainings as WorkshopItem[], item as WorkshopItem, index)}
                disabled={index === 0 || reorderMutation.isPending}
              >
                <ArrowUp className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleMoveDown(trainings as WorkshopItem[], item as WorkshopItem, index)}
                disabled={!trainings || index === trainings.length - 1 || reorderMutation.isPending}
              >
                <ArrowDown className="w-4 h-4" />
              </Button>
            </div>
          </li>
        ))}
      </ul>

      <h2 className="text-lg font-semibold mb-3">Gallery Items</h2>
      <ul className="space-y-2">
        {gallery?.map((item, index) => (
          <li key={item.id} className="border rounded-md px-3 py-2 flex justify-between items-center">
            <div className="flex-1">
              <p className="font-semibold">{item.title}</p>
              <p className="text-xs text-muted-foreground truncate">{item.url} • Order: {item.order_index}</p>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleMoveUp(gallery as WorkshopItem[], item as WorkshopItem, index)}
                disabled={index === 0 || reorderMutation.isPending}
              >
                <ArrowUp className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleMoveDown(gallery as WorkshopItem[], item as WorkshopItem, index)}
                disabled={!gallery || index === gallery.length - 1 || reorderMutation.isPending}
              >
                <ArrowDown className="w-4 h-4" />
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </AdminLayout>
  );
};

export default AdminWorkshops;
