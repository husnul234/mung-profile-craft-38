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
import {
  ArrowUp, ArrowDown, Plus, Pencil, Trash2, ExternalLink,
  Search, X, Loader2, Github, GitFork, Star, Code2, Globe, CheckCircle2, XCircle
} from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useGithubRepos, GithubRepo } from '@/hooks/useGithubRepos';
import { ADMIN_TIER_OPTIONS, MEMBERSHIP_BADGE_CLASS, MEMBERSHIP_BADGE_LABELS } from '@/lib/resourceAccess';

const schema = z.object({
  title: z.string().trim().min(1, 'Judul repository wajib diisi').max(200),
  description: z.string().trim().optional().or(z.literal('')),
  repo_url: z.string().trim().url('URL repositori harus valid (misal: https://github.com/user/repo)').min(1, 'URL repo wajib diisi'),
  demo_url: z.string().trim().url('URL live demo harus valid').optional().or(z.literal('')),
  language: z.string().trim().optional().or(z.literal('')),
  tech_stack: z.string().trim().optional().or(z.literal('')),
  stars_count: z.coerce.number().int().min(0).default(0),
  order_index: z.coerce.number().int().min(0).default(0),
  access_tier: z.enum(['public', 'free', 'premium', 'vip']).default('public'),
});

type FormData = z.infer<typeof schema>;

export default function AdminGithubRepos() {
  const { data: items, isLoading, error } = useGithubRepos();
  const queryClient = useQueryClient();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<GithubRepo | null>(null);
  const [deleteItem, setDeleteItem] = useState<GithubRepo | null>(null);

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTier, setSelectedTier] = useState('all');

  const { register, handleSubmit, reset, control, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: '',
      description: '',
      repo_url: '',
      demo_url: '',
      language: '',
      tech_stack: '',
      stars_count: 0,
      order_index: 0,
      access_tier: 'public',
    },
  });

  const createMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const techStackArray = formData.tech_stack
        ? formData.tech_stack.split(',').map(s => s.trim()).filter(Boolean)
        : [];

      const { error } = await supabase.from('github_repos' as any).insert([{
        title: formData.title,
        description: formData.description || null,
        repo_url: formData.repo_url,
        demo_url: formData.demo_url || null,
        language: formData.language || null,
        tech_stack: techStackArray,
        stars_count: formData.stars_count,
        order_index: items?.length || 0,
        is_active: true,
        access_tier: formData.access_tier,
      }]);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['github_repos'] });
      toast.success('Repositori berhasil ditambahkan!');
      setIsDialogOpen(false);
      reset();
    },
    onError: (e: any) => toast.error(`Gagal menambahkan: ${e.message}`),
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, formData }: { id: string; formData: FormData }) => {
      const techStackArray = formData.tech_stack
        ? formData.tech_stack.split(',').map(s => s.trim()).filter(Boolean)
        : [];

      const { error } = await supabase.from('github_repos' as any).update({
        title: formData.title,
        description: formData.description || null,
        repo_url: formData.repo_url,
        demo_url: formData.demo_url || null,
        language: formData.language || null,
        tech_stack: techStackArray,
        stars_count: formData.stars_count,
        order_index: formData.order_index,
        access_tier: formData.access_tier,
      }).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['github_repos'] });
      toast.success('Repositori berhasil diperbarui!');
      setIsDialogOpen(false);
      setEditingItem(null);
      reset();
    },
    onError: (e: any) => toast.error(`Gagal update: ${e.message}`),
  });

  const toggleActiveMutation = useMutation({
    mutationFn: async ({ id, is_active }: { id: string; is_active: boolean }) => {
      const { error } = await supabase.from('github_repos' as any).update({ is_active }).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['github_repos'] });
      toast.success('Status aktif berhasil diubah!');
    },
    onError: (e: any) => toast.error(`Gagal: ${e.message}`),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('github_repos' as any).delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['github_repos'] });
      toast.success('Repositori berhasil dihapus!');
      setDeleteItem(null);
    },
    onError: (e: any) => toast.error(`Gagal menghapus: ${e.message}`),
  });

  const reorderMutation = useMutation({
    mutationFn: async ({ id, newOrder }: { id: string; newOrder: number }) => {
      const { error } = await supabase.from('github_repos' as any).update({ order_index: newOrder }).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['github_repos'] }),
    onError: (e: any) => toast.error(`Gagal reorder: ${e.message}`),
  });

  const handleAdd = () => {
    setEditingItem(null);
    reset({
      title: '',
      description: '',
      repo_url: '',
      demo_url: '',
      language: '',
      tech_stack: '',
      stars_count: 0,
      order_index: items?.length || 0,
      access_tier: 'public',
    });
    setIsDialogOpen(true);
  };

  const handleEdit = (item: GithubRepo) => {
    setEditingItem(item);
    reset({
      title: item.title,
      description: item.description || '',
      repo_url: item.repo_url,
      demo_url: item.demo_url || '',
      language: item.language || '',
      tech_stack: Array.isArray(item.tech_stack) ? item.tech_stack.join(', ') : '',
      stars_count: item.stars_count || 0,
      order_index: item.order_index,
      access_tier: item.access_tier ?? 'public',
    });
    setIsDialogOpen(true);
  };

  const handleMoveUp = (item: GithubRepo, index: number) => {
    if (index === 0 || !items) return;
    const prev = items[index - 1];
    reorderMutation.mutate({ id: item.id, newOrder: prev.order_index });
    reorderMutation.mutate({ id: prev.id, newOrder: item.order_index });
  };

  const handleMoveDown = (item: GithubRepo, index: number) => {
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
        const matchUrl = item.repo_url.toLowerCase().includes(q);
        const matchLang = (item.language || '').toLowerCase().includes(q);
        const matchTech = (item.tech_stack || []).some(t => t.toLowerCase().includes(q));
        if (!matchTitle && !matchDesc && !matchUrl && !matchLang && !matchTech) return false;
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
    <AdminLayout title="GitHub Repos">
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-5">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-zinc-900 text-white dark:bg-zinc-800">
                <Github className="w-5 h-5" />
              </div>
              <h1 className="text-xl md:text-2xl font-bold tracking-tight">GitHub Repositories</h1>
              <Badge variant="secondary" className="font-semibold text-xs px-2.5 py-0.5">
                {items?.length || 0} Repos
              </Badge>
            </div>
            <p className="text-xs md:text-sm text-muted-foreground">
              Kelola repositori kode, live demo, tech stack, dan hak akses membership (Publik / Member Free / Premium / VIP).
            </p>
          </div>
          <Button onClick={handleAdd} className="gap-2 shrink-0 self-start sm:self-auto shadow-sm">
            <Plus className="w-4 h-4" /> Tambah Repo
          </Button>
        </div>

        {/* Toolbar: Search & Filter */}
        <div className="bg-card border rounded-xl p-3.5 md:p-4 shadow-sm space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {/* Search Bar */}
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Cari nama repo, deskripsi, bahasa, tech stack..."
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
              <span>Menampilkan {filteredItems.length} dari {items?.length || 0} repo</span>
              <Button variant="ghost" size="sm" onClick={resetFilters} className="h-6 px-2 text-xs text-primary gap-1">
                <X className="w-3 h-3" /> Reset Filter
              </Button>
            </div>
          )}
        </div>

        {/* List Repos */}
        {isLoading ? (
          <div className="flex justify-center items-center py-20 text-muted-foreground gap-2">
            <Loader2 className="w-5 h-5 animate-spin" /> Memuat daftar repositori...
          </div>
        ) : error ? (
          <div className="text-center py-12 text-destructive border rounded-xl bg-destructive/5">
            Terjadi kesalahan saat memuat data: {(error as any).message}
          </div>
        ) : items?.length === 0 ? (
          <div className="text-center py-16 border rounded-xl bg-card space-y-3">
            <Github className="w-12 h-12 mx-auto text-muted-foreground/50" />
            <p className="font-medium text-foreground">Belum ada repositori GitHub</p>
            <p className="text-sm text-muted-foreground">Klik tombol &ldquo;Tambah Repo&rdquo; untuk mulai membagikan source code.</p>
            <Button onClick={handleAdd} size="sm" className="mt-2">
              <Plus className="w-4 h-4 mr-1.5" /> Tambah Sekarang
            </Button>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="text-center py-12 border rounded-xl bg-card text-muted-foreground">
            Tidak ada repo yang cocok dengan pencarian / filter.
          </div>
        ) : (
          <div className="space-y-3">
            {filteredItems.map((item, index) => {
              const tier = item.access_tier ?? 'public';
              return (
                <div
                  key={item.id}
                  className="bg-card border rounded-xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 hover:border-border transition-colors shadow-sm"
                >
                  <div className="flex items-start gap-3.5 min-w-0 flex-1">
                    <div className="p-2.5 rounded-lg bg-muted text-foreground shrink-0 mt-0.5">
                      <Github className="w-5 h-5" />
                    </div>
                    <div className="min-w-0 space-y-1.5 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-base text-foreground truncate">{item.title}</span>
                        <Badge
                          variant="outline"
                          className={`text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5 ${MEMBERSHIP_BADGE_CLASS[tier]}`}
                        >
                          {MEMBERSHIP_BADGE_LABELS[tier]}
                        </Badge>
                        {item.language && (
                          <Badge variant="secondary" className="text-xs gap-1">
                            <Code2 className="w-3 h-3" /> {item.language}
                          </Badge>
                        )}
                        {!item.is_active && (
                          <Badge variant="destructive" className="text-xs">Nonaktif</Badge>
                        )}
                      </div>

                      {item.description && (
                        <p className="text-sm text-muted-foreground line-clamp-2">{item.description}</p>
                      )}

                      {/* Tech Stack Chips */}
                      {item.tech_stack && item.tech_stack.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-0.5">
                          {item.tech_stack.map((t, idx) => (
                            <span
                              key={idx}
                              className="text-[11px] px-2 py-0.5 rounded-md bg-secondary text-secondary-foreground font-mono"
                            >
                              {t}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Links preview */}
                      <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-muted-foreground">
                        <a
                          href={item.repo_url}
                          target="_blank"
                          rel="noreferrer"
                          className="hover:text-foreground inline-flex items-center gap-1 font-mono hover:underline"
                        >
                          <ExternalLink className="w-3 h-3" /> {item.repo_url}
                        </a>
                        {item.demo_url && (
                          <a
                            href={item.demo_url}
                            target="_blank"
                            rel="noreferrer"
                            className="hover:text-primary inline-flex items-center gap-1 hover:underline text-emerald-600 dark:text-emerald-400"
                          >
                            <Globe className="w-3 h-3" /> Demo: {item.demo_url}
                          </a>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1 self-end md:self-center shrink-0">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-foreground"
                      disabled={index === 0}
                      onClick={() => handleMoveUp(item, index)}
                      title="Pindahkan ke atas"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-foreground"
                      disabled={index === filteredItems.length - 1}
                      onClick={() => handleMoveDown(item, index)}
                      title="Pindahkan ke bawah"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-primary"
                      onClick={() => handleEdit(item)}
                      title="Edit repo"
                    >
                      <Pencil className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      onClick={() => setDeleteItem(item)}
                      title="Hapus repo"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Form Modal (Add / Edit) */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Github className="w-5 h-5" />
                {editingItem ? 'Edit Repositori' : 'Tambah Repositori Baru'}
              </DialogTitle>
              <DialogDescription>
                Bagikan kode repositori GitHub dan tentukan level akses membership pengguna.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 py-2">
              <div className="space-y-1.5">
                <Label htmlFor="title">Judul / Nama Proyek <span className="text-destructive">*</span></Label>
                <Input
                  id="title"
                  placeholder="Misal: Next.js SaaS Starter Kit"
                  {...register('title')}
                />
                {errors.title && <p className="text-xs text-destructive">{errors.title.message}</p>}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="repo_url">URL Repositori GitHub <span className="text-destructive">*</span></Label>
                <Input
                  id="repo_url"
                  placeholder="https://github.com/username/nama-repo"
                  {...register('repo_url')}
                />
                {errors.repo_url && <p className="text-xs text-destructive">{errors.repo_url.message}</p>}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="demo_url">URL Live Demo (Opsional)</Label>
                <Input
                  id="demo_url"
                  placeholder="https://demo-app.vercel.app"
                  {...register('demo_url')}
                />
                {errors.demo_url && <p className="text-xs text-destructive">{errors.demo_url.message}</p>}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="language">Bahasa Pemrograman Utama</Label>
                  <Input
                    id="language"
                    placeholder="TypeScript / Python / Go"
                    {...register('language')}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="access_tier">Level Akses Minimum</Label>
                  <Controller
                    control={control}
                    name="access_tier"
                    render={({ field }) => (
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger id="access_tier">
                          <SelectValue placeholder="Pilih level akses" />
                        </SelectTrigger>
                        <SelectContent>
                          {ADMIN_TIER_OPTIONS.map(opt => (
                            <SelectItem key={opt.value} value={opt.value}>
                              {opt.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="tech_stack">Tech Stack (Pisahkan dengan koma)</Label>
                <Input
                  id="tech_stack"
                  placeholder="React, TailwindCSS, Supabase, Next.js"
                  {...register('tech_stack')}
                />
                <p className="text-[11px] text-muted-foreground">Contoh: React, Vite, TypeScript, TailwindCSS</p>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="description">Deskripsi Singkat</Label>
                <Textarea
                  id="description"
                  rows={3}
                  placeholder="Jelaskan fitur utama atau kegunaan repositori ini..."
                  {...register('description')}
                />
              </div>

              <DialogFooter className="pt-2">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Batal
                </Button>
                <Button
                  type="submit"
                  disabled={createMutation.isPending || updateMutation.isPending}
                  className="gap-2"
                >
                  {(createMutation.isPending || updateMutation.isPending) && (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  )}
                  {editingItem ? 'Simpan Perubahan' : 'Tambah Repositori'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation */}
        <AlertDialog open={!!deleteItem} onOpenChange={open => !open && setDeleteItem(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Hapus Repositori?</AlertDialogTitle>
              <AlertDialogDescription>
                Apakah Anda yakin ingin menghapus repositori <strong>{deleteItem?.title}</strong>? Tindakan ini tidak dapat dibatalkan.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Batal</AlertDialogCancel>
              <AlertDialogAction
                className="bg-destructive hover:bg-destructive/90 text-destructive-foreground"
                onClick={() => deleteItem && deleteMutation.mutate(deleteItem.id)}
                disabled={deleteMutation.isPending}
              >
                {deleteMutation.isPending ? 'Menghapus...' : 'Ya, Hapus'}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </AdminLayout>
  );
}
