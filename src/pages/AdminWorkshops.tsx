import { useState } from 'react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { useWorkshopItems } from '@/hooks/useWorkshopItems';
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

const workshopSchema = z.object({
  title: z.string().trim().min(1, 'Title wajib diisi').max(200, 'Title maksimal 200 karakter'),
  description: z.string().trim().optional(),
  type: z.enum(['training', 'gallery'], { required_error: 'Type wajib dipilih' }),
  url: z.string().trim().url('URL harus valid').max(500, 'URL maksimal 500 karakter').optional().or(z.literal('')),
  image_url: z.string().trim().url('Image URL harus valid').max(500, 'Image URL maksimal 500 karakter').optional().or(z.literal('')),
  password: z.string().trim().max(100, 'Password maksimal 100 karakter').optional().or(z.literal('')),
  is_locked: z.boolean().default(false),
  order_index: z.coerce.number().int().min(0, 'Order harus bilangan positif').default(0),
});

type WorkshopFormData = z.infer<typeof workshopSchema>;

interface WorkshopItem {
  id: string;
  title: string;
  description?: string;
  type: string;
  url?: string;
  image_url?: string;
  password?: string;
  is_locked: boolean;
  order_index: number;
}

const AdminWorkshops = () => {
  const { data: trainings } = useWorkshopItems('training');
  const { data: gallery } = useWorkshopItems('gallery');
  const queryClient = useQueryClient();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<WorkshopItem | null>(null);
  const [deleteItem, setDeleteItem] = useState<WorkshopItem | null>(null);
  const [selectedType, setSelectedType] = useState<'training' | 'gallery'>('training');

  // Workshop header state
  const [headerTitle, setHeaderTitle] = useState('Workshop Offline Optimalisasi AI untuk Pembelajaran');
  const [headerDesc, setHeaderDesc] = useState('Pelatihan hands-on bagi guru untuk mengintegrasikan AI ke dalam aktivitas belajar-mengajar sehari-hari.');
  const [headerLink, setHeaderLink] = useState('');
  const [headerButtonText, setHeaderButtonText] = useState('');
  const [headerSaving, setHeaderSaving] = useState(false);

  // Load workshop header from layout_preferences
  useState(() => {
    supabase
      .from('layout_preferences')
      .select('preference_value')
      .eq('preference_key', 'workshop_header')
      .single()
      .then(({ data }) => {
        if (data?.preference_value && typeof data.preference_value === 'object') {
          const val = data.preference_value as Record<string, string>;
          if (val.title) setHeaderTitle(val.title);
          if (val.description) setHeaderDesc(val.description);
          if (val.link) setHeaderLink(val.link);
          if (val.buttonText) setHeaderButtonText(val.buttonText);
        }
      });
  });

  const saveWorkshopHeader = async () => {
    setHeaderSaving(true);
    try {
      const { error } = await supabase
        .from('layout_preferences')
        .upsert({
          preference_key: 'workshop_header',
          preference_value: { title: headerTitle, description: headerDesc, link: headerLink, buttonText: headerButtonText },
        }, { onConflict: 'preference_key' });
      if (error) throw error;
      toast.success('Header workshop berhasil disimpan!');
    } catch (err: any) {
      toast.error(`Gagal menyimpan: ${err.message}`);
    } finally {
      setHeaderSaving(false);
    }
  };

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm<WorkshopFormData>({
    resolver: zodResolver(workshopSchema),
    defaultValues: {
      title: '',
      description: '',
      type: 'training',
      url: '',
      image_url: '',
      password: '',
      is_locked: false,
      order_index: 0,
    },
  });

  // Create mutation
  const createMutation = useMutation({
    mutationFn: async (formData: WorkshopFormData) => {
      const { error } = await supabase.from('workshop_items').insert([{
        title: formData.title,
        description: formData.description || null,
        type: formData.type,
        url: formData.url || null,
        image_url: formData.image_url || null,
        password: formData.password || null,
        is_locked: formData.is_locked,
        order_index: formData.order_index,
        is_active: true,
      }]);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workshop-items'] });
      toast.success('Item berhasil ditambahkan!');
      setIsDialogOpen(false);
      reset();
    },
    onError: (error: any) => {
      toast.error(`Gagal menambahkan: ${error.message}`);
    },
  });

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: async ({ id, formData }: { id: string; formData: WorkshopFormData }) => {
      const { error } = await supabase
        .from('workshop_items')
        .update({
          title: formData.title,
          description: formData.description || null,
          type: formData.type,
          url: formData.url || null,
          image_url: formData.image_url || null,
          password: formData.password || null,
          is_locked: formData.is_locked,
          order_index: formData.order_index,
        })
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workshop-items'] });
      toast.success('Item berhasil diupdate!');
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
      const { error } = await supabase.from('workshop_items').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workshop-items'] });
      toast.success('Item berhasil dihapus!');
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

  const handleAdd = () => {
    setEditingItem(null);
    reset({
      title: '',
      description: '',
      type: selectedType,
      url: '',
      image_url: '',
      password: '',
      is_locked: false,
      order_index: 0,
    });
    setIsDialogOpen(true);
  };

  const handleEdit = (item: WorkshopItem) => {
    setEditingItem(item);
    reset({
      title: item.title,
      description: item.description || '',
      type: item.type as 'training' | 'gallery',
      url: item.url || '',
      image_url: item.image_url || '',
      password: item.password || '',
      is_locked: item.is_locked,
      order_index: item.order_index,
    });
    setValue('type', item.type as 'training' | 'gallery');
    setIsDialogOpen(true);
  };

  const handleDelete = () => {
    if (deleteItem) {
      deleteMutation.mutate(deleteItem.id);
    }
  };

  const onSubmit = (data: WorkshopFormData) => {
    if (editingItem) {
      updateMutation.mutate({ id: editingItem.id, formData: data });
    } else {
      createMutation.mutate(data);
    }
  };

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
    <AdminLayout title="Workshop & Kelas">
      <div className="space-y-6">
        {/* Workshop Header Settings */}
        <div className="border rounded-lg p-4 bg-card">
          <h2 className="text-lg font-semibold mb-3">Info Utama Workshop</h2>
          <p className="text-sm text-muted-foreground mb-4">Judul dan deskripsi yang tampil di halaman utama.</p>
          <div className="space-y-3">
            <div>
              <Label htmlFor="header-title">Judul Workshop</Label>
              <Input id="header-title" value={headerTitle} onChange={(e) => setHeaderTitle(e.target.value)} />
            </div>
            <div>
              <Label htmlFor="header-desc">Deskripsi Workshop</Label>
              <Textarea id="header-desc" value={headerDesc} onChange={(e) => setHeaderDesc(e.target.value)} rows={3} />
            </div>
            <div>
              <Label htmlFor="header-link">Link URL (opsional)</Label>
              <Input id="header-link" value={headerLink} onChange={(e) => setHeaderLink(e.target.value)} placeholder="https://example.com/daftar" />
            </div>
            <div>
              <Label htmlFor="header-button-text">Teks Tombol (opsional)</Label>
              <Input id="header-button-text" value={headerButtonText} onChange={(e) => setHeaderButtonText(e.target.value)} placeholder="Daftar Sekarang" />
              <p className="text-xs text-muted-foreground mt-1">Default: "Selengkapnya" jika dikosongkan</p>
            </div>
            <Button onClick={saveWorkshopHeader} disabled={headerSaving} size="sm">
              {headerSaving ? 'Menyimpan...' : 'Simpan Header'}
            </Button>
          </div>
        </div>
        {/* Training Items */}
        <div>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold">Training Items</h2>
            <Button onClick={() => { setSelectedType('training'); handleAdd(); }}>
              <Plus className="w-4 h-4 mr-2" />
              Tambah Training
            </Button>
          </div>
          <ul className="space-y-3">
            {trainings?.map((item, index) => (
              <li key={item.id} className="border rounded-lg p-3 md:p-4 flex flex-col md:flex-row md:justify-between md:items-start gap-3">
                <div className="w-full md:flex-1">
                  <p className="font-semibold text-sm md:text-base break-words">{item.title}</p>
                  {item.description && <p className="text-sm text-muted-foreground mt-1 break-words">{item.description}</p>}
                  <p className="text-xs text-muted-foreground mt-1">
                    Order: {item.order_index} {item.is_locked && '• 🔒 Locked'}
                  </p>
                </div>
                <div className="w-full md:w-auto flex justify-end gap-2 flex-wrap">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleMoveUp(trainings as WorkshopItem[], item as WorkshopItem, index)}
                    disabled={index === 0 || reorderMutation.isPending}
                    className="h-8 px-2 md:px-3"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleMoveDown(trainings as WorkshopItem[], item as WorkshopItem, index)}
                    disabled={!trainings || index === trainings.length - 1 || reorderMutation.isPending}
                    className="h-8 px-2 md:px-3"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleEdit(item as WorkshopItem)}
                    className="h-8 px-2 md:px-3"
                  >
                    <Pencil className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => setDeleteItem(item as WorkshopItem)}
                    className="h-8 px-2 md:px-3"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Gallery Items */}
        <div>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold">Gallery Items</h2>
            <Button onClick={() => { setSelectedType('gallery'); handleAdd(); }}>
              <Plus className="w-4 h-4 mr-2" />
              Tambah Gallery
            </Button>
          </div>
          <ul className="space-y-3">
            {gallery?.map((item, index) => (
              <li key={item.id} className="border rounded-lg p-3 md:p-4 flex flex-col md:flex-row md:justify-between md:items-start gap-3">
                <div className="w-full md:flex-1">
                  <p className="font-semibold text-sm md:text-base break-words">{item.title}</p>
                  {item.url && <p className="text-xs text-muted-foreground break-all mt-1">{item.url}</p>}
                  <p className="text-xs text-muted-foreground mt-1">Order: {item.order_index}</p>
                </div>
                <div className="w-full md:w-auto flex justify-end gap-2 flex-wrap">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleMoveUp(gallery as WorkshopItem[], item as WorkshopItem, index)}
                    disabled={index === 0 || reorderMutation.isPending}
                    className="h-8 px-2 md:px-3"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleMoveDown(gallery as WorkshopItem[], item as WorkshopItem, index)}
                    disabled={!gallery || index === gallery.length - 1 || reorderMutation.isPending}
                    className="h-8 px-2 md:px-3"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleEdit(item as WorkshopItem)}
                    className="h-8 px-2 md:px-3"
                  >
                    <Pencil className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => setDeleteItem(item as WorkshopItem)}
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
            <DialogTitle>{editingItem ? 'Edit Item' : 'Tambah Item'}</DialogTitle>
            <DialogDescription>
              {editingItem ? 'Update informasi item.' : 'Tambahkan item baru.'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <Label htmlFor="title">Title *</Label>
              <Input id="title" {...register('title')} />
              {errors.title && <p className="text-sm text-destructive mt-1">{errors.title.message}</p>}
            </div>
            
            <div>
              <Label htmlFor="type">Type *</Label>
              <Select
                value={selectedType}
                onValueChange={(value) => {
                  setSelectedType(value as 'training' | 'gallery');
                  setValue('type', value as 'training' | 'gallery');
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Pilih type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="training">Training</SelectItem>
                  <SelectItem value="gallery">Gallery</SelectItem>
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
              <Label htmlFor="url">URL</Label>
              <Input id="url" {...register('url')} placeholder="https://example.com" />
              {errors.url && <p className="text-sm text-destructive mt-1">{errors.url.message}</p>}
            </div>

            <div>
              <Label htmlFor="image_url">Image URL</Label>
              <Input id="image_url" {...register('image_url')} placeholder="https://example.com/image.jpg" />
              {errors.image_url && <p className="text-sm text-destructive mt-1">{errors.image_url.message}</p>}
            </div>

            <div>
              <Label htmlFor="password">Password (opsional)</Label>
              <Input id="password" type="password" {...register('password')} />
              {errors.password && <p className="text-sm text-destructive mt-1">{errors.password.message}</p>}
            </div>

            <div className="flex items-center gap-2">
              <input type="checkbox" id="is_locked" {...register('is_locked')} className="rounded" />
              <Label htmlFor="is_locked" className="cursor-pointer">Locked (memerlukan password)</Label>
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
            <AlertDialogTitle>Hapus Item?</AlertDialogTitle>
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

export default AdminWorkshops;
