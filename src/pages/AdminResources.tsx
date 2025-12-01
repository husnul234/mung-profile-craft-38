import { useState } from 'react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { useFreeResources } from '@/hooks/useFreeResources';
import { supabase } from '@/integrations/supabase/client';
import { useQueryClient, useMutation } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { toast } from 'sonner';
import { Plus, Pencil, Trash2, ArrowUp, ArrowDown } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const resourceSchema = z.object({
  title: z.string().trim().min(1, 'Title wajib diisi').max(200, 'Title maksimal 200 karakter'),
  link: z.string().trim().url('Link harus berupa URL yang valid').max(500, 'Link maksimal 500 karakter'),
  image_url: z.string().trim().url('Image URL harus berupa URL yang valid').max(500, 'Image URL maksimal 500 karakter'),
  order_index: z.coerce.number().int().min(0, 'Order harus bilangan positif').default(0),
});

type ResourceFormData = z.infer<typeof resourceSchema>;

interface ResourceItem {
  id: string;
  title: string;
  link: string;
  image_url: string;
  order_index: number;
  is_active: boolean;
}

const AdminResources = () => {
  const { data, isLoading, error } = useFreeResources();
  const queryClient = useQueryClient();
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ResourceItem | null>(null);
  const [deleteItem, setDeleteItem] = useState<ResourceItem | null>(null);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<ResourceFormData>({
    resolver: zodResolver(resourceSchema),
    defaultValues: {
      title: '',
      link: '',
      image_url: '',
      order_index: 0,
    },
  });

  // Create mutation
  const createMutation = useMutation({
    mutationFn: async (formData: ResourceFormData) => {
      const { error } = await supabase.from('free_resources').insert([{
        title: formData.title,
        link: formData.link,
        image_url: formData.image_url,
        order_index: formData.order_index,
        is_active: true,
      }]);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['free-resources'] });
      toast.success('Resource berhasil ditambahkan!');
      setIsDialogOpen(false);
      reset();
    },
    onError: (error: any) => {
      toast.error(`Gagal menambahkan: ${error.message}`);
    },
  });

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: async ({ id, formData }: { id: string; formData: ResourceFormData }) => {
      const { error } = await supabase
        .from('free_resources')
        .update({
          title: formData.title,
          link: formData.link,
          image_url: formData.image_url,
          order_index: formData.order_index,
        })
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['free-resources'] });
      toast.success('Resource berhasil diupdate!');
      setIsDialogOpen(false);
      setEditingItem(null);
      reset();
    },
    onError: (error: any) => {
      toast.error(`Gagal mengupdate: ${error.message}`);
    },
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('free_resources').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['free-resources'] });
      toast.success('Resource berhasil dihapus!');
      setDeleteItem(null);
    },
    onError: (error: any) => {
      toast.error(`Gagal menghapus: ${error.message}`);
    },
  });

  // Reorder mutation
  const reorderMutation = useMutation({
    mutationFn: async ({ id, newOrder }: { id: string; newOrder: number }) => {
      const { error } = await supabase
        .from('free_resources')
        .update({ order_index: newOrder })
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['free-resources'] });
      toast.success('Urutan berhasil diubah!');
    },
    onError: (error: any) => {
      toast.error(`Gagal mengubah urutan: ${error.message}`);
    },
  });

  const handleMoveUp = (item: ResourceItem, index: number) => {
    if (index === 0 || !data) return;
    const prevItem = data[index - 1];
    reorderMutation.mutate({ id: item.id, newOrder: prevItem.order_index });
    reorderMutation.mutate({ id: prevItem.id, newOrder: item.order_index });
  };

  const handleMoveDown = (item: ResourceItem, index: number) => {
    if (!data || index === data.length - 1) return;
    const nextItem = data[index + 1];
    reorderMutation.mutate({ id: item.id, newOrder: nextItem.order_index });
    reorderMutation.mutate({ id: nextItem.id, newOrder: item.order_index });
  };

  const onSubmit = (formData: ResourceFormData) => {
    if (editingItem) {
      updateMutation.mutate({ id: editingItem.id, formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleEdit = (item: ResourceItem) => {
    setEditingItem(item);
    reset({
      title: item.title,
      link: item.link,
      image_url: item.image_url,
      order_index: item.order_index,
    });
    setIsDialogOpen(true);
  };

  const handleAdd = () => {
    setEditingItem(null);
    reset({
      title: '',
      link: '',
      image_url: '',
      order_index: data ? data.length : 0,
    });
    setIsDialogOpen(true);
  };

  const handleDelete = () => {
    if (deleteItem) {
      deleteMutation.mutate(deleteItem.id);
    }
  };

  return (
    <AdminLayout title="Free Resources">
      <div className="mb-4">
        <Button onClick={handleAdd}>
          <Plus className="w-4 h-4 mr-2" />
          Tambah Resource
        </Button>
      </div>

      {isLoading && <p>Loading...</p>}
      {error && <p className="text-destructive">Gagal memuat resources.</p>}
      
      <ul className="space-y-3">
        {data?.map((item, index) => (
          <li key={item.id} className="border rounded-lg p-3 md:p-4 flex flex-col md:flex-row md:justify-between md:items-start gap-3">
            <div className="w-full md:flex-1">
              <p className="font-semibold text-sm md:text-base break-words">{item.title}</p>
              <p className="text-xs text-muted-foreground break-all mt-1">{item.link}</p>
              <p className="text-xs text-muted-foreground mt-1">Order: {item.order_index}</p>
            </div>
            <div className="w-full md:w-auto flex justify-end gap-2 flex-wrap">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleMoveUp(item as ResourceItem, index)}
                disabled={index === 0 || reorderMutation.isPending}
                className="h-8 px-2 md:px-3"
              >
                <ArrowUp className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleMoveDown(item as ResourceItem, index)}
                disabled={!data || index === data.length - 1 || reorderMutation.isPending}
                className="h-8 px-2 md:px-3"
              >
                <ArrowDown className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleEdit(item as ResourceItem)}
                className="h-8 px-2 md:px-3"
              >
                <Pencil className="w-4 h-4" />
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => setDeleteItem(item as ResourceItem)}
                className="h-8 px-2 md:px-3"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </li>
        ))}
      </ul>

      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editingItem ? 'Edit Resource' : 'Tambah Resource'}</DialogTitle>
            <DialogDescription>
              {editingItem ? 'Update informasi resource.' : 'Tambahkan resource baru ke carousel.'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <Label htmlFor="title">Title</Label>
              <Input id="title" {...register('title')} />
              {errors.title && <p className="text-sm text-destructive mt-1">{errors.title.message}</p>}
            </div>
            <div>
              <Label htmlFor="link">Link URL</Label>
              <Input id="link" {...register('link')} placeholder="https://example.com" />
              {errors.link && <p className="text-sm text-destructive mt-1">{errors.link.message}</p>}
            </div>
            <div>
              <Label htmlFor="image_url">Image URL</Label>
              <Input id="image_url" {...register('image_url')} placeholder="https://example.com/image.jpg" />
              {errors.image_url && <p className="text-sm text-destructive mt-1">{errors.image_url.message}</p>}
            </div>
            <div>
              <Label htmlFor="order_index">Order Index</Label>
              <Input id="order_index" type="number" {...register('order_index')} />
              {errors.order_index && <p className="text-sm text-destructive mt-1">{errors.order_index.message}</p>}
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                Batal
              </Button>
              <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
                {(createMutation.isPending || updateMutation.isPending) ? 'Menyimpan...' : 'Simpan'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteItem} onOpenChange={() => setDeleteItem(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Resource?</AlertDialogTitle>
            <AlertDialogDescription>
              Apakah Anda yakin ingin menghapus "{deleteItem?.title}"? Tindakan ini tidak dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? 'Menghapus...' : 'Hapus'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AdminLayout>
  );
};

export default AdminResources;
