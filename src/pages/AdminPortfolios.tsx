import { useState } from 'react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { ArrowUp, ArrowDown, Plus, Pencil, Trash2, ExternalLink, Star, GripVertical, AlertCircle, RefreshCw } from 'lucide-react';
import { DndContext, closestCenter, DragEndEvent, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { usePortfolios, Portfolio } from '@/hooks/usePortfolios';
import { useMemo } from 'react';

const CATEGORIES = [
  { value: 'client', label: 'Client Work' },
  { value: 'paid', label: 'Paid Product' },
  { value: 'free', label: 'Free' },
  { value: 'personal', label: 'Personal' },
];

const TYPES = [
  { value: 'website', label: 'Website' },
  { value: 'web_app', label: 'Web App' },
  { value: 'custom_gpt', label: 'Custom GPT' },
  { value: 'custom_gem', label: 'Custom Gem' },
  { value: 'other', label: 'Lainnya' },
];

const categoryColors: Record<string, string> = {
  client: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
  paid: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200',
  free: 'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200',
  personal: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
};

const schema = z.object({
  title: z.string().trim().min(1, 'Title wajib diisi').max(200),
  slug: z.string().trim().optional().or(z.literal('')),
  description: z.string().trim().optional().or(z.literal('')),
  content: z.string().trim().optional().or(z.literal('')),
  url: z.string().trim().optional().or(z.literal('')),
  image_url: z.string().trim().optional().or(z.literal('')),
  gallery: z.string().trim().optional().or(z.literal('')),
  category: z.string().min(1),
  type: z.string().min(1),
  tags: z.string().trim().optional().or(z.literal('')),
  client_name: z.string().trim().optional().or(z.literal('')),
  role: z.string().trim().optional().or(z.literal('')),
  timeline: z.string().trim().optional().or(z.literal('')),
  is_featured: z.boolean().default(false),
  order_index: z.coerce.number().int().min(0).default(0),
});

type FormData = z.infer<typeof schema>;

interface SortablePortfolioItemProps {
  item: Portfolio;
  index: number;
  totalItems: number;
  onToggleFeatured: (item: Portfolio) => void;
  onToggleActive: (item: Portfolio) => void;
  onMoveUp: (index: number) => void;
  onMoveDown: (index: number) => void;
  onEdit: (item: Portfolio) => void;
  onDelete: (item: Portfolio) => void;
  getCategoryLabel: (category: string) => string;
  getTypeLabel: (type: string) => string;
}

const SortablePortfolioItem = ({
  item,
  index,
  totalItems,
  onToggleFeatured,
  onToggleActive,
  onMoveUp,
  onMoveDown,
  onEdit,
  onDelete,
  getCategoryLabel,
  getTypeLabel,
}: SortablePortfolioItemProps) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: item.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : undefined,
  };

  return (
    <li
      ref={setNodeRef}
      style={style}
      className={`border border-border bg-card rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all hover:shadow-sm ${
        !item.is_active ? 'opacity-60 bg-muted/30' : ''
      } ${isDragging ? 'opacity-85 ring-2 ring-primary shadow-xl bg-accent/20' : ''}`}
    >
      <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
        {/* Drag Handle */}
        <button
          {...attributes}
          {...listeners}
          type="button"
          className="cursor-grab active:cursor-grabbing text-muted-foreground/60 hover:text-foreground touch-none p-1.5 -ml-1 rounded hover:bg-muted/80 transition-colors shrink-0"
          title="Tahan & geser untuk memindahkan urutan"
        >
          <GripVertical className="w-5 h-5" />
        </button>

        {item.image_url && (
          <div className="w-12 h-12 rounded-lg overflow-hidden border bg-muted shrink-0 hidden sm:block">
            <img src={item.image_url} alt={item.title} className="w-full h-full object-cover" />
          </div>
        )}

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            {item.is_featured && <Star className="w-4 h-4 text-amber-500 fill-amber-500 shrink-0" />}
            <p className="font-semibold text-sm break-words">{item.title}</p>
          </div>
          {item.description && <p className="text-xs text-muted-foreground mt-1 break-words">{item.description}</p>}
          <div className="flex items-center gap-2 mt-2 flex-wrap">
            <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${categoryColors[item.category] || ''}`}>
              {getCategoryLabel(item.category)}
            </span>
            <Badge variant="outline" className="text-[10px]">{getTypeLabel(item.type)}</Badge>
            {item.tags?.map(tag => (
              <Badge key={tag} variant="secondary" className="text-[10px]">{tag}</Badge>
            ))}
          </div>
          {item.url && (
            <a href={item.url} target="_blank" rel="noopener noreferrer" className="text-xs text-primary mt-1 break-all inline-flex items-center gap-1 hover:underline">
              {item.url} <ExternalLink className="w-3 h-3 shrink-0" />
            </a>
          )}
          <p className="text-xs text-muted-foreground mt-1">
            Order Index: <span className="font-mono font-medium text-foreground">{item.order_index}</span> • Posisi #{index + 1} • {item.is_active ? 'Aktif' : 'Nonaktif'}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-end gap-2 shrink-0 flex-wrap sm:flex-nowrap pl-8 sm:pl-0">
        <Button variant="outline" size="sm" className="text-xs hidden md:flex" onClick={() => onToggleFeatured(item)}>
          {item.is_featured ? 'Hapus Unggulan' : 'Jadikan Unggulan'}
        </Button>
        <Button variant="outline" size="sm" className="text-xs" onClick={() => onToggleActive(item)}>
          {item.is_active ? 'Nonaktifkan' : 'Aktifkan'}
        </Button>
        <Button variant="outline" size="icon" className="h-8 w-8 shrink-0" onClick={() => onMoveUp(index)} disabled={index === 0} title="Geser ke atas">
          <ArrowUp className="w-4 h-4" />
        </Button>
        <Button variant="outline" size="icon" className="h-8 w-8 shrink-0" onClick={() => onMoveDown(index)} disabled={index === totalItems - 1} title="Geser ke bawah">
          <ArrowDown className="w-4 h-4" />
        </Button>
        <Button variant="outline" size="icon" className="h-8 w-8 shrink-0" onClick={() => onEdit(item)} title="Edit karya">
          <Pencil className="w-4 h-4" />
        </Button>
        <Button variant="destructive" size="icon" className="h-8 w-8 shrink-0" onClick={() => onDelete(item)} title="Hapus karya">
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>
    </li>
  );
};

export default function AdminPortfolios() {
  const { data: items, isLoading, error } = usePortfolios();
  const queryClient = useQueryClient();
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Portfolio | null>(null);
  const [deleteItem, setDeleteItem] = useState<Portfolio | null>(null);

  // Konsistensi urutan sama persis dengan halaman publik: order_index ASC, lalu created_at DESC
  const sortedItems = useMemo(() => {
    if (!items) return [];
    return [...items].sort((a, b) => {
      if (a.order_index !== b.order_index) {
        return a.order_index - b.order_index;
      }
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });
  }, [items]);

  // Cek apakah ada nomor urut kembar (misal masih sama-sama bernilai 0)
  const hasDuplicateOrders = useMemo(() => {
    if (!sortedItems || sortedItems.length <= 1) return false;
    const orders = sortedItems.map(i => i.order_index);
    return new Set(orders).size !== orders.length;
  }, [sortedItems]);

  const { register, handleSubmit, reset, control, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { title: '', slug: '', description: '', content: '', url: '', image_url: '', gallery: '', category: 'personal', type: 'other', tags: '', client_name: '', role: '', timeline: '', is_featured: false, order_index: 0 },
  });

  const createMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const tags = formData.tags ? formData.tags.split(',').map(t => t.trim()).filter(Boolean) : [];
      const gallery = formData.gallery ? formData.gallery.split('\n').map(t => t.trim()).filter(Boolean) : [];
      
      const payload: any = {
        title: formData.title,
        description: formData.description || null,
        content: formData.content || null,
        url: formData.url || null,
        image_url: formData.image_url || null,
        gallery,
        category: formData.category,
        type: formData.type,
        tags,
        client_name: formData.client_name || null,
        role: formData.role || null,
        timeline: formData.timeline || null,
        is_featured: formData.is_featured,
        order_index: formData.order_index ?? (sortedItems?.length || 0),
        is_active: true,
      };

      if (formData.slug) {
        payload.slug = formData.slug;
      }

      const { error } = await supabase.from('portfolios' as any).insert([payload]);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['portfolios'] });
      toast.success('Portfolio berhasil ditambahkan!');
      setIsDialogOpen(false);
      reset();
    },
    onError: (error: any) => toast.error(`Gagal: ${error.message}`),
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, formData }: { id: string; formData: FormData }) => {
      const tags = formData.tags ? formData.tags.split(',').map(t => t.trim()).filter(Boolean) : [];
      const gallery = formData.gallery ? formData.gallery.split('\n').map(t => t.trim()).filter(Boolean) : [];
      
      const payload: any = {
        title: formData.title,
        description: formData.description || null,
        content: formData.content || null,
        url: formData.url || null,
        image_url: formData.image_url || null,
        gallery,
        category: formData.category,
        type: formData.type,
        tags,
        client_name: formData.client_name || null,
        role: formData.role || null,
        timeline: formData.timeline || null,
        is_featured: formData.is_featured,
        order_index: formData.order_index,
      };

      if (formData.slug) {
        payload.slug = formData.slug;
      }

      const { error } = await supabase.from('portfolios' as any).update(payload).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['portfolios'] });
      toast.success('Portfolio berhasil diupdate!');
      setIsDialogOpen(false);
      setEditingItem(null);
      reset();
    },
    onError: (error: any) => toast.error(`Gagal: ${error.message}`),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('portfolios' as any).delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['portfolios'] });
      toast.success('Portfolio berhasil dihapus!');
      setDeleteItem(null);
    },
    onError: (error: any) => toast.error(`Gagal: ${error.message}`),
  });

  const toggleActiveMutation = useMutation({
    mutationFn: async ({ id, is_active }: { id: string; is_active: boolean }) => {
      const { error } = await supabase.from('portfolios' as any).update({ is_active }).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['portfolios'] });
      toast.success('Status berhasil diubah!');
    },
    onError: (error: any) => toast.error(`Gagal: ${error.message}`),
  });

  const toggleFeaturedMutation = useMutation({
    mutationFn: async ({ id, is_featured }: { id: string; is_featured: boolean }) => {
      const { error } = await supabase.from('portfolios' as any).update({ is_featured }).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['portfolios'] }),
    onError: (error: any) => toast.error(`Gagal: ${error.message}`),
  });

  const reorderMutation = useMutation({
    mutationFn: async (newList: { id: string; order_index: number }[]) => {
      await Promise.all(
        newList.map(async ({ id, order_index }) => {
          const { error } = await supabase.from('portfolios' as any).update({ order_index }).eq('id', id);
          if (error) throw error;
        })
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['portfolios'] });
      toast.success('Urutan portfolio berhasil diperbarui!');
    },
    onError: (error: any) => toast.error(`Gagal mengubah urutan: ${error.message}`),
  });

  const handleNormalizeOrders = () => {
    if (!sortedItems.length) return;
    const updates = sortedItems.map((item, idx) => ({ id: item.id, order_index: idx }));
    queryClient.setQueryData(
      ['portfolios'],
      sortedItems.map((item, idx) => ({ ...item, order_index: idx }))
    );
    reorderMutation.mutate(updates);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id || !sortedItems) return;
    const oldIndex = sortedItems.findIndex(a => a.id === active.id);
    const newIndex = sortedItems.findIndex(a => a.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;
    const newList = [...sortedItems];
    const [moved] = newList.splice(oldIndex, 1);
    newList.splice(newIndex, 0, moved);

    const updates = newList.map((item, idx) => ({ id: item.id, order_index: idx }));
    queryClient.setQueryData(['portfolios'], newList.map((item, idx) => ({ ...item, order_index: idx })));
    reorderMutation.mutate(updates);
  };

  const handleMoveUp = (index: number) => {
    if (index === 0 || !sortedItems) return;
    const newList = [...sortedItems];
    [newList[index - 1], newList[index]] = [newList[index], newList[index - 1]];
    const updates = newList.map((it, i) => ({ id: it.id, order_index: i }));
    queryClient.setQueryData(['portfolios'], newList.map((it, i) => ({ ...it, order_index: i })));
    reorderMutation.mutate(updates);
  };

  const handleMoveDown = (index: number) => {
    if (!sortedItems || index === sortedItems.length - 1) return;
    const newList = [...sortedItems];
    [newList[index], newList[index + 1]] = [newList[index + 1], newList[index]];
    const updates = newList.map((it, i) => ({ id: it.id, order_index: i }));
    queryClient.setQueryData(['portfolios'], newList.map((it, i) => ({ ...it, order_index: i })));
    reorderMutation.mutate(updates);
  };

  const handleAdd = () => {
    setEditingItem(null);
    reset({
      title: '',
      slug: '',
      description: '',
      content: '',
      url: '',
      image_url: '',
      gallery: '',
      category: 'personal',
      type: 'other',
      tags: '',
      client_name: '',
      role: '',
      timeline: '',
      is_featured: false,
      order_index: sortedItems?.length || 0,
    });
    setIsDialogOpen(true);
  };

  const handleEdit = (item: Portfolio) => {
    setEditingItem(item);
    reset({
      title: item.title,
      slug: item.slug || '',
      description: item.description || '',
      content: item.content || '',
      url: item.url || '',
      image_url: item.image_url || '',
      gallery: item.gallery?.join('\n') || '',
      category: item.category,
      type: item.type,
      tags: item.tags?.join(', ') || '',
      client_name: item.client_name || '',
      role: item.role || '',
      timeline: item.timeline || '',
      is_featured: item.is_featured,
      order_index: item.order_index,
    });
    setIsDialogOpen(true);
  };

  const onSubmit = (data: FormData) => {
    if (editingItem) {
      updateMutation.mutate({ id: editingItem.id, formData: data });
    } else {
      createMutation.mutate(data);
    }
  };

  const getCategoryLabel = (val: string) => CATEGORIES.find(c => c.value === val)?.label || val;
  const getTypeLabel = (val: string) => TYPES.find(t => t.value === val)?.label || val;

  return (
    <AdminLayout title="Portfolio">
      {isLoading && <p>Loading...</p>}
      {error && <p className="text-destructive">Gagal memuat portfolio.</p>}

      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">Daftar Portfolio</h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Tarik ikon titik 6 di sebelah kiri untuk mengatur urutan karya secara fleksibel (Drag & Drop).
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
            <Button
              variant="outline"
              onClick={handleNormalizeOrders}
              disabled={reorderMutation.isPending || !sortedItems.length}
              title="Beri nomor urut rapi (0, 1, 2...) ke seluruh portfolio agar sinkron 100% dengan publik"
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${reorderMutation.isPending ? 'animate-spin' : ''}`} />
              Rapikan Urutan
            </Button>
            <Button onClick={handleAdd}>
              <Plus className="w-4 h-4 mr-2" />
              Tambah Karya
            </Button>
          </div>
        </div>

        {hasDuplicateOrders && (
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-3 sm:p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-amber-700 dark:text-amber-300">
            <div className="flex items-center gap-2.5">
              <AlertCircle className="w-5 h-5 text-amber-500 shrink-0" />
              <div className="text-xs sm:text-sm">
                <span className="font-semibold">Perhatian: Terdeteksi nomor urut kembar (misal: beberapa item masih Order 0).</span>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Klik tombol <b>"Rapikan Urutan Sekarang"</b> agar database diberi nomor urut unik (0, 1, 2...) sehingga tampilan publik 100% konsisten dengan admin.
                </p>
              </div>
            </div>
            <Button
              size="sm"
              variant="outline"
              className="border-amber-500/40 hover:bg-amber-500/20 text-xs shrink-0 self-end sm:self-auto"
              onClick={handleNormalizeOrders}
              disabled={reorderMutation.isPending}
            >
              {reorderMutation.isPending ? 'Menyinkronkan...' : 'Rapikan Urutan Sekarang'}
            </Button>
          </div>
        )}

        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={sortedItems.map(i => i.id)} strategy={verticalListSortingStrategy}>
            <ul className="space-y-3">
              {sortedItems.map((item, index) => (
                <SortablePortfolioItem
                  key={item.id}
                  item={item}
                  index={index}
                  totalItems={sortedItems.length}
                  onToggleFeatured={it => toggleFeaturedMutation.mutate({ id: it.id, is_featured: !it.is_featured })}
                  onToggleActive={it => toggleActiveMutation.mutate({ id: it.id, is_active: !it.is_active })}
                  onMoveUp={handleMoveUp}
                  onMoveDown={handleMoveDown}
                  onEdit={handleEdit}
                  onDelete={it => setDeleteItem(it)}
                  getCategoryLabel={getCategoryLabel}
                  getTypeLabel={getTypeLabel}
                />
              ))}
            </ul>
          </SortableContext>
        </DndContext>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingItem ? 'Edit Portfolio' : 'Tambah Portfolio'}</DialogTitle>
            <DialogDescription>{editingItem ? 'Update informasi karya.' : 'Tambahkan karya baru ke portfolio.'}</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <Label htmlFor="title">Title *</Label>
              <Input id="title" {...register('title')} />
              {errors.title && <p className="text-sm text-destructive mt-1">{errors.title.message}</p>}
            </div>
            <div>
              <Label htmlFor="slug">Slug (Opsional, untuk URL)</Label>
              <Input id="slug" {...register('slug')} placeholder="nama-project" />
            </div>
            <div>
              <Label htmlFor="description">Deskripsi Singkat (Card)</Label>
              <Textarea id="description" {...register('description')} placeholder="Deskripsi singkat karya..." />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="client_name">Client (Opsional)</Label>
                <Input id="client_name" {...register('client_name')} placeholder="Nama klien..." />
              </div>
              <div>
                <Label htmlFor="role">Role (Opsional)</Label>
                <Input id="role" {...register('role')} placeholder="Contoh: Frontend Dev" />
              </div>
              <div>
                <Label htmlFor="timeline">Timeline (Opsional)</Label>
                <Input id="timeline" {...register('timeline')} placeholder="Contoh: 3 Bulan" />
              </div>
            </div>
            <div>
              <Label htmlFor="url">URL Karya (Live Site)</Label>
              <Input id="url" {...register('url')} placeholder="https://..." />
            </div>
            <div>
              <Label htmlFor="image_url">Image URL (Hero/Utama)</Label>
              <Input id="image_url" {...register('image_url')} placeholder="https://..." />
            </div>
            <div>
              <Label htmlFor="gallery">Gallery / Screenshots URL (Satu URL per baris)</Label>
              <Textarea id="gallery" {...register('gallery')} placeholder="https://...\nhttps://..." rows={3} />
            </div>
            <div>
              <Label htmlFor="content">Konten / Cerita Project (Detail)</Label>
              <Textarea id="content" {...register('content')} placeholder="Penjelasan lengkap tentang project, fitur-fitur, dll (Bisa Markdown/HTML)..." rows={6} />
            </div>
            <div>
              <Label>Kategori *</Label>
              <Controller name="category" control={control} render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              )} />
            </div>
            <div>
              <Label>Tipe Karya *</Label>
              <Controller name="type" control={control} render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {TYPES.map(t => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              )} />
            </div>
            <div>
              <Label htmlFor="tags">Tags (pisahkan dengan koma)</Label>
              <Input id="tags" {...register('tags')} placeholder="education, AI, productivity" />
            </div>
            <div className="flex items-center gap-2">
              <Controller name="is_featured" control={control} render={({ field }) => (
                <Checkbox id="is_featured" checked={field.value} onCheckedChange={field.onChange} />
              )} />
              <Label htmlFor="is_featured" className="cursor-pointer">Featured (tampil di highlight)</Label>
            </div>
            <div>
              <Label htmlFor="order_index">Order Index</Label>
              <Input id="order_index" type="number" {...register('order_index')} />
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
            <AlertDialogTitle>Hapus Portfolio?</AlertDialogTitle>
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
