import { useState, useMemo } from 'react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { ArrowUp, ArrowDown, Plus, Pencil, Trash2, Lock, Youtube, Search, X, ExternalLink, Clock, Play, Loader2, Eye } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTutorials, Tutorial } from '@/hooks/useTutorials';
import { ADMIN_TIER_OPTIONS, MEMBERSHIP_BADGE_CLASS, MEMBERSHIP_BADGE_LABELS } from '@/lib/resourceAccess';

const tutorialSchema = z.object({
  title: z.string().trim().min(1, 'Title wajib diisi').max(200),
  url: z.string().trim().url('URL harus valid').min(1, 'URL wajib diisi'),
  duration: z.string().trim().optional().or(z.literal('')),
  platform: z.string().trim().optional().or(z.literal('')),
  thumbnail_url: z.string().trim().optional().or(z.literal('')),
  order_index: z.coerce.number().int().min(0).default(0),
  access_tier: z.enum(['public', 'free', 'premium', 'vip']).default('public'),
});

type TutorialFormData = z.infer<typeof tutorialSchema>;

// Extract YouTube video ID
function getYoutubeId(url: string): string | null {
  try {
    const match = url.match(/^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/);
    return match && match[2].length === 11 ? match[2] : null;
  } catch {
    return null;
  }
}

function getTutorialThumbnail(item: Tutorial): string | null {
  if (item.thumbnail_url) return item.thumbnail_url;
  const ytId = getYoutubeId(item.url);
  if (ytId) return `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`;
  return null;
}

export default function AdminTutorials() {
  const { data: tutorials, isLoading, error } = useTutorials();
  const queryClient = useQueryClient();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Tutorial | null>(null);
  const [deleteItem, setDeleteItem] = useState<Tutorial | null>(null);

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTier, setSelectedTier] = useState('all');
  const [selectedPlatform, setSelectedPlatform] = useState('all');

  const { register, handleSubmit, reset, control, formState: { errors } } = useForm<TutorialFormData>({
    resolver: zodResolver(tutorialSchema),
    defaultValues: { title: '', url: '', duration: '', platform: 'YouTube', thumbnail_url: '', order_index: 0, access_tier: 'public' },
  });

  const createMutation = useMutation({
    mutationFn: async (formData: TutorialFormData) => {
      const { error } = await supabase.from('tutorials').insert([{
        title: formData.title,
        url: formData.url,
        duration: formData.duration || null,
        platform: formData.platform || 'YouTube',
        thumbnail_url: formData.thumbnail_url || null,
        order_index: formData.order_index,
        is_active: true,
        access_tier: formData.access_tier,
      }]);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tutorials'] });
      toast.success('Tutorial berhasil ditambahkan!');
      setIsDialogOpen(false);
      reset();
    },
    onError: (error: any) => toast.error(`Gagal: ${error.message}`),
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, formData }: { id: string; formData: TutorialFormData }) => {
      const { error } = await supabase.from('tutorials').update({
        title: formData.title,
        url: formData.url,
        duration: formData.duration || null,
        platform: formData.platform || 'YouTube',
        thumbnail_url: formData.thumbnail_url || null,
        order_index: formData.order_index,
        access_tier: formData.access_tier,
      }).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tutorials'] });
      toast.success('Tutorial berhasil diupdate!');
      setIsDialogOpen(false);
      setEditingItem(null);
      reset();
    },
    onError: (error: any) => toast.error(`Gagal: ${error.message}`),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('tutorials').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tutorials'] });
      toast.success('Tutorial berhasil dihapus!');
      setDeleteItem(null);
    },
    onError: (error: any) => toast.error(`Gagal: ${error.message}`),
  });

  const reorderMutation = useMutation({
    mutationFn: async ({ id, newOrder }: { id: string; newOrder: number }) => {
      const { error } = await supabase.from('tutorials').update({ order_index: newOrder }).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tutorials'] });
    },
    onError: (error: any) => toast.error(`Gagal: ${error.message}`),
  });

  const handleAdd = () => {
    setEditingItem(null);
    reset({ title: '', url: '', duration: '', platform: 'YouTube', thumbnail_url: '', order_index: tutorials?.length || 0, access_tier: 'public' });
    setIsDialogOpen(true);
  };

  const handleEdit = (item: Tutorial) => {
    setEditingItem(item);
    reset({
      title: item.title,
      url: item.url,
      duration: item.duration || '',
      platform: item.platform || 'YouTube',
      thumbnail_url: item.thumbnail_url || '',
      order_index: item.order_index,
      access_tier: item.access_tier ?? 'public',
    });
    setIsDialogOpen(true);
  };

  const handleMoveUp = (item: Tutorial, index: number) => {
    if (index === 0 || !tutorials) return;
    const prev = tutorials[index - 1];
    reorderMutation.mutate({ id: item.id, newOrder: prev.order_index });
    reorderMutation.mutate({ id: prev.id, newOrder: item.order_index });
  };

  const handleMoveDown = (item: Tutorial, index: number) => {
    if (!tutorials || index === tutorials.length - 1) return;
    const next = tutorials[index + 1];
    reorderMutation.mutate({ id: item.id, newOrder: next.order_index });
    reorderMutation.mutate({ id: next.id, newOrder: item.order_index });
  };

  const onSubmit = (data: TutorialFormData) => {
    if (editingItem) {
      updateMutation.mutate({ id: editingItem.id, formData: data });
    } else {
      createMutation.mutate(data);
    }
  };

  // Filtered tutorials
  const filteredTutorials = useMemo(() => {
    if (!tutorials) return [];
    return tutorials.filter(item => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = item.title.toLowerCase().includes(q);
        const matchUrl = item.url.toLowerCase().includes(q);
        const matchPlatform = (item.platform || '').toLowerCase().includes(q);
        if (!matchTitle && !matchUrl && !matchPlatform) return false;
      }
      if (selectedTier !== 'all') {
        const tier = item.access_tier ?? 'public';
        if (tier !== selectedTier) return false;
      }
      if (selectedPlatform !== 'all') {
        const p = (item.platform || 'YouTube').toLowerCase();
        if (p !== selectedPlatform.toLowerCase()) return false;
      }
      return true;
    });
  }, [tutorials, searchQuery, selectedTier, selectedPlatform]);

  const hasActiveFilters = searchQuery.trim() !== '' || selectedTier !== 'all' || selectedPlatform !== 'all';

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedTier('all');
    setSelectedPlatform('all');
  };

  return (
    <AdminLayout title="Tutorials">
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-5">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-red-500/10 text-red-500">
                <Youtube className="w-5 h-5" />
              </div>
              <h1 className="text-xl md:text-2xl font-bold tracking-tight">Tutorials & Video</h1>
              <Badge variant="secondary" className="font-semibold text-xs px-2.5 py-0.5">
                {tutorials?.length || 0} Video
              </Badge>
            </div>
            <p className="text-xs md:text-sm text-muted-foreground">
              Kelola video tutorial YouTube, materi panduan, dan pengaturan akses membership.
            </p>
          </div>
          <Button onClick={handleAdd} className="gap-2 shrink-0 self-start sm:self-auto shadow-sm">
            <Plus className="w-4 h-4" /> Tambah Tutorial
          </Button>
        </div>

        {/* Toolbar: Search & Filter */}
        <div className="bg-card border rounded-xl p-3.5 md:p-4 shadow-sm space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {/* Search Bar */}
            <div className="relative sm:col-span-1">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Cari judul video atau link..."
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

            {/* Filter Tier Akses */}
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

            {/* Filter Platform */}
            <Select value={selectedPlatform} onValueChange={setSelectedPlatform}>
              <SelectTrigger className="h-9 text-sm">
                <SelectValue placeholder="Platform" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Platform</SelectItem>
                <SelectItem value="youtube">YouTube</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Active Filter Indicators */}
          {hasActiveFilters && (
            <div className="flex items-center justify-between pt-1 border-t text-xs text-muted-foreground">
              <span>Menampilkan {filteredTutorials.length} dari {tutorials?.length || 0} tutorial</span>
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
            <span>Memuat data tutorial...</span>
          </div>
        ) : error ? (
          <div className="p-4 border border-destructive/30 rounded-xl bg-destructive/10 text-destructive text-sm text-center">
            Gagal memuat tutorial: {(error as any)?.message}
          </div>
        ) : filteredTutorials.length === 0 ? (
          <div className="border border-dashed rounded-xl p-10 text-center space-y-3 bg-muted/20">
            <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mx-auto text-muted-foreground">
              <Youtube className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <p className="font-semibold text-base">Tidak ada video tutorial ditemukan</p>
              <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                {hasActiveFilters ? 'Coba ubah kata kunci atau reset filter pencarian.' : 'Belum ada video tutorial yang ditambahkan.'}
              </p>
            </div>
            {hasActiveFilters ? (
              <Button variant="outline" size="sm" onClick={resetFilters}>Reset Filter</Button>
            ) : (
              <Button size="sm" onClick={handleAdd} className="gap-1.5"><Plus className="w-4 h-4" /> Tambah Video Pertama</Button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredTutorials.map((item, index) => {
              const thumbUrl = getTutorialThumbnail(item);
              const tier = item.access_tier ?? 'public';
              const tierLabel = MEMBERSHIP_BADGE_LABELS[tier as keyof typeof MEMBERSHIP_BADGE_LABELS] || tier;
              const tierClass = MEMBERSHIP_BADGE_CLASS[tier as keyof typeof MEMBERSHIP_BADGE_CLASS] || '';

              return (
                <div
                  key={item.id}
                  className="bg-card border rounded-xl p-4 md:p-5 transition-all hover:border-primary/40 hover:shadow-sm flex flex-col md:flex-row md:items-start justify-between gap-4"
                >
                  {/* Left Thumbnail & Info */}
                  <div className="flex items-start gap-3.5 flex-1 min-w-0">
                    {/* Video Thumbnail with Play Icon Overlay */}
                    <div className="relative w-24 h-16 sm:w-28 sm:h-18 md:w-32 md:h-20 rounded-lg overflow-hidden border bg-muted shrink-0 group">
                      {thumbUrl ? (
                        <img src={thumbUrl} alt={item.title} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-zinc-900 text-zinc-500">
                          <Youtube className="w-8 h-8" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-80 group-hover:opacity-100 transition-opacity">
                        <div className="w-7 h-7 rounded-full bg-red-600/90 text-white flex items-center justify-center shadow">
                          <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                        </div>
                      </div>
                      {item.duration && (
                        <span className="absolute bottom-1 right-1 bg-black/80 text-[10px] text-white px-1 rounded font-mono">
                          {item.duration}
                        </span>
                      )}
                    </div>

                    <div className="space-y-2 flex-1 min-w-0">
                      <div className="space-y-1">
                        <h3 className="font-semibold text-base text-foreground break-words leading-snug">{item.title}</h3>
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-muted-foreground hover:text-primary break-all inline-flex items-center gap-1 transition-colors"
                        >
                          {item.url} <ExternalLink className="w-3 h-3 shrink-0" />
                        </a>
                      </div>

                      {/* Badges Bar */}
                      <div className="flex flex-wrap gap-1.5 items-center pt-1">
                        {/* Access Tier */}
                        <Badge variant="outline" className={`gap-1 text-[10px] font-medium ${tierClass}`}>
                          {tier !== 'public' && <Lock className="w-3 h-3" />}
                          {tierLabel}
                        </Badge>

                        {/* Platform */}
                        <Badge variant="secondary" className="text-[11px] font-normal gap-1">
                          <Youtube className="w-3 h-3 text-red-500" />
                          {item.platform || 'YouTube'}
                        </Badge>

                        {/* Duration */}
                        {item.duration && (
                          <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                            <Clock className="w-3 h-3" /> {item.duration}
                          </span>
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
                      disabled={!tutorials || index === tutorials.length - 1 || reorderMutation.isPending}
                      title="Geser ke Bawah"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </Button>

                    <Button
                      size="sm"
                      variant="outline"
                      className="h-8 text-xs gap-1"
                      onClick={() => window.open(item.url, '_blank')}
                      title="Buka Video di YouTube"
                    >
                      <Eye className="w-3.5 h-3.5" /> Tonton
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-8 text-xs gap-1"
                      onClick={() => handleEdit(item)}
                      title="Edit Tutorial"
                    >
                      <Pencil className="w-3.5 h-3.5" /> Edit
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8 text-destructive hover:bg-destructive/10"
                      onClick={() => setDeleteItem(item)}
                      title="Hapus Tutorial"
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

      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingItem ? 'Edit Tutorial' : 'Tambah Tutorial'}</DialogTitle>
            <DialogDescription>{editingItem ? 'Update informasi video tutorial.' : 'Tambahkan video tutorial baru.'}</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-2">
            <div>
              <Label htmlFor="title">Judul Video *</Label>
              <Input id="title" {...register('title')} placeholder="Contoh: Tutorial Membuat Web dengan AI" />
              {errors.title && <p className="text-sm text-destructive mt-1">{errors.title.message}</p>}
            </div>
            <div>
              <Label htmlFor="url">URL YouTube *</Label>
              <Input id="url" {...register('url')} placeholder="https://youtube.com/watch?v=..." />
              {errors.url && <p className="text-sm text-destructive mt-1">{errors.url.message}</p>}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <Label htmlFor="duration">Durasi (opsional)</Label>
                <Input id="duration" {...register('duration')} placeholder="12:45" />
              </div>
              <div>
                <Label htmlFor="platform">Platform</Label>
                <Input id="platform" {...register('platform')} placeholder="YouTube" />
              </div>
            </div>
            <div>
              <Label htmlFor="thumbnail_url">Custom Thumbnail URL (opsional)</Label>
              <Input id="thumbnail_url" {...register('thumbnail_url')} placeholder="Kosongkan untuk otomatis thumbnail YouTube" />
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
              <p className="text-xs text-muted-foreground mt-1">Konten tetap muncul di daftar tutorial, tetapi video dikunci jika user belum memenuhi tier.</p>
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
            <AlertDialogTitle>Hapus Tutorial?</AlertDialogTitle>
            <AlertDialogDescription>
              Apakah Anda yakin ingin menghapus video <strong>"{deleteItem?.title}"</strong>? Tindakan ini tidak dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteItem && deleteMutation.mutate(deleteItem.id)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? 'Menghapus...' : 'Hapus Video'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AdminLayout>
  );
}

