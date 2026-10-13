import { useState, useEffect, useMemo, useRef } from 'react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { useAdmin } from '@/hooks/useAdmin';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Plus, Pencil, Trash2, Search, Bot, Eye, Sparkles, X, ExternalLink, ShieldCheck, Loader2, Upload, Download, FileText } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useAiSkillCategories } from '@/hooks/useAiSkills';
import {
  useAllAiSkills, useCreateAiSkill, useUpdateAiSkill, useDeleteAiSkill,
  type AiSkill,
} from '@/hooks/useAiSkills';
import { SEGMENT_LABELS, type AutoPromptSegment } from '@/hooks/useAutoPromptTopics';
import type { AccessTier } from '@/lib/promptAccess';
import { downloadMarkdownSkill } from '@/lib/markdownDownload';
import { validateFileUpload } from '@/lib/fileValidation';

const SEGMENTS: AutoPromptSegment[] = ['guru', 'content_creator', 'digital_product_creator'];
const ACCESS_TIERS: AccessTier[] = ['public', 'free', 'premium', 'vip'];

const AdminAiSkills = () => {
  const { isAdmin, isLoading: authLoading } = useAdmin();
  const navigate = useNavigate();
  const { data: skills, isLoading } = useAllAiSkills();
  const { data: categories } = useAiSkillCategories();
  const createMut = useCreateAiSkill();
  const updateMut = useUpdateAiSkill();
  const deleteMut = useDeleteAiSkill();
  const { toast } = useToast();

  useEffect(() => {
    if (!authLoading && !isAdmin) navigate('/admin/login');
  }, [isAdmin, authLoading, navigate]);

  // Dialog & Modal State
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editItem, setEditItem] = useState<AiSkill | null>(null);
  const [deleteItem, setDeleteItem] = useState<AiSkill | null>(null);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedSegment, setSelectedSegment] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');

  // Form State
  const [title, setTitle] = useState('');
  const [useCase, setUseCase] = useState('');
  const [description, setDescription] = useState('');
  const [skillContent, setSkillContent] = useState('');
  const [url, setUrl] = useState('');
  const [categoryId, setCategoryId] = useState<string>('');
  const [segment, setSegment] = useState<string>('none');
  const [tagsStr, setTagsStr] = useState('');
  const [status, setStatus] = useState('published');
  const [imageUrl, setImageUrl] = useState('');
  const [accessTier, setAccessTier] = useState<AccessTier>('public');
  const [uploading, setUploading] = useState(false);
  const mdFileInputRef = useRef<HTMLInputElement>(null);
  const [isDraggingMd, setIsDraggingMd] = useState(false);

  const resetForm = () => {
    setTitle(''); setUseCase(''); setDescription(''); setSkillContent(''); setUrl('');
    setCategoryId(''); setSegment('none'); setTagsStr(''); setStatus('published'); setImageUrl(''); setAccessTier('public');
  };

  const handleMdFile = (file: File) => {
    if (!file) return;
    const isMd =
      file.name.endsWith('.md') ||
      file.name.endsWith('.markdown') ||
      file.type.includes('markdown') ||
      file.type.includes('text');

    if (!isMd) {
      toast({
        title: 'Format tidak didukung',
        description: 'Mohon upload file dengan ekstensi .md atau .markdown',
        variant: 'destructive',
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = (e.target?.result as string) || '';
      if (!content.trim()) {
        toast({
          title: 'File kosong',
          description: 'File yang diunggah tidak memiliki teks/konten.',
          variant: 'destructive',
        });
        return;
      }

      setSkillContent(content);

      // Smart auto-detect Title if empty
      if (!title.trim()) {
        const h1Match = content.match(/^#\s+(.+)$/m);
        if (h1Match && h1Match[1]) {
          setTitle(h1Match[1].trim());
        } else {
          const nameMatch = content.match(/^name:\s*(.+)$/m);
          if (nameMatch && nameMatch[1]) {
            const cleanName = nameMatch[1].trim().replace(/^["']|["']$/g, '');
            const formatted = cleanName
              .split(/[-_]+/)
              .map(w => w.charAt(0).toUpperCase() + w.slice(1))
              .join(' ');
            setTitle(formatted);
          } else {
            const fallback = file.name.replace(/\.[^/.]+$/, "");
            setTitle(fallback);
          }
        }
      }

      // Smart auto-detect ringkasan kartu (description) if empty
      if (!description.trim()) {
        const descMatch = content.match(/description:\s*(?:>-\s*|\s*)([^\r\n]+(?:\r?\n\s+[^\r\n]+)*)/);
        if (descMatch && descMatch[1]) {
          const cleanDesc = descMatch[1]
            .split(/\r?\n/)
            .map(l => l.trim())
            .join(' ')
            .trim();
          if (cleanDesc) {
            setDescription(cleanDesc.slice(0, 160));
          }
        }
      }

      toast({
        title: 'File .md berhasil diunggah',
        description: `${file.name} (${(file.size / 1024).toFixed(1)} KB) berhasil dimuat ke editor.`,
      });
    };

    reader.onerror = () => {
      toast({
        title: 'Gagal membaca file',
        description: 'Terjadi kesalahan saat membaca file markdown.',
        variant: 'destructive',
      });
    };

    reader.readAsText(file, 'UTF-8');
  };

  const openNew = () => { resetForm(); setEditItem(null); setDialogOpen(true); };
  const openEdit = (s: AiSkill) => {
    setEditItem(s);
    setTitle(s.title);
    setUseCase(s.use_case ?? '');
    setDescription(s.description ?? '');
    setSkillContent(s.skill_content ?? '');
    setUrl(s.url ?? '');
    setCategoryId(s.skill_category_id ?? '');
    setSegment(s.segment ?? 'none');
    setTagsStr((s.tags ?? []).join(', '));
    setStatus(s.status);
    setImageUrl(s.image_url ?? '');
    setAccessTier(s.access_tier ?? 'public');
    setDialogOpen(true);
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
    const path = `ai-skills/${crypto.randomUUID()}.${ext}`;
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
      use_case: useCase.trim() || null,
      description: description.trim() || null,
      skill_content: skillContent.trim() || null,
      url: url.trim() || null,
      skill_category_id: categoryId || null,
      segment: segment === 'none' ? null : segment,
      tags, status,
      image_url: imageUrl || null,
      access_tier: accessTier,
    };
    try {
      if (editItem) await updateMut.mutateAsync({ id: editItem.id, ...payload });
      else await createMut.mutateAsync(payload);
      setDialogOpen(false);
      toast({ title: 'Berhasil disimpan' });
    } catch (e: any) { toast({ title: 'Error', description: e.message, variant: 'destructive' }); }
  };

  const handleDelete = async () => {
    if (!deleteItem) return;
    try {
      await deleteMut.mutateAsync(deleteItem.id);
      toast({ title: 'Skill berhasil dihapus' });
      setDeleteItem(null);
    } catch (e: any) { toast({ title: 'Error', description: e.message, variant: 'destructive' }); }
  };

  // Filtered skills
  const filteredSkills = useMemo(() => {
    if (!skills) return [];
    return skills.filter(item => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = item.title.toLowerCase().includes(q);
        const matchUseCase = (item.use_case || '').toLowerCase().includes(q);
        const matchDesc = (item.description || '').toLowerCase().includes(q);
        const matchTags = (item.tags || []).some(t => t.toLowerCase().includes(q));
        if (!matchTitle && !matchUseCase && !matchDesc && !matchTags) return false;
      }
      if (selectedCategory !== 'all') {
        if (item.skill_category_id !== selectedCategory) return false;
      }
      if (selectedSegment !== 'all') {
        if (item.segment !== selectedSegment) return false;
      }
      if (selectedStatus !== 'all') {
        if (item.status !== selectedStatus) return false;
      }
      return true;
    });
  }, [skills, searchQuery, selectedCategory, selectedSegment, selectedStatus]);

  const hasActiveFilters = searchQuery.trim() !== '' || selectedCategory !== 'all' || selectedSegment !== 'all' || selectedStatus !== 'all';

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setSelectedSegment('all');
    setSelectedStatus('all');
  };

  if (authLoading) return <AdminLayout title="AI Skills"><div className="p-6">Loading...</div></AdminLayout>;

  return (
    <AdminLayout title="AI Skills">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-5">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-primary/10 text-primary">
                <Bot className="w-5 h-5" />
              </div>
              <h1 className="text-xl md:text-2xl font-bold tracking-tight">AI Skills</h1>
              <Badge variant="secondary" className="font-semibold text-xs px-2.5 py-0.5">
                {skills?.length || 0} Items
              </Badge>
            </div>
            <p className="text-xs md:text-sm text-muted-foreground">
              Kelola koleksi AI Skills.
            </p>
          </div>
          <Button onClick={openNew} className="gap-2 shrink-0 self-start sm:self-auto shadow-sm">
            <Plus className="w-4 h-4" /> Tambah Skill
          </Button>
        </div>

        <div className="bg-card border rounded-xl p-3.5 md:p-4 shadow-sm space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Cari judul, use-case, tags..."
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

            <Select value={selectedSegment} onValueChange={setSelectedSegment}>
              <SelectTrigger className="h-9 text-sm">
                <SelectValue placeholder="Segmen" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Segmen</SelectItem>
                {SEGMENTS.map(s => (
                  <SelectItem key={s} value={s}>{SEGMENT_LABELS[s]}</SelectItem>
                ))}
              </SelectContent>
            </Select>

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

          {hasActiveFilters && (
            <div className="flex items-center justify-between pt-1 border-t text-xs text-muted-foreground">
              <span>Menampilkan {filteredSkills.length} dari {skills?.length || 0} skill</span>
              <Button variant="ghost" size="sm" onClick={resetFilters} className="h-6 px-2 text-xs text-primary gap-1">
                <X className="w-3 h-3" /> Reset Filter
              </Button>
            </div>
          )}
        </div>

        {isLoading ? (
          <div className="py-12 text-center text-sm text-muted-foreground flex flex-col items-center gap-2">
            <Loader2 className="w-6 h-6 animate-spin text-primary" />
            <span>Memuat data AI Skills...</span>
          </div>
        ) : filteredSkills.length === 0 ? (
          <div className="border border-dashed rounded-xl p-10 text-center space-y-3 bg-muted/20">
            <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mx-auto text-muted-foreground">
              <Bot className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <p className="font-semibold text-base">Tidak ada AI Skill ditemukan</p>
              <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                {hasActiveFilters ? 'Coba ubah kata kunci atau reset filter pencarian Anda.' : 'Belum ada data AI Skill yang dibuat.'}
              </p>
            </div>
            {hasActiveFilters ? (
              <Button variant="outline" size="sm" onClick={resetFilters}>Reset Filter</Button>
            ) : (
              <Button size="sm" onClick={openNew} className="gap-1.5"><Plus className="w-4 h-4" /> Tambah Skill Pertama</Button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredSkills.map((s, idx) => (
              <div
                key={s.id}
                className="bg-card border rounded-xl p-4 md:p-5 transition-all hover:border-primary/40 hover:shadow-sm flex flex-col md:flex-row md:items-start justify-between gap-4"
              >
                <div className="flex items-start gap-3.5 flex-1 min-w-0">
                  {s.image_url ? (
                    <div className="w-12 h-12 md:w-14 md:h-14 rounded-lg overflow-hidden border bg-muted shrink-0">
                      <img src={s.image_url} alt={s.title} className="w-full h-full object-cover" />
                    </div>
                  ) : (
                    <div className="w-10 h-10 md:w-11 md:h-11 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0 text-primary font-bold text-xs">
                      #{String(idx + 1).padStart(2, '0')}
                    </div>
                  )}

                  <div className="space-y-2 flex-1 min-w-0">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-semibold text-base text-foreground break-words">{s.title}</h3>
                        {s.url && (
                          <Badge variant="outline" className="text-[10px] gap-1">
                            <ExternalLink className="w-3 h-3" /> External Link
                          </Badge>
                        )}
                      </div>
                      {(s.use_case || s.description) && (
                        <p className="text-xs md:text-sm text-muted-foreground line-clamp-2 leading-relaxed">
                          {s.use_case || s.description}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-1.5 items-center pt-1">
                      <span className={`inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-md border ${
                        s.status === 'published'
                          ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
                          : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${s.status === 'published' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                        {s.status === 'published' ? 'Published' : 'Draft'}
                      </span>
                      
                      <Badge variant="secondary" className="text-[11px] font-normal capitalize">
                        {s.access_tier} Tier
                      </Badge>

                      {s.ai_skill_categories && (
                        <Badge variant="secondary" className="text-[11px] font-normal">
                          {s.ai_skill_categories.name}
                        </Badge>
                      )}

                      {s.segment && (
                        <Badge variant="outline" className="text-[11px] bg-blue-500/5 text-blue-600 dark:text-blue-400 border-blue-500/20">
                          {SEGMENT_LABELS[s.segment as AutoPromptSegment] ?? s.segment}
                        </Badge>
                      )}

                      {s.is_auto_generated && (
                        <Badge variant="outline" className="text-[11px] bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/30 flex items-center gap-1">
                          <Sparkles className="w-3 h-3" /> AI
                        </Badge>
                      )}

                      {(s.tags ?? []).slice(0, 4).map(t => (
                        <span key={t} className="text-[10px] text-muted-foreground bg-muted/60 px-1.5 py-0.5 rounded">
                          #{t}
                        </span>
                      ))}
                      {(s.tags ?? []).length > 4 && (
                        <span className="text-[10px] text-muted-foreground">
                          +{(s.tags ?? []).length - 4}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0 self-end md:self-start pt-2 md:pt-0 border-t md:border-t-0 w-full md:w-auto justify-end">
                  {s.skill_content && (
                    <>
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-8 text-xs gap-1"
                        onClick={() => window.open(`/ai-skill/${s.id}`, '_blank')}
                        title="Buka Preview Skill"
                      >
                        <Eye className="w-3.5 h-3.5" /> Skill
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-8 text-xs gap-1 text-muted-foreground hover:text-foreground"
                        onClick={() => {
                          const fn = downloadMarkdownSkill(s.title, s.skill_content || '');
                          toast({ title: 'Download Dimulai', description: `File ${fn} berhasil diunduh.` });
                        }}
                        title="Download File .md"
                      >
                        <Download className="w-3.5 h-3.5" /> .md
                      </Button>
                    </>
                  )}
                  {s.url && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-8 text-xs gap-1"
                      onClick={() => window.open(s.url ?? '', '_blank')}
                      title="Buka Link CustomGPT"
                    >
                      <ExternalLink className="w-3.5 h-3.5" /> GPT
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-8 text-xs gap-1"
                    onClick={() => openEdit(s)}
                    title="Edit Skill"
                  >
                    <Pencil className="w-3.5 h-3.5" /> Edit
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8 text-destructive hover:bg-destructive/10"
                    onClick={() => setDeleteItem(s)}
                    title="Hapus Skill"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editItem ? 'Edit AI Skill' : 'Tambah AI Skill'}</DialogTitle>
              <DialogDescription>
                {editItem ? 'Perbarui informasi dan instruksi AI Skill.' : 'Lengkapi instruksi sistem dan metadata AI Skill baru.'}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 pt-2">
              <div>
                <Label>Judul *</Label>
                <Input value={title} onChange={e => setTitle(e.target.value)} placeholder="Contoh: Rancang Modul Ajar Kurikulum Merdeka Praktis" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>Tingkat Akses (Tier)</Label>
                  <Select value={accessTier} onValueChange={(v) => setAccessTier(v as AccessTier)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {ACCESS_TIERS.map(tier => (
                        <SelectItem key={tier} value={tier}>{tier.toUpperCase()}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Status Publikasi</Label>
                  <Select value={status} onValueChange={setStatus}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="published">Published (Tampil di publik)</SelectItem>
                      <SelectItem value="draft">Draft (Disembunyikan)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="hidden">
                <Label>Link URL / CustomGPT (opsional)</Label>
                <Input value={url} onChange={e => setUrl(e.target.value)} placeholder="https://chatgpt.com/g/..." />
                <p className="text-xs text-muted-foreground mt-1">Isi jika item ini adalah link menuju platform AI eksternal seperti ChatGPT.</p>
              </div>
              <div>
                <div className="flex items-center justify-between mb-1.5 flex-wrap gap-2">
                  <Label htmlFor="skill-content" className="flex items-center gap-1.5 font-medium">
                    <FileText className="w-4 h-4 text-primary" />
                    Skill Content (Markdown System Prompt) *
                  </Label>
                  <div className="flex items-center gap-2">
                    <input
                      type="file"
                      ref={mdFileInputRef}
                      accept=".md,.markdown,text/markdown,text/plain"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleMdFile(file);
                        e.target.value = '';
                      }}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => mdFileInputRef.current?.click()}
                      className="h-7 px-2.5 text-xs gap-1.5 border-dashed border-primary/50 text-primary hover:bg-primary/10 hover:border-primary transition-colors"
                      title="Pilih file .md dari komputer Anda"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      Upload File .md
                    </Button>
                    {skillContent && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          const fn = downloadMarkdownSkill(title, skillContent);
                          toast({ title: 'Download Dimulai', description: `File ${fn} berhasil diunduh.` });
                        }}
                        className="h-7 px-2 text-xs gap-1 text-muted-foreground hover:text-foreground"
                        title="Download konten ini sebagai file .md"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Download .md
                      </Button>
                    )}
                  </div>
                </div>

                <div
                  className={`relative rounded-md transition-all ${
                    isDraggingMd ? 'ring-2 ring-primary ring-offset-2 bg-primary/5' : ''
                  }`}
                  onDragOver={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setIsDraggingMd(true);
                  }}
                  onDragLeave={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setIsDraggingMd(false);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setIsDraggingMd(false);
                    const file = e.dataTransfer.files?.[0];
                    if (file) handleMdFile(file);
                  }}
                >
                  <Textarea
                    id="skill-content"
                    value={skillContent}
                    onChange={e => setSkillContent(e.target.value)}
                    className="min-h-[240px] font-mono text-sm leading-relaxed"
                    placeholder="---&#10;name: rancang-modul-ajar-kurikulum-merdeka&#10;description: >-&#10;  Gunakan skill ini setiap kali...&#10;---&#10;&#10;# Petunjuk Penggunaan..."
                  />
                  {isDraggingMd && (
                    <div className="absolute inset-0 bg-background/90 backdrop-blur-sm border-2 border-dashed border-primary rounded-md flex flex-col items-center justify-center pointer-events-none z-10">
                      <Upload className="w-8 h-8 text-primary animate-bounce mb-2" />
                      <p className="text-sm font-semibold text-primary">Lepaskan file .md di sini untuk memuat</p>
                    </div>
                  )}
                </div>
                <div className="flex items-center justify-between text-xs text-muted-foreground mt-1.5 flex-wrap gap-1">
                  <span>Instruksi sistem format Markdown (bisa ketik manual atau upload file .md). Wajib frontmatter YAML 'name' & 'description'.</span>
                  {skillContent && (
                    <span className="font-mono text-[11px] text-muted-foreground/80">
                      {skillContent.length.toLocaleString('id-ID')} karakter
                    </span>
                  )}
                </div>
              </div>
              <div>
                <Label>Use Case / Kasus Penggunaan (opsional)</Label>
                <Input value={useCase} onChange={e => setUseCase(e.target.value)} placeholder="Contoh: Cocok kalau guru ingin menyusun modul ajar berdiferensiasi secara cepat" />
              </div>
              <div>
                <Label>Ringkasan Kartu (opsional, maks 160 karakter)</Label>
                <Input value={description} onChange={e => setDescription(e.target.value)} placeholder="Ringkasan ringkas dan menarik untuk ditampilkan pada kartu katalog..." />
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
                  <Label>Segment Audiens (opsional)</Label>
                  <Select value={segment} onValueChange={setSegment}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">— Tidak ditentukan —</SelectItem>
                      {SEGMENTS.map(s => <SelectItem key={s} value={s}>{SEGMENT_LABELS[s]}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <Label>Tags (pisahkan koma)</Label>
                <Input value={tagsStr} onChange={e => setTagsStr(e.target.value)} placeholder="claude, system prompt, lead magnet" />
              </div>
              <div>
                <Label>Gambar Cover (opsional)</Label>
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
            </div>
            <DialogFooter className="pt-2">
              <Button variant="outline" onClick={() => setDialogOpen(false)}>Batal</Button>
              <Button onClick={handleSave} disabled={!title.trim() || createMut.isPending || updateMut.isPending}>
                {(createMut.isPending || updateMut.isPending) ? 'Menyimpan...' : 'Simpan AI Skill'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <AlertDialog open={!!deleteItem} onOpenChange={() => setDeleteItem(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Hapus AI Skill?</AlertDialogTitle>
              <AlertDialogDescription>
                Apakah Anda yakin ingin menghapus skill <strong>"{deleteItem?.title}"</strong>?
                Tindakan ini tidak dapat dibatalkan.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Batal</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleDelete}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                disabled={deleteMut.isPending}
              >
                {deleteMut.isPending ? 'Menghapus...' : 'Hapus Skill'}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </AdminLayout>
  );
};

export default AdminAiSkills;
