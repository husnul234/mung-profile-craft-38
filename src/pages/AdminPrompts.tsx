import { useState, useEffect, useMemo } from 'react';
import { ADMIN_TIER_OPTIONS, MEMBERSHIP_BADGE_CLASS, MEMBERSHIP_BADGE_LABELS } from '@/lib/resourceAccess';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { useAdmin } from '@/hooks/useAdmin';
import { useNavigate } from 'react-router-dom';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Plus, Pencil, Trash2, X, Search, BookOpen, Layers, Eye, Lock, Loader2, Sparkles } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import {
  usePromptCategories, useAdminPrompts,
  useCreateCategory, useUpdateCategory, useDeleteCategory,
  useCreatePrompt, useUpdatePrompt, useDeletePrompt,
  type PromptCategory, type Prompt, type PromptSection,
} from '@/hooks/usePrompts';
import { validateFileUpload } from '@/lib/fileValidation';

// ---- Category Management ----
const CategoriesTab = () => {
  const { data: categories, isLoading } = usePromptCategories();
  const createCat = useCreateCategory();
  const updateCat = useUpdateCategory();
  const deleteCat = useDeleteCategory();
  const { toast } = useToast();
  const [editCat, setEditCat] = useState<PromptCategory | null>(null);
  const [deleteCatItem, setDeleteCatItem] = useState<PromptCategory | null>(null);
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);

  const openNew = () => { setEditCat(null); setNewName(''); setNewDesc(''); setDialogOpen(true); };
  const openEdit = (c: PromptCategory) => { setEditCat(c); setNewName(c.name); setNewDesc(c.description ?? ''); setDialogOpen(true); };

  const handleSave = async () => {
    try {
      if (editCat) {
        await updateCat.mutateAsync({ id: editCat.id, name: newName, description: newDesc || null });
      } else {
        await createCat.mutateAsync({ name: newName, description: newDesc || undefined });
      }
      setDialogOpen(false);
      toast({ title: 'Berhasil disimpan' });
    } catch (e: any) { toast({ title: 'Error', description: e.message, variant: 'destructive' }); }
  };

  const handleDelete = async () => {
    if (!deleteCatItem) return;
    try {
      await deleteCat.mutateAsync(deleteCatItem.id);
      toast({ title: 'Kategori dihapus' });
      setDeleteCatItem(null);
    } catch (e: any) { toast({ title: 'Error', description: e.message, variant: 'destructive' }); }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-card border rounded-xl p-4 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base md:text-lg font-semibold">Kategori Prompt</h2>
            <Badge variant="secondary" className="text-xs">
              {categories?.length || 0} Kategori
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Kelompokkan bank prompt ke dalam topik dan kategori yang relevan.
          </p>
        </div>
        <Button size="sm" onClick={openNew} className="gap-1.5 self-start sm:self-auto">
          <Plus className="w-4 h-4" /> Tambah Kategori
        </Button>
      </div>

      {isLoading ? (
        <div className="py-10 text-center text-sm text-muted-foreground flex flex-col items-center gap-2">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
          <span>Memuat kategori...</span>
        </div>
      ) : (categories ?? []).length === 0 ? (
        <div className="border border-dashed rounded-xl p-8 text-center text-sm text-muted-foreground bg-muted/20">
          Belum ada kategori prompt dibuat.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {(categories ?? []).map(c => (
            <div key={c.id} className="bg-card border rounded-xl p-4 flex items-center justify-between gap-3 hover:border-primary/40 transition-all shadow-sm">
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center gap-2">
                  <p className="font-semibold text-sm text-foreground">{c.name}</p>
                  <span className="text-[10px] text-muted-foreground bg-muted px-1.5 py-0.5 rounded">
                    Urutan: {c.order_index}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground line-clamp-1">{c.description || 'Tidak ada deskripsi'}</p>
              </div>
              <div className="flex gap-1 shrink-0">
                <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => openEdit(c)}>
                  <Pencil className="w-3.5 h-3.5" />
                </Button>
                <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive hover:bg-destructive/10" onClick={() => setDeleteCatItem(c)}>
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Dialog Kategori */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editCat ? 'Edit Kategori' : 'Tambah Kategori'}</DialogTitle>
            <DialogDescription>Masukkan nama dan deskripsi kategori prompt.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 pt-2">
            <div><Label>Nama Kategori *</Label><Input value={newName} onChange={e => setNewName(e.target.value)} placeholder="Mis. Guru & Pendidikan" /></div>
            <div><Label>Deskripsi</Label><Input value={newDesc} onChange={e => setNewDesc(e.target.value)} placeholder="Deskripsi singkat kategori..." /></div>
          </div>
          <DialogFooter className="pt-2">
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Batal</Button>
            <Button onClick={handleSave} disabled={!newName.trim() || createCat.isPending || updateCat.isPending}>
              Simpan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Category AlertDialog */}
      <AlertDialog open={!!deleteCatItem} onOpenChange={() => setDeleteCatItem(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Kategori Prompt?</AlertDialogTitle>
            <AlertDialogDescription>
              Apakah Anda yakin ingin menghapus kategori <strong>"{deleteCatItem?.name}"</strong>?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90" disabled={deleteCat.isPending}>
              {deleteCat.isPending ? 'Menghapus...' : 'Hapus Kategori'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

// ---- Prompt Management ----
const PromptsTab = () => {
  const { data: categories } = usePromptCategories();
  const { data: prompts, isLoading } = useAdminPrompts();
  const createPrompt = useCreatePrompt();
  const updatePrompt = useUpdatePrompt();
  const deletePrompt = useDeletePrompt();
  const { toast } = useToast();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editItem, setEditItem] = useState<Prompt | null>(null);
  const [deleteItem, setDeleteItem] = useState<Prompt | null>(null);

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedTier, setSelectedTier] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');

  // Form state
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [tagsStr, setTagsStr] = useState('');
  const [status, setStatus] = useState('published');
  const [imageUrl, setImageUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [sections, setSections] = useState<PromptSection[]>([]);
  const [previewType, setPreviewType] = useState('image');
  const [previewUrl, setPreviewUrl] = useState('');
  const [accessTier, setAccessTier] = useState<'public' | 'free' | 'premium' | 'vip'>('public');

  const resetForm = () => {
    setTitle(''); setContent(''); setDescription(''); setCategoryId(''); setTagsStr('');
    setStatus('published'); setImageUrl(''); setSections([]); setPreviewType('image'); setPreviewUrl(''); setAccessTier('public');
  };

  const openNew = () => { resetForm(); setEditItem(null); setDialogOpen(true); };
  const openEdit = (p: Prompt) => {
    setEditItem(p);
    setTitle(p.title);
    setContent(p.content);
    setDescription(p.description ?? '');
    setCategoryId(p.category_id ?? '');
    setTagsStr((p.tags ?? []).join(', '));
    setStatus(p.status);
    setImageUrl(p.image_url ?? '');
    setSections(p.sections ?? []);
    setPreviewType(p.preview_type || 'image');
    setPreviewUrl(p.preview_url ?? '');
    setAccessTier((p as any).access_tier ?? 'public');
    setDialogOpen(true);
  };

  const addSection = () => setSections([...sections, { label: '', text: '' }]);
  const removeSection = (idx: number) => setSections(sections.filter((_, i) => i !== idx));
  const updateSection = (idx: number, field: keyof PromptSection, value: string) => {
    const updated = [...sections];
    updated[idx] = { ...updated[idx], [field]: value };
    setSections(updated);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validation = validateFileUpload(file);
    if (!validation.valid) {
      toast({ title: 'Upload ditolak', description: validation.error, variant: 'destructive' });
      return;
    }

    setUploading(true);
    const ext = validation.sanitizedFilename.split('.').pop();
    const path = `${crypto.randomUUID()}.${ext}`;
    const { error } = await supabase.storage.from('prompt-images').upload(path, file);
    if (error) { toast({ title: 'Upload gagal', description: error.message, variant: 'destructive' }); setUploading(false); return; }
    const { data: urlData } = supabase.storage.from('prompt-images').getPublicUrl(path);
    setImageUrl(urlData.publicUrl);
    setUploading(false);
  };

  const handleSave = async () => {
    const tags = tagsStr.split(',').map(t => t.trim()).filter(Boolean);
    const payload: any = {
      title: title.trim(),
      content: content.trim(),
      description: description.trim() || undefined,
      category_id: categoryId || undefined,
      tags,
      status,
      image_url: imageUrl || undefined,
      sections: sections.length > 0 ? sections : undefined,
      preview_type: previewType,
      preview_url: previewUrl.trim() || undefined,
      access_tier: accessTier,
    };
    try {
      if (editItem) await updatePrompt.mutateAsync({ id: editItem.id, ...payload });
      else await createPrompt.mutateAsync(payload);
      setDialogOpen(false);
      toast({ title: 'Berhasil disimpan' });
    } catch (e: any) { toast({ title: 'Error', description: e.message, variant: 'destructive' }); }
  };

  const handleDelete = async () => {
    if (!deleteItem) return;
    try {
      await deletePrompt.mutateAsync(deleteItem.id);
      toast({ title: 'Prompt berhasil dihapus' });
      setDeleteItem(null);
    } catch (e: any) { toast({ title: 'Error', description: e.message, variant: 'destructive' }); }
  };

  // Filtered prompts
  const filteredPrompts = useMemo(() => {
    if (!prompts) return [];
    return prompts.filter(item => {
      // Search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = item.title.toLowerCase().includes(q);
        const matchDesc = (item.description || '').toLowerCase().includes(q);
        const matchContent = (item.content || '').toLowerCase().includes(q);
        const matchTags = (item.tags || []).some(t => t.toLowerCase().includes(q));
        if (!matchTitle && !matchDesc && !matchContent && !matchTags) return false;
      }
      // Category
      if (selectedCategory !== 'all') {
        if (item.category_id !== selectedCategory) return false;
      }
      // Access tier
      if (selectedTier !== 'all') {
        const tier = (item as any).access_tier ?? 'public';
        if (tier !== selectedTier) return false;
      }
      // Status
      if (selectedStatus !== 'all') {
        if (item.status !== selectedStatus) return false;
      }
      return true;
    });
  }, [prompts, searchQuery, selectedCategory, selectedTier, selectedStatus]);

  const hasActiveFilters = searchQuery.trim() !== '' || selectedCategory !== 'all' || selectedTier !== 'all' || selectedStatus !== 'all';

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setSelectedTier('all');
    setSelectedStatus('all');
  };

  return (
    <div className="space-y-5">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-card border rounded-xl p-4 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base md:text-lg font-semibold">Daftar Prompt</h2>
            <Badge variant="secondary" className="text-xs">
              {prompts?.length || 0} Prompt
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Daftar template prompt AI siap pakai dengan dukungan multi-section dan pengaturan tier akses.
          </p>
        </div>
        <Button size="sm" onClick={openNew} className="gap-1.5 self-start sm:self-auto shadow-sm">
          <Plus className="w-4 h-4" /> Tambah Prompt
        </Button>
      </div>

      {/* Toolbar: Search & Filter */}
      <div className="bg-card border rounded-xl p-3.5 md:p-4 shadow-sm space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {/* Search Bar */}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Cari prompt, deskripsi, tag..."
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

          {/* Filter Category */}
          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger className="h-9 text-sm">
              <SelectValue placeholder="Kategori" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Kategori</SelectItem>
              {(categories ?? []).map(c => (
                <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>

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

          {/* Filter Status */}
          <Select value={selectedStatus} onValueChange={setSelectedStatus}>
            <SelectTrigger className="h-9 text-sm">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Status</SelectItem>
              <SelectItem value="published">Published</SelectItem>
              <SelectItem value="draft">Draft</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Active Filter Indicators */}
        {hasActiveFilters && (
          <div className="flex items-center justify-between pt-1 border-t text-xs text-muted-foreground">
            <span>Menampilkan {filteredPrompts.length} dari {prompts?.length || 0} prompt</span>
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
          <span>Memuat data Prompt...</span>
        </div>
      ) : filteredPrompts.length === 0 ? (
        <div className="border border-dashed rounded-xl p-10 text-center space-y-3 bg-muted/20">
          <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mx-auto text-muted-foreground">
            <BookOpen className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <p className="font-semibold text-base">Tidak ada Prompt ditemukan</p>
            <p className="text-xs text-muted-foreground max-w-sm mx-auto">
              {hasActiveFilters ? 'Coba ubah kata kunci atau reset filter pencarian.' : 'Belum ada template prompt yang dibuat.'}
            </p>
          </div>
          {hasActiveFilters ? (
            <Button variant="outline" size="sm" onClick={resetFilters}>Reset Filter</Button>
          ) : (
            <Button size="sm" onClick={openNew} className="gap-1.5"><Plus className="w-4 h-4" /> Tambah Prompt Pertama</Button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredPrompts.map((p, idx) => {
            const tier = (p as any).access_tier ?? 'public';
            const tierLabel = MEMBERSHIP_BADGE_LABELS[tier as keyof typeof MEMBERSHIP_BADGE_LABELS] || tier;
            const tierClass = MEMBERSHIP_BADGE_CLASS[tier as keyof typeof MEMBERSHIP_BADGE_CLASS] || '';

            return (
              <div
                key={p.id}
                className="bg-card border rounded-xl p-4 md:p-5 transition-all hover:border-primary/40 hover:shadow-sm flex flex-col md:flex-row md:items-start justify-between gap-4"
              >
                {/* Left & Middle Info */}
                <div className="flex items-start gap-3.5 flex-1 min-w-0">
                  {/* Visual Indicator / Thumbnail */}
                  {p.image_url ? (
                    <div className="w-12 h-12 md:w-14 md:h-14 rounded-lg overflow-hidden border bg-muted shrink-0">
                      <img src={p.image_url} alt={p.title} className="w-full h-full object-cover" />
                    </div>
                  ) : (
                    <div className="w-10 h-10 md:w-11 md:h-11 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0 text-primary font-bold text-xs">
                      #{String(idx + 1).padStart(2, '0')}
                    </div>
                  )}

                  <div className="space-y-2 flex-1 min-w-0">
                    <div className="space-y-1">
                      <h3 className="font-semibold text-base text-foreground break-words">{p.title}</h3>
                      {p.description && (
                        <p className="text-xs md:text-sm text-muted-foreground line-clamp-2 leading-relaxed">
                          {p.description}
                        </p>
                      )}
                    </div>

                    {/* Badges Bar */}
                    <div className="flex flex-wrap gap-1.5 items-center pt-1">
                      {/* Status */}
                      <span className={`inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-md border ${
                        p.status === 'published'
                          ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
                          : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${p.status === 'published' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                        {p.status === 'published' ? 'Published' : 'Draft'}
                      </span>

                      {/* Access Tier */}
                      <Badge variant="outline" className={`gap-1 text-[10px] font-medium ${tierClass}`}>
                        {tier !== 'public' && <Lock className="w-3 h-3" />}
                        {tierLabel}
                      </Badge>

                      {/* Category */}
                      {p.prompt_categories && (
                        <Badge variant="secondary" className="text-[11px] font-normal">
                          {p.prompt_categories.name}
                        </Badge>
                      )}

                      {/* Multi-section badge */}
                      {(p.sections ?? []).length > 0 && (
                        <Badge variant="outline" className="text-[10px] bg-blue-500/5 text-blue-600 dark:text-blue-400 border-blue-500/20">
                          ⚡ {p.sections?.length} Sections
                        </Badge>
                      )}

                      {/* Tags */}
                      {(p.tags ?? []).slice(0, 4).map(t => (
                        <span key={t} className="text-[10px] text-muted-foreground bg-muted/60 px-1.5 py-0.5 rounded">
                          #{t}
                        </span>
                      ))}
                      {(p.tags ?? []).length > 4 && (
                        <span className="text-[10px] text-muted-foreground">
                          +{(p.tags ?? []).length - 4}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right Action Buttons */}
                <div className="flex items-center gap-1.5 shrink-0 self-end md:self-start pt-2 md:pt-0 border-t md:border-t-0 w-full md:w-auto justify-end">
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-8 text-xs gap-1"
                    onClick={() => window.open(`/bank-prompt/${p.id}`, '_blank')}
                    title="Buka Preview Publik"
                  >
                    <Eye className="w-3.5 h-3.5" /> Preview
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-8 text-xs gap-1"
                    onClick={() => openEdit(p)}
                    title="Edit Prompt"
                  >
                    <Pencil className="w-3.5 h-3.5" /> Edit
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8 text-destructive hover:bg-destructive/10"
                    onClick={() => setDeleteItem(p)}
                    title="Hapus Prompt"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Dialog Form Tambah / Edit Prompt */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editItem ? 'Edit Prompt' : 'Tambah Prompt'}</DialogTitle>
            <DialogDescription>
              {editItem ? 'Perbarui informasi prompt AI.' : 'Lengkapi instruksi dan konfigurasi template prompt baru.'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div>
              <Label>Judul Prompt *</Label>
              <Input value={title} onChange={e => setTitle(e.target.value)} placeholder="Contoh: Generator Analisis Silabus SMK" />
            </div>
            <div>
              <Label>Deskripsi Ringkas (opsional)</Label>
              <Input value={description} onChange={e => setDescription(e.target.value)} placeholder="Keterangan singkat fungsi prompt ini..." />
            </div>
            <div>
              <Label>Konten Prompt Utama * (fallback jika tidak ada sections)</Label>
              <Textarea
                value={content}
                onChange={e => setContent(e.target.value)}
                className="min-h-[120px] font-mono text-sm leading-relaxed"
                placeholder="Tuliskan teks instruksi prompt di sini..."
              />
            </div>

            {/* Prompt Sections */}
            <div className="space-y-3 bg-muted/20 border rounded-xl p-3.5">
              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-sm font-semibold">Prompt Sections (Multi-Tahap / Multi-Variasi)</Label>
                  <p className="text-xs text-muted-foreground">Gunakan jika prompt memiliki beberapa bagian atau langkah bertahap.</p>
                </div>
                <Button type="button" size="sm" variant="outline" onClick={addSection} className="gap-1 h-8 text-xs">
                  <Plus className="w-3.5 h-3.5" /> Tambah Section
                </Button>
              </div>

              {sections.length === 0 && (
                <p className="text-xs text-muted-foreground/80 italic">
                  Belum ada section tambahan. Prompt utama di atas yang akan digunakan secara penuh.
                </p>
              )}

              {sections.map((s, idx) => (
                <div key={idx} className="bg-card border rounded-lg p-3 space-y-2 relative shadow-sm">
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="absolute top-2 right-2 h-6 w-6 text-muted-foreground hover:text-destructive"
                    onClick={() => removeSection(idx)}
                  >
                    <X className="w-3.5 h-3.5" />
                  </Button>
                  <div>
                    <Label className="text-xs">Label Section {idx + 1}</Label>
                    <Input
                      value={s.label}
                      onChange={e => updateSection(idx, 'label', e.target.value)}
                      placeholder="Contoh: Langkah 1 - Analisis Kebutuhan"
                      className="h-8 text-xs"
                    />
                  </div>
                  <div>
                    <Label className="text-xs">Konten Section {idx + 1}</Label>
                    <Textarea
                      value={s.text}
                      onChange={e => updateSection(idx, 'text', e.target.value)}
                      className="min-h-[80px] font-mono text-xs"
                      placeholder="Instruksi spesifik langkah ini..."
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label>Kategori</Label>
                <Select value={categoryId} onValueChange={setCategoryId}>
                  <SelectTrigger><SelectValue placeholder="Pilih kategori" /></SelectTrigger>
                  <SelectContent>
                    {(categories ?? []).map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Level Akses Membership</Label>
                <Select value={accessTier} onValueChange={(v) => setAccessTier(v as any)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {ADMIN_TIER_OPTIONS.map(o => (
                      <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label>Status Publikasi</Label>
                <Select value={status} onValueChange={setStatus}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="published">Published</SelectItem>
                    <SelectItem value="draft">Draft</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Tags (pisahkan koma)</Label>
                <Input value={tagsStr} onChange={e => setTagsStr(e.target.value)} placeholder="Gemini, Image, SMK, Guru" />
              </div>
            </div>

            <div>
              <Label>Gambar Cover / Banner (opsional)</Label>
              {imageUrl && (
                <div className="relative w-full h-32 rounded-lg overflow-hidden border mb-2 group">
                  <img src={imageUrl} alt="Preview" className="w-full h-full object-cover" />
                  <Button
                    type="button"
                    variant="destructive"
                    size="icon"
                    className="absolute top-2 right-2 h-7 w-7 opacity-90 hover:opacity-100"
                    onClick={() => setImageUrl('')}
                  >
                    <X className="w-3.5 h-3.5" />
                  </Button>
                </div>
              )}
              <Input type="file" accept="image/*" onChange={handleImageUpload} disabled={uploading} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label>Tipe Media Preview</Label>
                <Select value={previewType} onValueChange={setPreviewType}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="image">Image (Lightbox)</SelectItem>
                    <SelectItem value="video">Video (YouTube/Embed)</SelectItem>
                    <SelectItem value="website">Website (External Link)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {(previewType === 'video' || previewType === 'website') && (
                <div>
                  <Label>Preview URL {previewType === 'video' ? '(YouTube URL)' : '(Website URL)'}</Label>
                  <Input value={previewUrl} onChange={e => setPreviewUrl(e.target.value)} placeholder="https://..." />
                </div>
              )}
            </div>
          </div>
          <DialogFooter className="pt-2">
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Batal</Button>
            <Button onClick={handleSave} disabled={!title.trim() || !content.trim() || createPrompt.isPending || updatePrompt.isPending}>
              {(createPrompt.isPending || updatePrompt.isPending) ? 'Menyimpan...' : 'Simpan Prompt'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Prompt AlertDialog */}
      <AlertDialog open={!!deleteItem} onOpenChange={() => setDeleteItem(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Prompt?</AlertDialogTitle>
            <AlertDialogDescription>
              Apakah Anda yakin ingin menghapus prompt <strong>"{deleteItem?.title}"</strong>?
              Tindakan ini tidak dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              disabled={deletePrompt.isPending}
            >
              {deletePrompt.isPending ? 'Menghapus...' : 'Hapus Prompt'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

// ---- Main Admin Page ----
const AdminPrompts = () => {
  const { isAdmin, isLoading } = useAdmin();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isLoading && !isAdmin) navigate('/admin/login');
  }, [isAdmin, isLoading, navigate]);

  if (isLoading) return <AdminLayout title="Bank Prompt"><div className="p-6">Loading...</div></AdminLayout>;

  return (
    <AdminLayout title="Bank Prompt">
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-5">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-primary/10 text-primary">
                <BookOpen className="w-5 h-5" />
              </div>
              <h1 className="text-xl md:text-2xl font-bold tracking-tight">Bank Prompt</h1>
            </div>
            <p className="text-xs md:text-sm text-muted-foreground">
              Kelola kumpulan template prompt AI, kategori, instruksi bertahap (multi-section), dan level akses membership.
            </p>
          </div>
        </div>

        <Tabs defaultValue="prompts" className="space-y-4">
          <TabsList className="bg-muted/60 p-1">
            <TabsTrigger value="prompts" className="gap-2 text-xs md:text-sm">
              <BookOpen className="w-4 h-4" /> Prompts
            </TabsTrigger>
            <TabsTrigger value="categories" className="gap-2 text-xs md:text-sm">
              <Layers className="w-4 h-4" /> Kategori
            </TabsTrigger>
          </TabsList>
          <TabsContent value="prompts"><PromptsTab /></TabsContent>
          <TabsContent value="categories"><CategoriesTab /></TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
};

export default AdminPrompts;
