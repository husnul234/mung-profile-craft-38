import { useState } from 'react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Plus, Pencil, Trash2, ExternalLink, FolderPlus, GripVertical, Check, Lock } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { DndContext, closestCenter, DragEndEvent, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useFreeApps, FreeApp } from '@/hooks/useFreeApps';
import { useAddToPortfolio } from '@/hooks/useAddToPortfolio';
import { usePortfolioTitles } from '@/hooks/usePortfolioTitles';
import { ADMIN_TIER_OPTIONS, MEMBERSHIP_BADGE_CLASS, MEMBERSHIP_BADGE_LABELS } from '@/lib/resourceAccess';

const freeAppSchema = z.object({
  title: z.string().trim().min(1, 'Title wajib diisi').max(200),
  description: z.string().trim().optional().or(z.literal('')),
  url: z.string().trim().url('URL harus valid').optional().or(z.literal('')),
  access_url: z.string().trim().url('URL harus valid').optional().or(z.literal('')),
  image_url: z.string().trim().optional().or(z.literal('')),
  order_index: z.coerce.number().int().min(0).default(0),
  pricing_type: z.enum(['free', 'paid']).default('free'),
  price: z.coerce.number().min(0).optional().nullable(),
  access_tier: z.enum(['public', 'free', 'premium', 'vip']).default('public'),
});

type FreeAppFormData = z.infer<typeof freeAppSchema>;

const SortableAppItem = ({ item, onEdit, onDelete, onAddToPortfolio, isInPortfolio }: {
  item: FreeApp;
  onEdit: (item: FreeApp) => void;
  onDelete: (item: FreeApp) => void;
  onAddToPortfolio: (item: FreeApp) => void;
  isInPortfolio: boolean;
}) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: item.id });
  const style = { transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.5 : 1 };

  return (
    <li ref={setNodeRef} style={style} className="border rounded-lg p-3 flex gap-2 overflow-hidden items-start">
      <button {...attributes} {...listeners} className="mt-1 cursor-grab active:cursor-grabbing text-muted-foreground hover:text-foreground touch-none">
        <GripVertical className="w-4 h-4" />
      </button>
      <div className="flex-1 min-w-0 flex flex-col gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <p className="font-semibold text-sm break-words">{item.title}</p>
            <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${
              item.pricing_type === 'paid'
                ? 'bg-amber-500/20 text-amber-600 border border-amber-500/30'
                : 'bg-emerald-500/20 text-emerald-600 border border-emerald-500/30'
            }`}>
              {item.pricing_type === 'paid' ? 'DIJUAL TERPISAH' : 'TERMASUK BENEFIT'}
            </span>
            <Badge variant="outline" className={`gap-1 text-[10px] ${MEMBERSHIP_BADGE_CLASS[item.access_tier ?? 'public']}`}>
              {(item.access_tier ?? 'public') !== 'public' && <Lock className="w-3 h-3" />}
              {MEMBERSHIP_BADGE_LABELS[item.access_tier ?? 'public']}
            </Badge>
          </div>
          {item.description && (
            <p className="text-xs text-muted-foreground mt-1 break-words">{item.description}</p>
          )}
          {item.url ? (
            <a href={item.url} target="_blank" rel="noopener noreferrer" className="text-xs text-primary mt-1 break-all inline-flex items-center gap-1 hover:underline">
              Preview: {item.url} <ExternalLink className="w-3 h-3 shrink-0" />
            </a>
          ) : (
            <p className="text-xs text-muted-foreground mt-1">Preview: (kosong)</p>
          )}
          <p className="text-xs text-muted-foreground mt-1 break-all">Akses: {item.access_url || '(kosong)'}</p>
          <p className="text-xs text-muted-foreground mt-1">
            {item.is_active ? 'Aktif' : 'Nonaktif'}
            {item.pricing_type === 'paid' && item.price ? ` • Rp ${item.price.toLocaleString('id-ID')}` : ''}
          </p>
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="outline" size="icon" className={`h-8 w-8 shrink-0 ${isInPortfolio ? 'text-emerald-600 border-emerald-500/30' : ''}`} onClick={() => !isInPortfolio && onAddToPortfolio(item)} disabled={isInPortfolio} title={isInPortfolio ? 'Sudah di Portfolio' : 'Tambah ke Portfolio'}>
            {isInPortfolio ? <Check className="w-4 h-4" /> : <FolderPlus className="w-4 h-4" />}
          </Button>
          <Button variant="outline" size="icon" className="h-8 w-8 shrink-0" onClick={() => onEdit(item)}>
            <Pencil className="w-4 h-4" />
          </Button>
          <Button variant="destructive" size="icon" className="h-8 w-8 shrink-0" onClick={() => onDelete(item)}>
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </li>
  );
};

export default function AdminFreeApps() {
  const { data: apps, isLoading, error } = useFreeApps();
  const queryClient = useQueryClient();
  const addToPortfolio = useAddToPortfolio();
  const { data: portfolioTitles } = usePortfolioTitles();
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<FreeApp | null>(null);
  const [deleteItem, setDeleteItem] = useState<FreeApp | null>(null);

  const { register, handleSubmit, reset, watch, control, formState: { errors } } = useForm<FreeAppFormData>({
    resolver: zodResolver(freeAppSchema),
    defaultValues: { title: '', description: '', url: '', access_url: '', image_url: '', order_index: 0, pricing_type: 'free', price: null, access_tier: 'public' },
  });

  const pricingType = watch('pricing_type');

  const createMutation = useMutation({
    mutationFn: async (formData: FreeAppFormData) => {
      const { error } = await supabase.from('free_apps').insert([{
        title: formData.title,
        description: formData.description || null,
        url: formData.url || '',
        image_url: formData.image_url || null,
        access_url: formData.access_url || null,
        order_index: apps?.length || 0,
        is_active: true,
        pricing_type: formData.pricing_type,
        price: formData.pricing_type === 'paid' ? (formData.price || null) : null,
        access_tier: formData.access_tier,
      }]);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['free_apps'] });
      toast.success('App berhasil ditambahkan!');
      setIsDialogOpen(false);
      reset();
    },
    onError: (error: any) => toast.error(`Gagal: ${error.message}`),
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, formData }: { id: string; formData: FreeAppFormData }) => {
      const { error } = await supabase.from('free_apps').update({
        title: formData.title,
        description: formData.description || null,
        url: formData.url || '',
        image_url: formData.image_url || null,
        access_url: formData.access_url || null,
        pricing_type: formData.pricing_type,
        price: formData.pricing_type === 'paid' ? (formData.price || null) : null,
        access_tier: formData.access_tier,
      }).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['free_apps'] });
      toast.success('App berhasil diupdate!');
      setIsDialogOpen(false);
      setEditingItem(null);
      reset();
    },
    onError: (error: any) => toast.error(`Gagal: ${error.message}`),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('free_apps').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['free_apps'] });
      toast.success('App berhasil dihapus!');
      setDeleteItem(null);
    },
    onError: (error: any) => toast.error(`Gagal: ${error.message}`),
  });

  const reorderMutation = useMutation({
    mutationFn: async (newList: { id: string; order_index: number }[]) => {
      await Promise.all(
        newList.map(({ id, order_index }) =>
          supabase.from('free_apps').update({ order_index }).eq('id', id)
        )
      );
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['free_apps'] }),
    onError: (error: any) => toast.error(`Gagal: ${error.message}`),
  });

  const handleAdd = () => {
    setEditingItem(null);
    reset({ title: '', description: '', url: '', access_url: '', image_url: '', order_index: 0, pricing_type: 'free', price: null, access_tier: 'public' });
    setIsDialogOpen(true);
  };

  const handleEdit = (item: FreeApp) => {
    setEditingItem(item);
    reset({
      title: item.title,
      description: item.description || '',
      url: item.url,
      access_url: item.access_url || '',
      image_url: item.image_url || '',
      order_index: item.order_index,
      pricing_type: (item.pricing_type as 'free' | 'paid') || 'free',
      price: item.price,
      access_tier: item.access_tier ?? 'public',
    });
    setIsDialogOpen(true);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id || !apps) return;
    const oldIndex = apps.findIndex(a => a.id === active.id);
    const newIndex = apps.findIndex(a => a.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;
    const newList = [...apps];
    const [moved] = newList.splice(oldIndex, 1);
    newList.splice(newIndex, 0, moved);
    reorderMutation.mutate(newList.map((it, i) => ({ id: it.id, order_index: i })));
  };

  const handleAddToPortfolio = (item: FreeApp) => {
    addToPortfolio.mutate({
      title: item.title,
      description: item.description,
      url: item.url,
      image_url: item.image_url,
      category: item.pricing_type === 'paid' ? 'paid' : 'free',
      type: 'web_app',
      tags: ['app'],
    });
  };

  const onSubmit = (data: FreeAppFormData) => {
    if (editingItem) {
      updateMutation.mutate({ id: editingItem.id, formData: data });
    } else {
      createMutation.mutate(data);
    }
  };

  return (
    <AdminLayout title="Apps">
      {isLoading && <p>Loading...</p>}
      {error && <p className="text-destructive">Gagal memuat apps.</p>}

      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-lg font-semibold">Daftar Apps</h2>
          <Button onClick={handleAdd}>
            <Plus className="w-4 h-4 mr-2" />
            Tambah App
          </Button>
        </div>

        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={apps?.map(a => a.id) || []} strategy={verticalListSortingStrategy}>
            <ul className="space-y-3 overflow-hidden">
              {apps?.map((item) => (
                <SortableAppItem
                  key={item.id}
                  item={item}
                  onEdit={handleEdit}
                  onDelete={setDeleteItem}
                  onAddToPortfolio={handleAddToPortfolio}
                  isInPortfolio={portfolioTitles?.has(item.title) ?? false}
                />
              ))}
            </ul>
          </SortableContext>
        </DndContext>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingItem ? 'Edit App' : 'Tambah App'}</DialogTitle>
            <DialogDescription>{editingItem ? 'Update informasi aplikasi.' : 'Tambahkan aplikasi baru.'}</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <Label htmlFor="title">Title *</Label>
              <Input id="title" {...register('title')} />
              {errors.title && <p className="text-sm text-destructive mt-1">{errors.title.message}</p>}
            </div>
            <div>
              <Label htmlFor="description">Deskripsi</Label>
              <Textarea id="description" {...register('description')} placeholder="Deskripsi singkat aplikasi..." />
            </div>
            <div>
              <Label htmlFor="url">Link Preview / Demo Publik</Label>
              <Input id="url" {...register('url')} placeholder="https://..." />
              <p className="text-xs text-muted-foreground mt-1">Opsional. Dapat dibuka siapa pun. Isi hanya dengan demo atau halaman informasi yang memang aman untuk publik.</p>
              {errors.url && <p className="text-sm text-destructive mt-1">{errors.url.message}</p>}
            </div>
            <div>
              <Label htmlFor="access_url">Link Akses App</Label>
              <Input id="access_url" {...register('access_url')} placeholder="https://..." />
              <p className="text-xs text-muted-foreground mt-1">Link utama yang dibuka setelah pengguna memenuhi Level Akses.</p>
            </div>
            <div>
              <Label htmlFor="image_url">Image URL</Label>
              <Input id="image_url" {...register('image_url')} placeholder="https://..." />
            </div>
            <div>
              <Label>Model Akses/Harga</Label>
              <Controller
                control={control}
                name="pricing_type"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="free">Termasuk benefit</SelectItem>
                      <SelectItem value="paid">Dijual terpisah</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
            {pricingType === 'paid' && (
              <div>
                <Label htmlFor="price">Harga (opsional, untuk display)</Label>
                <Input id="price" type="number" {...register('price')} placeholder="50000" />
              </div>
            )}
            <div>
              <Label>Minimum Membership</Label>
              <Controller
                control={control}
                name="access_tier"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {ADMIN_TIER_OPTIONS.map(o => (
                        <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              <p className="text-xs text-muted-foreground mt-1">Minimum Membership menentukan siapa yang boleh membuka App. Model Akses/Harga hanya menjelaskan apakah App termasuk benefit atau dijual terpisah.</p>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>Batal</Button>
              <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
                {(createMutation.isPending || updateMutation.isPending) ? 'Menyimpan...' : 'Simpan'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteItem} onOpenChange={() => setDeleteItem(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus App?</AlertDialogTitle>
            <AlertDialogDescription>Apakah Anda yakin ingin menghapus "{deleteItem?.title}"?</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction onClick={() => deleteItem && deleteMutation.mutate(deleteItem.id)} disabled={deleteMutation.isPending}>
              {deleteMutation.isPending ? 'Menghapus...' : 'Hapus'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AdminLayout>
  );
}
