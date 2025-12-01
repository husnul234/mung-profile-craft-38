import { useState } from 'react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { useTools } from '@/hooks/useTools';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { ArrowUp, ArrowDown, Plus, Pencil, Trash2 } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const toolSchema = z.object({
  title: z.string().trim().min(1, 'Title wajib diisi').max(200, 'Title maksimal 200 karakter'),
  description: z.string().trim().optional(),
  category: z.enum(['pm', 'kbc'], { required_error: 'Category wajib dipilih' }),
  type: z.enum(['gpt', 'copy'], { required_error: 'Type wajib dipilih' }),
  content: z.string().trim().optional(),
  link: z.string().trim().url('Link harus valid').max(500, 'Link maksimal 500 karakter').optional().or(z.literal('')),
  icon: z.string().trim().max(100, 'Icon maksimal 100 karakter').optional().or(z.literal('')),
  order_index: z.coerce.number().int().min(0, 'Order harus bilangan positif').default(0),
});

type ToolFormData = z.infer<typeof toolSchema>;

interface Tool {
  id: string;
  title: string;
  description?: string;
  category: string;
  type: string;
  content?: string;
  link?: string;
  icon?: string;
  order_index: number;
}

const AdminTools = () => {
  const { data: pmTools, isLoading: loadingPm, error: errorPm } = useTools('pm');
  const { data: kbcTools, isLoading: loadingKbc, error: errorKbc } = useTools('kbc');
  const queryClient = useQueryClient();

  const isLoading = loadingPm || loadingKbc;
  const hasError = errorPm || errorKbc;

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Tool | null>(null);
  const [deleteItem, setDeleteItem] = useState<Tool | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<'pm' | 'kbc'>('pm');

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm<ToolFormData>({
    resolver: zodResolver(toolSchema),
    defaultValues: {
      title: '',
      description: '',
      category: 'pm',
      type: 'gpt',
      content: '',
      link: '',
      icon: '',
      order_index: 0,
    },
  });

  // Create mutation
  const createMutation = useMutation({
    mutationFn: async (formData: ToolFormData) => {
      const { error } = await supabase.from('tools').insert([{
        title: formData.title,
        description: formData.description || null,
        category: formData.category,
        type: formData.type,
        content: formData.content || null,
        link: formData.link || null,
        icon: formData.icon || null,
        order_index: formData.order_index,
        is_active: true,
      }]);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tools'] });
      toast.success('Tool berhasil ditambahkan!');
      setIsDialogOpen(false);
      reset();
    },
    onError: (error: any) => {
      toast.error(`Gagal menambahkan: ${error.message}`);
    },
  });

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: async ({ id, formData }: { id: string; formData: ToolFormData }) => {
      const { error } = await supabase
        .from('tools')
        .update({
          title: formData.title,
          description: formData.description || null,
          category: formData.category,
          type: formData.type,
          content: formData.content || null,
          link: formData.link || null,
          icon: formData.icon || null,
          order_index: formData.order_index,
        })
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tools'] });
      toast.success('Tool berhasil diupdate!');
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
      const { error } = await supabase.from('tools').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tools'] });
      toast.success('Tool berhasil dihapus!');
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

  const handleAdd = () => {
    setEditingItem(null);
    reset({
      title: '',
      description: '',
      category: selectedCategory,
      type: 'gpt',
      content: '',
      link: '',
      icon: '',
      order_index: 0,
    });
    setIsDialogOpen(true);
  };

  const handleEdit = (item: Tool) => {
    setEditingItem(item);
    reset({
      title: item.title,
      description: item.description || '',
      category: item.category as 'pm' | 'kbc',
      type: item.type as 'gpt' | 'copy',
      content: item.content || '',
      link: item.link || '',
      icon: item.icon || '',
      order_index: item.order_index,
    });
    setValue('category', item.category as 'pm' | 'kbc');
    setValue('type', item.type as 'gpt' | 'copy');
    setIsDialogOpen(true);
  };

  const handleDelete = () => {
    if (deleteItem) {
      deleteMutation.mutate(deleteItem.id);
    }
  };

  const onSubmit = (data: ToolFormData) => {
    if (editingItem) {
      updateMutation.mutate({ id: editingItem.id, formData: data });
    } else {
      createMutation.mutate(data);
    }
  };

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

      <div className="space-y-6">
        {/* PM Tools */}
        <div>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold">PM Tools</h2>
            <Button onClick={() => { setSelectedCategory('pm'); handleAdd(); }}>
              <Plus className="w-4 h-4 mr-2" />
              Tambah PM Tool
            </Button>
          </div>
          <ul className="space-y-3">
            {pmTools?.map((item, index) => (
              <li key={item.id} className="border rounded-lg p-3 md:p-4 flex flex-col md:flex-row md:justify-between md:items-start gap-3">
                <div className="w-full md:flex-1">
                  <p className="font-semibold text-sm md:text-base break-words">{item.title}</p>
                  {item.description && <p className="text-sm text-muted-foreground mt-1 break-words">{item.description}</p>}
                  <p className="text-xs text-muted-foreground mt-1">
                    Type: {item.type} • Order: {item.order_index}
                  </p>
                </div>
                <div className="w-full md:w-auto flex justify-end gap-2 flex-wrap">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleMoveUp(pmTools as Tool[], item as Tool, index)}
                    disabled={index === 0 || reorderMutation.isPending}
                    className="h-8 px-2 md:px-3"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleMoveDown(pmTools as Tool[], item as Tool, index)}
                    disabled={!pmTools || index === pmTools.length - 1 || reorderMutation.isPending}
                    className="h-8 px-2 md:px-3"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleEdit(item as Tool)}
                    className="h-8 px-2 md:px-3"
                  >
                    <Pencil className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => setDeleteItem(item as Tool)}
                    className="h-8 px-2 md:px-3"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* KBC Tools */}
        <div>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold">KBC Tools</h2>
            <Button onClick={() => { setSelectedCategory('kbc'); handleAdd(); }}>
              <Plus className="w-4 h-4 mr-2" />
              Tambah KBC Tool
            </Button>
          </div>
          <ul className="space-y-3">
            {kbcTools?.map((item, index) => (
              <li key={item.id} className="border rounded-lg p-3 md:p-4 flex flex-col md:flex-row md:justify-between md:items-start gap-3">
                <div className="w-full md:flex-1">
                  <p className="font-semibold text-sm md:text-base break-words">{item.title}</p>
                  {item.description && <p className="text-sm text-muted-foreground mt-1 break-words">{item.description}</p>}
                  <p className="text-xs text-muted-foreground mt-1">
                    Type: {item.type} • Order: {item.order_index}
                  </p>
                </div>
                <div className="w-full md:w-auto flex justify-end gap-2 flex-wrap">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleMoveUp(kbcTools as Tool[], item as Tool, index)}
                    disabled={index === 0 || reorderMutation.isPending}
                    className="h-8 px-2 md:px-3"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleMoveDown(kbcTools as Tool[], item as Tool, index)}
                    disabled={!kbcTools || index === kbcTools.length - 1 || reorderMutation.isPending}
                    className="h-8 px-2 md:px-3"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleEdit(item as Tool)}
                    className="h-8 px-2 md:px-3"
                  >
                    <Pencil className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => setDeleteItem(item as Tool)}
                    className="h-8 px-2 md:px-3"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingItem ? 'Edit Tool' : 'Tambah Tool'}</DialogTitle>
            <DialogDescription>
              {editingItem ? 'Update informasi tool.' : 'Tambahkan tool baru.'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <Label htmlFor="title">Title *</Label>
              <Input id="title" {...register('title')} />
              {errors.title && <p className="text-sm text-destructive mt-1">{errors.title.message}</p>}
            </div>

            <div>
              <Label htmlFor="category">Category *</Label>
              <Select
                value={selectedCategory}
                onValueChange={(value) => {
                  setSelectedCategory(value as 'pm' | 'kbc');
                  setValue('category', value as 'pm' | 'kbc');
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Pilih category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pm">PM</SelectItem>
                  <SelectItem value="kbc">KBC</SelectItem>
                </SelectContent>
              </Select>
              {errors.category && <p className="text-sm text-destructive mt-1">{errors.category.message}</p>}
            </div>

            <div>
              <Label htmlFor="type">Type *</Label>
              <Select
                onValueChange={(value) => setValue('type', value as 'gpt' | 'copy')}
                defaultValue="gpt"
              >
                <SelectTrigger>
                  <SelectValue placeholder="Pilih type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="gpt">GPT</SelectItem>
                  <SelectItem value="copy">Copy</SelectItem>
                </SelectContent>
              </Select>
              {errors.type && <p className="text-sm text-destructive mt-1">{errors.type.message}</p>}
            </div>

            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea id="description" {...register('description')} />
              {errors.description && <p className="text-sm text-destructive mt-1">{errors.description.message}</p>}
            </div>

            <div>
              <Label htmlFor="content">Content (untuk copy type)</Label>
              <Textarea id="content" {...register('content')} rows={4} />
              {errors.content && <p className="text-sm text-destructive mt-1">{errors.content.message}</p>}
            </div>

            <div>
              <Label htmlFor="link">Link (untuk gpt type)</Label>
              <Input id="link" {...register('link')} placeholder="https://example.com" />
              {errors.link && <p className="text-sm text-destructive mt-1">{errors.link.message}</p>}
            </div>

            <div>
              <Label htmlFor="icon">Icon (path gambar)</Label>
              <Input id="icon" {...register('icon')} placeholder="/gpt-images/icon.png" />
              {errors.icon && <p className="text-sm text-destructive mt-1">{errors.icon.message}</p>}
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
            <AlertDialogTitle>Hapus Tool?</AlertDialogTitle>
            <AlertDialogDescription>
              Apakah Anda yakin ingin menghapus "{deleteItem?.title}"? Tindakan ini tidak dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteMutation.isPending ? 'Menghapus...' : 'Hapus'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AdminLayout>
  );
};

export default AdminTools;
