import { useState, useMemo } from 'react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Plus, Pencil, Trash2, ExternalLink, FolderPlus, GripVertical, Check, Lock, AppWindow, Search, X, Eye, Loader2, DollarSign } from 'lucide-react';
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

const SortableAppItem = ({
  item,
  index,
  onEdit,
  onDelete,
  onAddToPortfolio,
  isInPortfolio,
  isDragDisabled,
}: {
  item: FreeApp;
  index: number;
  onEdit: (item: FreeApp) => void;
  onDelete: (item: FreeApp) => void;
  onAddToPortfolio: (item: FreeApp) => void;
  isInPortfolio: boolean;
  isDragDisabled: boolean;
}) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: item.id,
    disabled: isDragDisabled,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  const tier = item.access_tier ?? 'public';
  const tierLabel = MEMBERSHIP_BADGE_LABELS[tier as keyof typeof MEMBERSHIP_BADGE_LABELS] || tier;
  const tierClass = MEMBERSHIP_BADGE_CLASS[tier as keyof typeof MEMBERSHIP_BADGE_CLASS] || '';

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="bg-card border rounded-xl p-4 md:p-5 transition-all hover:border-primary/40 hover:shadow-sm flex flex-col md:flex-row md:items-start justify-between gap-4"
    >
      {/* Left Info & Thumbnail */}
      <div className="flex items-start gap-3.5 flex-1 min-w-0">
        {/* Drag Handle & Visual */}
        <div className="flex items-center gap-2 shrink-0">
          {!isDragDisabled && (
            <button
              {...attributes}
              {...listeners}
              className="cursor-grab active:cursor-grabbing text-muted-foreground/60 hover:text-foreground touch-none p-1 -ml-1 rounded"
              title="Tahan & geser untuk mengubah urutan"
            >
              <GripVertical className="w-4 h-4" />
            </button>
          )}

          {item.image_url ? (
            <div className="w-12 h-12 md:w-14 md:h-14 rounded-lg overflow-hidden border bg-muted shrink-0">
              <img src={item.image_url} alt={item.title} className="w-full h-full object-cover" />
            </div>
          ) : (
            <div className="w-10 h-10 md:w-11 md:h-11 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0 text-primary font-bold text-xs">
              #{String(index + 1).padStart(2, '0')}
            </div>
          )}
        </div>

        <div className="space-y-2 flex-1 min-w-0">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-semibold text-base text-foreground break-words">{item.title}</h3>
            </div>
            {item.description && (
              <p className="text-xs md:text-sm text-muted-foreground line-clamp-2 leading-relaxed">
                {item.description}
              </p>
            )}
            <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 pt-0.5 text-xs text-muted-foreground">
              {item.url && (
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-primary break-all inline-flex items-center gap-1 transition-colors"
                >
                  <span className="font-medium text-foreground/70">Demo:</span> {item.url}
                  <ExternalLink className="w-3 h-3 shrink-0" />
                </a>
              )}
              {item.access_url && (
                <span className="break-all inline-flex items-center gap-1">
                  <span className="font-medium text-foreground/70">Akses:</span> {item.access_url}
                </span>
              )}
            </div>
          </div>

          {/* Badges Row */}
          <div className="flex flex-wrap gap-1.5 items-center pt-1">
            {/* Status */}
            <span className={`inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-md border ${
              item.is_active
                ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
                : 'bg-zinc-500/10 text-zinc-500 border-zinc-500/20'
            }`}>
              <span className={`w-1.5 h-1.5 rounded-full ${item.is_active ? 'bg-emerald-500' : 'bg-zinc-400'}`} />
              {item.is_active ? 'Aktif' : 'Nonaktif'}
            </span>

            {/* Pricing type */}
            <span className={`text-[10px] px-2 py-0.5 rounded-md font-semibold border ${
              item.pricing_type === 'paid'
                ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30'
                : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
            }`}>
              {item.pricing_type === 'paid'
                ? `DIJUAL TERPISAH ${item.price ? `• Rp ${item.price.toLocaleString('id-ID')}` : ''}`
                : 'TERMASUK BENEFIT'}
            </span>

            {/* Access Tier */}
            <Badge variant="outline" className={`gap-1 text-[10px] font-medium ${tierClass}`}>
              {tier !== 'public' && <Lock className="w-3 h-3" />}
              {tierLabel}
            </Badge>

            {isInPortfolio && (
              <Badge variant="secondary" className="text-[10px] bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 gap-1">
                <Check className="w-3 h-3" /> Di Portfolio
              </Badge>
            )}

            <span className="text-[10px] text-muted-foreground/70 bg-muted/60 px-1.5 py-0.5 rounded">
              Urutan: {item.order_index}
            </span>
          </div>
        </div>
      </div>

      {/* Right Action Buttons */}
      <div className="flex items-center gap-1.5 shrink-0 self-end md:self-start pt-2 md:pt-0 border-t md:border-t-0 w-full md:w-auto justify-end">
        {/* Add to Portfolio */}
        <Button
          variant="outline"
          size="sm"
          className={`h-8 text-xs gap-1 ${isInPortfolio ? 'text-emerald-600 border-emerald-500/30 bg-emerald-500/5' : ''}`}
          onClick={() => !isInPortfolio && onAddToPortfolio(item)}
          disabled={isInPortfolio}
          title={isInPortfolio ? 'Aplikasi sudah terdaftar di Portfolio' : 'Tambahkan aplikasi ini ke Portfolio'}
        >
          {isInPortfolio ? (
            <>
              <Check className="w-3.5 h-3.5" /> Ada di Portfolio
            </>
          ) : (
            <>
              <FolderPlus className="w-3.5 h-3.5" /> Ke Portfolio
            </>
          )}
        </Button>

        {/* Demo / Preview Button */}
        {item.url && (
          <Button
            size="sm"
            variant="outline"
            className="h-8 text-xs gap-1"
            onClick={() => window.open(item.url, '_blank')}
            title="Buka Demo Publik"
          >
            <Eye className="w-3.5 h-3.5" /> Demo
          </Button>
        )}

        <Button
          size="sm"
          variant="outline"
          className="h-8 text-xs gap-1"
          onClick={() => onEdit(item)}
          title="Edit Aplikasi"
        >
          <Pencil className="w-3.5 h-3.5" /> Edit
        </Button>
        <Button
          size="icon"
          variant="ghost"
          className="h-8 w-8 text-destructive hover:bg-destructive/10"
          onClick={() => onDelete(item)}
          title="Hapus Aplikasi"
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>
    </div>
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

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPricing, setSelectedPricing] = useState('all');
  const [selectedTier, setSelectedTier] = useState('all');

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
    reset({ title: '', description: '', url: '', access_url: '', image_url: '', order_index: apps?.length || 0, pricing_type: 'free', price: null, access_tier: 'public' });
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

  // Filtered Apps
  const filteredApps = useMemo(() => {
    if (!apps) return [];
    return apps.filter(item => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = item.title.toLowerCase().includes(q);
        const matchDesc = (item.description || '').toLowerCase().includes(q);
        const matchUrl = (item.url || '').toLowerCase().includes(q);
        const matchAccess = (item.access_url || '').toLowerCase().includes(q);
        if (!matchTitle && !matchDesc && !matchUrl && !matchAccess) return false;
      }
      if (selectedPricing !== 'all') {
        if (item.pricing_type !== selectedPricing) return false;
      }
      if (selectedTier !== 'all') {
        const tier = item.access_tier ?? 'public';
        if (tier !== selectedTier) return false;
      }
      return true;
    });
  }, [apps, searchQuery, selectedPricing, selectedTier]);

  const hasActiveFilters = searchQuery.trim() !== '' || selectedPricing !== 'all' || selectedTier !== 'all';

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedPricing('all');
    setSelectedTier('all');
  };

  return (
    <AdminLayout title="Apps">
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-5">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-primary/10 text-primary">
                <AppWindow className="w-5 h-5" />
              </div>
              <h1 className="text-xl md:text-2xl font-bold tracking-tight">Apps & Tools</h1>
              <Badge variant="secondary" className="font-semibold text-xs px-2.5 py-0.5">
                {apps?.length || 0} Apps
              </Badge>
            </div>
            <p className="text-xs md:text-sm text-muted-foreground">
              Kelola aplikasi web, tools siap pakai, pengaturan harga/benefit, dan akses membership.
            </p>
          </div>
          <Button onClick={handleAdd} className="gap-2 shrink-0 self-start sm:self-auto shadow-sm">
            <Plus className="w-4 h-4" /> Tambah App
          </Button>
        </div>

        {/* Toolbar: Search & Filter */}
        <div className="bg-card border rounded-xl p-3.5 md:p-4 shadow-sm space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {/* Search Bar */}
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Cari nama aplikasi, deskripsi, link..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="pl-9 h-9 text-sm"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Filter Pricing Model */}
            <Select value={selectedPricing} onValueChange={setSelectedPricing}>
              <SelectTrigger className="h-9 text-sm">
                <SelectValue placeholder="Model Harga" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Model Harga</SelectItem>
                <SelectItem value="free">Termasuk Benefit (Free)</SelectItem>
                <SelectItem value="paid">Dijual Terpisah (Paid)</SelectItem>
              </SelectContent>
            </Select>

            {/* Filter Minimum Membership */}
            <Select value={selectedTier} onValueChange={setSelectedTier}>
              <SelectTrigger className="h-9 text-sm">
                <SelectValue placeholder="Level Akses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Level Akses</SelectItem>
                <SelectItem value="public">Publik</SelectItem>
                <SelectItem value="free">Khusus Member</SelectItem>
                <SelectItem value="premium">Premium</SelectItem>
                <SelectItem value="vip">VIP</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Active Filter Indicators */}
          {hasActiveFilters && (
            <div className="flex items-center justify-between pt-1 border-t text-xs text-muted-foreground">
              <span>Menampilkan {filteredApps.length} dari {apps?.length || 0} app</span>
              <Button variant="ghost" size="sm" onClick={resetFilters} className="h-6 px-2 text-xs text-primary gap-1">
                <X className="w-3 h-3" /> Reset Filter
              </Button>
            </div>
          )}
        </div>

        {/* Content List */}
        {isLoading ? (
          <div className="py-12 text-center text-sm text-muted-foreground flex flex-col items-center gap-2">
            <Loader2 className="w-6 h-6 animate-spin text-primary" />
            <span>Memuat data aplikasi...</span>
          </div>
        ) : error ? (
          <div className="p-4 border border-destructive/30 rounded-xl bg-destructive/10 text-destructive text-sm text-center">
            Gagal memuat apps: {(error as any)?.message}
          </div>
        ) : filteredApps.length === 0 ? (
          <div className="border border-dashed rounded-xl p-10 text-center space-y-3 bg-muted/20">
            <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mx-auto text-muted-foreground">
              <AppWindow className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <p className="font-semibold text-base">Tidak ada aplikasi ditemukan</p>
              <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                {hasActiveFilters ? 'Coba ubah kata kunci atau reset filter pencarian.' : 'Belum ada aplikasi yang ditambahkan.'}
              </p>
            </div>
            {hasActiveFilters ? (
              <Button variant="outline" size="sm" onClick={resetFilters}>Reset Filter</Button>
            ) : (
              <Button size="sm" onClick={handleAdd} className="gap-1.5"><Plus className="w-4 h-4" /> Tambah Aplikasi Pertama</Button>
            )}
          </div>
        ) : (
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={filteredApps.map(a => a.id)} strategy={verticalListSortingStrategy}>
              <div className="space-y-3">
                {filteredApps.map((item, index) => (
                  <SortableAppItem
                    key={item.id}
                    item={item}
                    index={index}
                    onEdit={handleEdit}
                    onDelete={setDeleteItem}
                    onAddToPortfolio={handleAddToPortfolio}
                    isInPortfolio={portfolioTitles?.has(item.title) ?? false}
                    isDragDisabled={hasActiveFilters}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        )}
      </div>

      {/* Add / Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingItem ? 'Edit App' : 'Tambah App'}</DialogTitle>
            <DialogDescription>{editingItem ? 'Update informasi aplikasi.' : 'Tambahkan aplikasi baru.'}</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-2">
            <div>
              <Label htmlFor="title">Judul Aplikasi *</Label>
              <Input id="title" {...register('title')} placeholder="Contoh: AI Prompter Pro" />
              {errors.title && <p className="text-sm text-destructive mt-1">{errors.title.message}</p>}
            </div>
            <div>
              <Label htmlFor="description">Deskripsi</Label>
              <Textarea id="description" {...register('description')} placeholder="Deskripsi singkat aplikasi..." />
            </div>
            <div>
              <Label htmlFor="url">Link Preview / Demo Publik</Label>
              <Input id="url" {...register('url')} placeholder="https://..." />
              <p className="text-xs text-muted-foreground mt-1">Opsional. Dapat dibuka siapa pun untuk preview.</p>
              {errors.url && <p className="text-sm text-destructive mt-1">{errors.url.message}</p>}
            </div>
            <div>
              <Label htmlFor="access_url">Link Akses Langsung App</Label>
              <Input id="access_url" {...register('access_url')} placeholder="https://..." />
              <p className="text-xs text-muted-foreground mt-1">Link utama yang dibuka setelah pengunjung memenuhi Level Akses.</p>
            </div>
            <div>
              <Label htmlFor="image_url">Image / Logo URL</Label>
              <Input id="image_url" {...register('image_url')} placeholder="https://..." />
            </div>
            <div>
              <Label>Model Akses / Harga</Label>
              <Controller
                control={control}
                name="pricing_type"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="free">Termasuk benefit (Free)</SelectItem>
                      <SelectItem value="paid">Dijual terpisah (Paid)</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
            {pricingType === 'paid' && (
              <div>
                <Label htmlFor="price">Harga Display (Rp)</Label>
                <Input id="price" type="number" {...register('price')} placeholder="50000" />
              </div>
            )}
            <div>
              <Label>Minimum Membership (Level Akses)</Label>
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
              <p className="text-xs text-muted-foreground mt-1">Menentukan level membership minimum yang diperlukan untuk membuka aplikasi ini.</p>
            </div>
            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>Batal</Button>
              <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
                {(createMutation.isPending || updateMutation.isPending) ? 'Menyimpan...' : 'Simpan'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Safe Delete Confirmation */}
      <AlertDialog open={!!deleteItem} onOpenChange={() => setDeleteItem(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Aplikasi?</AlertDialogTitle>
            <AlertDialogDescription>
              Apakah Anda yakin ingin menghapus aplikasi <strong>"{deleteItem?.title}"</strong>? Tindakan ini tidak dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteItem && deleteMutation.mutate(deleteItem.id)}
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
}

