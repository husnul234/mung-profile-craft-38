import { AdminLayout } from '@/components/admin/AdminLayout';
import { useTools } from '@/hooks/useTools';
import { Button } from '@/components/ui/button';
import { ArrowUp, ArrowDown } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface Tool {
  id: string;
  title: string;
  category: string;
  type: string;
  order_index: number;
}

const AdminTools = () => {
  const { data: pmTools, isLoading: loadingPm, error: errorPm } = useTools('pm');
  const { data: kbcTools, isLoading: loadingKbc, error: errorKbc } = useTools('kbc');
  const queryClient = useQueryClient();

  const isLoading = loadingPm || loadingKbc;
  const hasError = errorPm || errorKbc;

  // Reorder mutation
  const reorderMutation = useMutation({
    mutationFn: async ({ id, newOrder }: { id: string; newOrder: number }) => {
      const { error } = await supabase
        .from('tools')
        .update({ order_index: newOrder })
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tools'] });
      toast.success('Urutan berhasil diubah!');
    },
    onError: (error: any) => {
      toast.error(`Gagal mengubah urutan: ${error.message}`);
    },
  });

  const handleMoveUp = (tools: Tool[] | undefined, item: Tool, index: number) => {
    if (index === 0 || !tools) return;
    const prevItem = tools[index - 1];
    reorderMutation.mutate({ id: item.id, newOrder: prevItem.order_index });
    reorderMutation.mutate({ id: prevItem.id, newOrder: item.order_index });
  };

  const handleMoveDown = (tools: Tool[] | undefined, item: Tool, index: number) => {
    if (!tools || index === tools.length - 1) return;
    const nextItem = tools[index + 1];
    reorderMutation.mutate({ id: item.id, newOrder: nextItem.order_index });
    reorderMutation.mutate({ id: nextItem.id, newOrder: item.order_index });
  };

  return (
    <AdminLayout title="Tools">
      {isLoading && <p>Loading...</p>}
      {hasError && <p className="text-destructive">Gagal memuat tools.</p>}

      <h2 className="text-lg font-semibold mb-2">PM Tools</h2>
      <ul className="space-y-2 mb-6">
        {pmTools?.map((item, index) => (
          <li key={item.id} className="border rounded-md px-3 py-2 flex justify-between items-center">
            <div className="flex-1">
              <p className="font-semibold">{item.title}</p>
              <p className="text-xs text-muted-foreground">{item.category} • {item.type} • Order: {item.order_index}</p>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleMoveUp(pmTools as Tool[], item as Tool, index)}
                disabled={index === 0 || reorderMutation.isPending}
              >
                <ArrowUp className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleMoveDown(pmTools as Tool[], item as Tool, index)}
                disabled={!pmTools || index === pmTools.length - 1 || reorderMutation.isPending}
              >
                <ArrowDown className="w-4 h-4" />
              </Button>
            </div>
          </li>
        ))}
      </ul>

      <h2 className="text-lg font-semibold mb-2">KBC Tools</h2>
      <ul className="space-y-2">
        {kbcTools?.map((item, index) => (
          <li key={item.id} className="border rounded-md px-3 py-2 flex justify-between items-center">
            <div className="flex-1">
              <p className="font-semibold">{item.title}</p>
              <p className="text-xs text-muted-foreground">{item.category} • {item.type} • Order: {item.order_index}</p>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleMoveUp(kbcTools as Tool[], item as Tool, index)}
                disabled={index === 0 || reorderMutation.isPending}
              >
                <ArrowUp className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleMoveDown(kbcTools as Tool[], item as Tool, index)}
                disabled={!kbcTools || index === kbcTools.length - 1 || reorderMutation.isPending}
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

export default AdminTools;
