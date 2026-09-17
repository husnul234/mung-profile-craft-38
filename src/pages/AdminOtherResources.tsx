import { useState, useMemo } from 'react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { ArrowUp, ArrowDown, Plus, Pencil, Trash2, ExternalLink, FolderPlus, Check, Lock, FolderOpen, Search, X, Eye, Loader2 } from 'lucide-react';
import { useAddToPortfolio } from '@/hooks/useAddToPortfolio';
import { usePortfolioTitles } from '@/hooks/usePortfolioTitles';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useOtherResources, OtherResource } from '@/hooks/useOtherResources';
import { ADMIN_TIER_OPTIONS, MEMBERSHIP_BADGE_CLASS, MEMBERSHIP_BADGE_LABELS } from '@/lib/resourceAccess';

const schema = z.object({
  title: z.string().trim().min(1, 'Title wajib diisi').max(200),
  description: z.string().trim().optional().or(z.literal('')),
  url: z.string().trim().url('URL harus valid').min(1, 'URL wajib diisi'),
  image_url: z.string().trim().optional().or(z.literal('')),
  order_index: z.coerce.number().int().min(0).default(0),
  access_tier: z.enum(['public', 'free', 'premium', 'vip']).default('public'),
});

type FormData = z.infer<typeof schema>;

export default function AdminOtherResources() {
  const { data: items, isLoading, error } = useOtherResources();
  const queryClient = useQueryClient();
  const addToPortfolio = useAddToPortfolio();
  const { data: portfolioTitles } = usePortfolioTitles();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<OtherResource | null>(null);
  const [deleteItem, setDeleteItem] = useState<OtherResource | null>(null);

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTier, setSelectedTier] = useState('all');

  const { register, handleSubmit, reset, control, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { title: '', description: '', url: '', image_url: '', order_index: 0, access_tier: 'public' },
  });

  const createMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const { error } = await supabase.from('other_resources').insert([{
        title: formData.title,
        description: formData.description || null,
        url: formData.url,
        image_url: formData.image_url || null,
        order_index: items?.length || 0,
        is_active: true,
        access_tier: formData.access_tier,
      }]);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['other_resources'] });
      toast.success('Resource berhasil ditambahkan!');
      setIsDialogOpen(false);
      reset();
    },
    onError: (e: any) => toast.error(`Gagal: ${e.message}`),
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, formData }: { id: string; formData: FormData }) => {
      const { error } = await supabase.from('other_resources').update({
        title: formData.title,
        description: formData.description || null,
        url: formData.url,
        image_url: formData.image_url || null,
        order_index: formData.order_index,
        access_tier: formData.access_tier,
      }).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['other_resources'] });
      toast.success('Resource berhasil diupdate!');
      setIsDialogOpen(false);
      setEditingItem(null);
      reset();
    },
    onError: (e: any) => toast.error(`Gagal: ${e.message}`),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('other_resources').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['other_resources'] });
      toast.success('Resource berhasil dihapus!');
      setDeleteItem(null);
    },
    onError: (e: any) => toast.error(`Gagal: ${e.message}`),
  });

  const reorderMutation = useMutation({
    mutationFn: async ({ id, newOrder }: { id: string; newOrder: number }) => {
      const { error } = await supabase.from('other_resources').update({ order_index: newOrder }).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['other_resources'] }),
    onError: (e: any) => toast.error(`Gagal: ${e.message}`),
  });

  const handleAdd = () => {
    setEditingItem(null);
    reset({ title: '', description: '', url: '', image_url: '', order_index: items?.length || 0, access_tier: 'public' });
    setIsDialogOpen(true);
  };

  const handleEdit = (item: OtherResource) => {
    setEditingItem(item);
    reset({
      title: item.title,
      description: item.description || '',
      url: item.url,
      image_url: item.image_url || '',
      order_index: item.order_index,
      access_tier: item.access_tier ?? 'public',
    });
    setIsDialogOpen(true);
  };

  const handleMoveUp = (item: OtherResource, index: number) => {
    if (index === 0 || !items) return;
    const prev = items[index - 1];
    reorderMutation.mutate({ id: item.id, newOrder: prev.order_index });
    reorderMutation.mutate({ id: prev.id, newOrder: item.order_index });
  };

  const handleMoveDown = (item: OtherResource, index: number) => {
    if (!items || index === items.length - 1) return;
    const next = items[index + 1];
    reorderMutation.mutate({ id: item.id, newOrder: next.order_index });
    reorderMutation.mutate({ id: next.id, newOrder: item.order_index });
  };

  const onSubmit = (data: FormData) => {
    editingItem ? updateMutation.mutate({ id: editingItem.id, formData: data }) : createMutation.mutate(data);
  };

  // Filtered Items
  const filteredItems = useMemo(() => {
    if (!items) return [];
    return items.filter(item => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = item.title.toLowerCase().includes(q);
        const matchDesc = (item.description || '').toLowerCase().includes(q);
        const matchUrl = item.url.toLowerCase().includes(q);
        if (!matchTitle && !matchDesc && !matchUrl) return false;
      }
      if (selectedTier !== 'all') {
        const tier = item.access_tier ?? 'public';
        if (tier !== selectedTier) return false;
      }
      return true;
    });
  }, [items, searchQuery, selectedTier]);

  const hasActiveFilters = searchQuery.trim() !== '' || selectedTier !== 'all';

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedTier('all');
  };

  return (
    <AdminLayout title="Others">
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-5">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-primary/10 text-primary">
                <FolderOpen className="w-5 h-5" />
              </div>
              <h1 className="text-xl md:text-2xl font-bold tracking-tight">Other Resources</h1>
              <Badge variant="secondary" className="font-semibold text-xs px-2.5 py-0.5">
                {items?.length || 0} Resources
              </Badge>
            </div>
            <p className="text-xs md:text-sm text-muted-foreground">
              Kelola tautan sumber daya eksternal, bahan materi unduhan, dan hak akses membership.
            </p>
          </div>
          <Button onClick={handleAdd} className="gap-2 shrink-0 self-start sm:self-auto shadow-sm">
            <Plus className="w-4 h-4" /> Tambah Resource
          </Button>
        </div>

        {/* Toolbar: Search & Filter */}
        <div className="bg-card border rounded-xl p-3.5 md:p-4 shadow-sm space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {/* Search Bar */}
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Cari nama resource, deskripsi, tautan..."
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
              <span>Menampilkan {filteredItems.length} dari {items?.length || 0} resource</span>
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
            <span>Memuat data resource...</span>
          </div>
        ) : error ? (
          <div className="p-4 border border-destructive/30 rounded-xl bg-destructive/10 text-destructive text-sm text-center">
            Gagal memuat data: {(error as any)?.message}
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="border border-dashed rounded-xl p-10 text-center space-y-3 bg-muted/20">
            <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mx-auto text-muted-foreground">
              <FolderOpen className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <p className="font-semibold text-base">Tidak ada resource ditemukan</p>
              <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                {hasActiveFilters ? 'Coba ubah kata kunci atau reset filter pencarian.' : 'Belum ada resource tambahan yang dibuat.'}
              </p>
            </div>
            {hasActiveFilters ? (
              <Button variant="outline" size="sm" onClick={resetFilters}>Reset Filter</Button>
            ) : (
              <Button size="sm" onClick={handleAdd} className="gap-1.5"><Plus className="w-4 h-4" /> Tambah Resource Pertama</Button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredItems.map((item, index) => {
              const tier = item.access_tier ?? 'public';
              const tierLabel = MEMBERSHIP_BADGE_LABELS[tier as keyof typeof MEMBERSHIP_BADGE_LABELS] || tier;
              const tierClass = MEMBERSHIP_BADGE_CLASS[tier as keyof typeof MEMBERSHIP_BADGE_CLASS] || '';
              const inPortfolio = portfolioTitles?.has(item.title) ?? false;

              return (
                <div
                  key={item.id}
                  className="bg-card border rounded-xl p-4 md:p-5 transition-all hover:border-primary/40 hover:shadow-sm flex flex-col md:flex-row md:items-start justify-between gap-4"
                >
                  {/* Left Info & Thumbnail */}
                  <div className="flex items-start gap-3.5 flex-1 min-w-0">
                    {item.image_url ? (
                      <div className="w-12 h-12 md:w-14 md:h-14 rounded-lg overflow-hidden border bg-muted shrink-0">
                        <img src={item.image_url} alt={item.title} className="w-full h-full object-cover" />
                      </div>
                    ) : (
                      <div className="w-10 h-10 md:w-11 md:h-11 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0 text-primary font-bold text-xs">
                        #{String(index + 1).padStart(2, '0')}
                      </div>
                    )}

                    <div className="space-y-2 flex-1 min-w-0">
                      <div className="space-y-1">
                        <h3 className="font-semibold text-base text-foreground break-words">{item.title}</h3>
                        {item.description && (
                          <p className="text-xs md:text-sm text-muted-foreground line-clamp-2 leading-relaxed">
                            {item.description}
                          </p>
                        )}
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-muted-foreground hover:text-primary break-all inline-flex items-center gap-1 transition-colors"
                        >
                          {item.url} <ExternalLink className="w-3 h-3 shrink-0" />
                        </a>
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

                        {/* Access Tier */}
                        <Badge variant="outline" className={`gap-1 text-[10px] font-medium ${tierClass}`}>
                          {tier !== 'public' && <Lock className="w-3 h-3" />}
                          {tierLabel}
                        </Badge>

                        {inPortfolio && (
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
                    {/* Reorder buttons */}
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-8 w-8 shrink-0"
                      onClick={() => handleMoveUp(item, index)}
                      disabled={index === 0 || reorderMutation.isPending}
                      title="Geser ke Atas"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-8 w-8 shrink-0"
                      onClick={() => handleMoveDown(item, index)}
                      disabled={!items || index === items.length - 1 || reorderMutation.isPending}
                      title="Geser ke Bawah"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </Button>

                    {/* Add to Portfolio */}
                    <Button
                      variant="outline"
                      size="sm"
                      className={`h-8 text-xs gap-1 ${inPortfolio ? 'text-emerald-600 border-emerald-500/30 bg-emerald-500/5' : ''}`}
                      onClick={() => !inPortfolio && addToPortfolio.mutate({
                        title: item.title,
                        description: item.description,
                        url: item.url,
                        image_url: item.image_url,
                        category: 'free',
                        type: 'other',
                        tags: ['resource'],
                      })}
                      disabled={inPortfolio}
                      title={inPortfolio ? 'Sudah ada di Portfolio' : 'Tambahkan ke Portfolio'}
                    >
                      {inPortfolio ? <Check className="w-3.5 h-3.5" /> : <FolderPlus className="w-3.5 h-3.5" />}
                      <span className="hidden sm:inline">{inPortfolio ? 'Portfolio' : 'Ke Portfolio'}</span>
                    </Button>

                    {/* Open Resource */}
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-8 text-xs gap-1"
                      onClick={() => window.open(item.url, '_blank')}
                      title="Buka Tautan Resource"
                    >
                      <Eye className="w-3.5 h-3.5" /> Buka
                    </Button>

                    <Button
                      size="sm"
                      variant="outline"
                      className="h-8 text-xs gap-1"
                      onClick={() => handleEdit(item)}
                      title="Edit Resource"
                    >
                      <Pencil className="w-3.5 h-3.5" /> Edit
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8 text-destructive hover:bg-destructive/10"
                      onClick={() => setDeleteItem(item)}
                      title="Hapus Resource"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add / Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingItem ? 'Edit Resource' : 'Tambah Resource'}</DialogTitle>
            <DialogDescription>{editingItem ? 'Update informasi resource.' : 'Tambahkan resource baru.'}</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-2">
            <div>
              <Label htmlFor="title">Judul Resource *</Label>
              <Input id="title" {...register('title')} placeholder="Contoh: Template Prompt Sheet Excel" />
              {errors.title && <p className="text-sm text-destructive mt-1">{errors.title.message}</p>}
            </div>
            <div>
              <Label htmlFor="description">Deskripsi</Label>
              <Textarea id="description" {...register('description')} placeholder="Deskripsi singkat resource..." />
            </div>
            <div>
              <Label htmlFor="url">URL Tautan *</Label>
              <Input id="url" {...register('url')} placeholder="https://..." />
              {errors.url && <p className="text-sm text-destructive mt-1">{errors.url.message}</p>}
            </div>
            <div>
              <Label htmlFor="image_url">Image / Icon URL</Label>
              <Input id="image_url" {...register('image_url')} placeholder="https://..." />
            </div>
            <div>
              <Label htmlFor="order_index">Urutan (Order Index)</Label>
              <Input id="order_index" type="number" {...register('order_index')} />
            </div>
            <div>
              <Label>Level Akses Membership</Label>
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
              <p className="text-xs text-muted-foreground mt-1">Konten tetap muncul di katalog, tetapi tombol akses dikunci jika user belum memenuhi tier.</p>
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
            <AlertDialogTitle>Hapus Resource?</AlertDialogTitle>
            <AlertDialogDescription>
              Apakah Anda yakin ingin menghapus <strong>"{deleteItem?.title}"</strong>? Tindakan ini tidak dapat dibatalkan.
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
