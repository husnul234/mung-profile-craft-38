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
import { Plus, Pencil, Trash2, Search, Bot, Eye, Sparkles, X, ExternalLink, ShieldCheck, Loader2, Upload, Download, FileText, Link2, DownloadCloud, DollarSign, Image, Video, Gift, Users, Star, ShoppingCart, ChevronDown, ChevronUp } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useAiSkillCategories } from '@/hooks/useAiSkills';
import {
  useAllAiSkills, useCreateAiSkill, useUpdateAiSkill, useDeleteAiSkill,
  slugifySkill,
  type AiSkill,
} from '@/hooks/useAiSkills';
import { SEGMENT_LABELS, type AutoPromptSegment } from '@/hooks/useAutoPromptTopics';
import type { AccessTier } from '@/lib/promptAccess';
import { downloadMarkdownSkill } from '@/lib/markdownDownload';
import { validateFileUpload } from '@/lib/fileValidation';

const SEGMENTS: AutoPromptSegment[] = ['guru', 'content_creator', 'digital_product_creator'];
const ACCESS_TIERS: AccessTier[] = ['public', 'free', 'premium', 'vip', 'paid'];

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
  const [slug, setSlug] = useState('');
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
  const urlInputRef = useRef<HTMLInputElement>(null);
  const [isDraggingMd, setIsDraggingMd] = useState(false);
  const [isFetchingUrl, setIsFetchingUrl] = useState(false);
  const [showSkillContent, setShowSkillContent] = useState(true);

  // Paid Skill Form State
  const [price, setPrice] = useState('');
  const [originalPrice, setOriginalPrice] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [tagline, setTagline] = useState('');
  const [longDescription, setLongDescription] = useState('');
  const [forWhomStr, setForWhomStr] = useState('');
  const [whatYouGetStr, setWhatYouGetStr] = useState('');
  const [howToUse, setHowToUse] = useState('');
  const [bonusFileUrl, setBonusFileUrl] = useState('');
  const [galleryImages, setGalleryImages] = useState<string[]>([]);
  const [uploadingGallery, setUploadingGallery] = useState(false);

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!slug || slug === slugifySkill(title)) {
      setSlug(slugifySkill(val));
    }
  };

  const resetForm = () => {
    setTitle(''); setSlug(''); setUseCase(''); setDescription(''); setSkillContent(''); setUrl('');
    setCategoryId(''); setSegment('none'); setTagsStr(''); setStatus('published'); setImageUrl(''); setAccessTier('public');
    setShowSkillContent(true);
    // Reset paid fields
    setPrice(''); setOriginalPrice(''); setVideoUrl(''); setTagline(''); setLongDescription('');
    setForWhomStr(''); setWhatYouGetStr(''); setHowToUse(''); setBonusFileUrl(''); setGalleryImages([]);
  };

  const applyMarkdownContent = (content: string, sourceName?: string) => {
    if (!content.trim()) {
      toast({
        title: 'Konten kosong',
        description: 'File atau link yang dimuat tidak memiliki teks/konten.',
        variant: 'destructive',
      });
      return false;
    }

    setSkillContent(content);

    // Smart auto-detect Title if empty
    if (!title.trim()) {
      const h1Match = content.match(/^#\s+(.+)$/m);
      if (h1Match && h1Match[1]) {
        const detected = h1Match[1].trim();
        setTitle(detected);
        if (!slug) setSlug(slugifySkill(detected));
      } else {
        const nameMatch = content.match(/^name:\s*(.+)$/m);
        if (nameMatch && nameMatch[1]) {
          const cleanName = nameMatch[1].trim().replace(/^["']|["']$/g, '');
          const formatted = cleanName
            .split(/[-_]+/)
            .map(w => w.charAt(0).toUpperCase() + w.slice(1))
            .join(' ');
          setTitle(formatted);
          if (!slug) setSlug(slugifySkill(formatted));
        } else if (sourceName) {
          const fallback = sourceName.replace(/\.[^/.]+$/, "");
          setTitle(fallback);
          if (!slug) setSlug(slugifySkill(fallback));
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

    return true;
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
      const ok = applyMarkdownContent(content, file.name);
      if (ok) {
        toast({
          title: 'File .md berhasil diunggah',
          description: `${file.name} (${(file.size / 1024).toFixed(1)} KB) berhasil dimuat ke editor.`,
        });
      }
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

  const normalizeMarkdownUrl = (rawUrl: string): string => {
    let clean = rawUrl.trim();
    // GitHub blob -> raw: https://github.com/user/repo/blob/branch/file.md -> https://raw.githubusercontent.com/user/repo/branch/file.md
    const ghBlobRegex = /^https?:\/\/github\.com\/([^/]+)\/([^/]+)\/blob\/([^/]+)\/(.+)$/i;
    if (ghBlobRegex.test(clean)) {
      return clean.replace(ghBlobRegex, 'https://raw.githubusercontent.com/$1/$2/$3/$4');
    }
    // GitHub gist -> raw
    const gistRegex = /^https?:\/\/gist\.github\.com\/([^/]+)\/([a-f0-9]+)(\/.*)?$/i;
    if (gistRegex.test(clean) && !clean.includes('/raw')) {
      return clean.replace(gistRegex, 'https://gist.githubusercontent.com/$1/$2/raw');
    }
    // GitLab blob -> raw
    const gitlabRegex = /^https?:\/\/gitlab\.com\/([^/]+)\/([^/]+)\/-\/blob\/([^/]+)\/(.+)$/i;
    if (gitlabRegex.test(clean)) {
      return clean.replace(gitlabRegex, 'https://gitlab.com/$1/$2/-/raw/$3/$4');
    }
    return clean;
  };

  const handleFetchFromUrl = async (targetUrl?: string) => {
    const rawUrl = (targetUrl || url).trim();
    if (!rawUrl) {
      toast({
        title: 'URL belum diisi',
        description: 'Silakan masukkan link URL terlebih dahulu.',
        variant: 'destructive',
      });
      return;
    }

    if (!/^https?:\/\//i.test(rawUrl)) {
      toast({
        title: 'Format URL tidak valid',
        description: 'URL harus diawali dengan http:// atau https://',
        variant: 'destructive',
      });
      return;
    }

    setIsFetchingUrl(true);
    const fetchUrl = normalizeMarkdownUrl(rawUrl);

    try {
      const res = await fetch(fetchUrl);
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}: ${res.statusText || 'Gagal memuat'}`);
      }
      const text = await res.text();

      // Check if response is HTML webpage instead of markdown/text
      if (text.trim().startsWith('<!DOCTYPE') || (text.includes('<html') && text.includes('</html>'))) {
        toast({
          title: 'Format file tidak sesuai',
          description: 'Link tersebut mengarah ke halaman web (HTML). Pastikan link mengarah ke file teks/markdown langsung (misal: Raw GitHub atau Gist).',
          variant: 'destructive',
        });
        return;
      }

      // Extract filename from URL as fallback title
      const urlPath = rawUrl.split('?')[0].split('#')[0];
      const filename = urlPath.substring(urlPath.lastIndexOf('/') + 1) || 'skill';

      const ok = applyMarkdownContent(text, filename);
      if (ok) {
        setUrl(rawUrl);
        toast({
          title: 'Konten berhasil diambil dari link!',
          description: `${text.length.toLocaleString('id-ID')} karakter berhasil dimuat ke editor.`,
        });
      }
    } catch (err: any) {
      toast({
        title: 'Gagal mengambil konten dari link',
        description: err.message || 'Pastikan link bersifat publik dan mengizinkan CORS (contoh: raw.githubusercontent.com). Anda tetap dapat menyimpan link ini sebagai tautan eksternal.',
        variant: 'destructive',
      });
    } finally {
      setIsFetchingUrl(false);
    }
  };

  const openNew = () => { resetForm(); setEditItem(null); setDialogOpen(true); };
  const openEdit = (s: AiSkill) => {
    setEditItem(s);
    setTitle(s.title);
    setSlug(s.slug ?? slugifySkill(s.title));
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
    // Paid fields
    setPrice(s.price != null ? String(s.price) : '');
    setOriginalPrice(s.original_price != null ? String(s.original_price) : '');
    setVideoUrl(s.video_url ?? '');
    setTagline(s.tagline ?? '');
    setLongDescription(s.long_description ?? '');
    setForWhomStr((s.for_whom ?? []).join('\n'));
    setWhatYouGetStr((s.what_you_get ?? []).join('\n'));
    setHowToUse(s.how_to_use ?? '');
    setBonusFileUrl(s.bonus_file_url ?? '');
    setGalleryImages(Array.isArray(s.gallery_images) ? s.gallery_images as string[] : []);
    setShowSkillContent(!s.url || !s.url.trim());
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

  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    setUploadingGallery(true);
    const newUrls: string[] = [];
    for (const file of files) {
      const validation = validateFileUpload(file);
      if (!validation.valid) {
        toast({ title: 'File ditolak', description: `${file.name}: ${validation.error}`, variant: 'destructive' });
        continue;
      }
      const ext = validation.sanitizedFilename.split('.').pop();
      const path = `ai-skills/gallery/${crypto.randomUUID()}.${ext}`;
      const { error } = await supabase.storage.from('prompt-images').upload(path, file);
      if (!error) {
        const { data: urlData } = supabase.storage.from('prompt-images').getPublicUrl(path);
        newUrls.push(urlData.publicUrl);
      }
    }
    setGalleryImages(prev => [...prev, ...newUrls].slice(0, 5));
    setUploadingGallery(false);
    if (newUrls.length > 0) toast({ title: `${newUrls.length} gambar berhasil diupload` });
  };

  const handleSave = async () => {
    if (!title.trim()) {
      toast({ title: 'Judul wajib diisi', variant: 'destructive' });
      return;
    }

    if (!skillContent.trim() && !url.trim()) {
      toast({
        title: 'Konten atau Link wajib diisi',
        description: 'Mohon tulis konten prompt Markdown, upload file .md, atau masukkan link URL.',
        variant: 'destructive',
      });
      return;
    }

    const tags = tagsStr.split(',').map(t => t.trim()).filter(Boolean);
    const finalSlug = slugifySkill(slug.trim() || title.trim());
    const payload: any = {
      title: title.trim(),
      slug: finalSlug,
      use_case: useCase.trim() || null,
      description: description.trim() || null,
      skill_content: skillContent.trim() || null,
      url: url.trim() || null,
      skill_category_id: categoryId || null,
      segment: segment === 'none' ? null : segment,
      tags, status,
      image_url: imageUrl || null,
      access_tier: accessTier,
      // Paid fields
      price: accessTier === 'paid' && price ? Number(price) : null,
      original_price: accessTier === 'paid' && originalPrice ? Number(originalPrice) : null,
      video_url: videoUrl.trim() || null,
      tagline: tagline.trim() || null,
      long_description: longDescription.trim() || null,
      for_whom: forWhomStr.trim() ? forWhomStr.split('\n').map(l => l.trim()).filter(Boolean) : null,
      what_you_get: whatYouGetStr.trim() ? whatYouGetStr.split('\n').map(l => l.trim()).filter(Boolean) : null,
      how_to_use: howToUse.trim() || null,
      bonus_file_url: bonusFileUrl.trim() || null,
      gallery_images: galleryImages.length > 0 ? galleryImages : null,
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

                      {s.access_tier === 'paid' && (
                        <div className="flex items-center gap-1">
                          <Badge className="bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/30 text-[11px] font-bold">
                            Rp {(s.price || 0).toLocaleString('id-ID')}
                          </Badge>
                          {s.original_price && s.original_price > (s.price || 0) && (
                            <span className="text-[10px] text-muted-foreground line-through">
                              Rp {s.original_price.toLocaleString('id-ID')}
                            </span>
                          )}
                        </div>
                      )}

                      {s.video_url && (
                        <Badge variant="outline" className="text-[10px] bg-red-500/10 text-red-500 border-red-500/20 gap-1">
                          <Video className="w-2.5 h-2.5" /> Video Demo
                        </Badge>
                      )}

                      {Array.isArray(s.gallery_images) && (s.gallery_images as string[]).length > 0 && (
                        <Badge variant="outline" className="text-[10px] bg-blue-500/10 text-blue-500 border-blue-500/20 gap-1">
                          <Image className="w-2.5 h-2.5" /> {(s.gallery_images as string[]).length} Foto
                        </Badge>
                      )}

                      {s.bonus_file_url && (
                        <Badge variant="outline" className="text-[10px] bg-emerald-500/10 text-emerald-600 border-emerald-500/20 gap-1">
                          <Gift className="w-2.5 h-2.5" /> File Bonus
                        </Badge>
                      )}

                      {typeof s.total_sales === 'number' && s.total_sales > 0 && (
                        <Badge variant="outline" className="text-[10px] bg-amber-500/10 text-amber-600 border-amber-500/20 gap-1">
                          <Star className="w-2.5 h-2.5 text-amber-500" /> {s.total_sales} Terjual
                        </Badge>
                      )}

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

                      {s.slug && (
                        <span
                          className="text-[10px] font-mono text-muted-foreground bg-muted/60 hover:bg-muted hover:text-foreground px-2 py-0.5 rounded cursor-pointer transition-colors"
                          title="Klik untuk salin URL publik skill"
                          onClick={() => {
                            const fullUrl = `${window.location.origin}/ai-skill/${s.slug}`;
                            navigator.clipboard.writeText(fullUrl);
                            toast({ title: 'Link Disalin', description: fullUrl });
                          }}
                        >
                          🔗 /ai-skill/{s.slug}
                        </span>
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
                        onClick={() => window.open(`/ai-skill/${s.slug || s.id}`, '_blank')}
                        title="Buka Preview Skill"
                      >
                        <Eye className="w-3.5 h-3.5" /> Skill
                      </Button>
                      {s.access_tier === 'paid' && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-8 text-xs gap-1 text-orange-500 border-orange-500/30 hover:bg-orange-500/10"
                          onClick={() => {
                            const checkoutUrl = `${window.location.origin}/checkout?type=skill&id=${s.id}`;
                            navigator.clipboard.writeText(checkoutUrl);
                            toast({ title: 'Link Checkout Disalin', description: checkoutUrl });
                          }}
                          title="Salin Link Checkout Langsung"
                        >
                          <ShoppingCart className="w-3.5 h-3.5" /> Checkout
                        </Button>
                      )}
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
                      title="Buka Link Eksternal / Sumber"
                    >
                      <ExternalLink className="w-3.5 h-3.5" /> Link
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
                <Input value={title} onChange={e => handleTitleChange(e.target.value)} placeholder="Contoh: Rancang Modul Ajar Kurikulum Merdeka Praktis" />
              </div>
              <div className="rounded-lg border bg-muted/30 p-2.5 space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label className="text-xs text-muted-foreground font-medium">URL Slug (Alamat Link Halaman)</Label>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-5 text-[11px] px-1.5 text-primary hover:text-primary/80"
                    onClick={() => setSlug(slugifySkill(title))}
                  >
                    Generate dari Judul
                  </Button>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs text-muted-foreground font-mono select-none">/ai-skill/</span>
                  <Input
                    value={slug}
                    onChange={e => setSlug(slugifySkill(e.target.value))}
                    placeholder="judul-skill"
                    className="h-8 font-mono text-xs bg-background"
                  />
                </div>
                <p className="text-[11px] text-muted-foreground">
                  URL publik: <span className="font-mono text-foreground font-medium">pakhusnul.id/ai-skill/{slug || slugifySkill(title) || 'judul-skill'}</span>
                </p>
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
              {/* Opsi Input Link URL / Sumber Eksternal */}
              <div className="rounded-lg border bg-muted/40 p-3 space-y-2">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <Label htmlFor="skill-url-input" className="text-xs font-semibold flex items-center gap-1.5 text-foreground">
                    <Link2 className="w-3.5 h-3.5 text-primary" />
                    Opsi Link URL / Sumber (Bisa ambil Markdown atau simpan link eksternal)
                  </Label>
                  {url && (
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] text-primary hover:underline flex items-center gap-1 font-medium"
                    >
                      <ExternalLink className="w-3 h-3" /> Tes Buka Link
                    </a>
                  )}
                </div>
                <div className="flex gap-2">
                  <Input
                    id="skill-url-input"
                    ref={urlInputRef}
                    type="url"
                    value={url}
                    onChange={e => setUrl(e.target.value)}
                    placeholder="Contoh: https://raw.githubusercontent.com/.../SKILL.md atau link ChatGPT"
                    className="text-xs h-9 bg-background"
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => handleFetchFromUrl()}
                    disabled={!url.trim() || isFetchingUrl}
                    className="h-9 px-3 text-xs gap-1.5 shrink-0 bg-primary/10 text-primary hover:bg-primary/20 border border-primary/20 font-medium"
                    title="Ambil teks markdown dari URL publik ini ke editor"
                  >
                    {isFetchingUrl ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <DownloadCloud className="w-3.5 h-3.5" />}
                    {isFetchingUrl ? 'Mengambil...' : 'Ambil Markdown'}
                  </Button>
                </div>
                <p className="text-[11px] text-muted-foreground leading-normal">
                  Mendukung link langsung Markdown (GitHub raw/blob, Gist, atau web publik) untuk ditarik ke editor, atau disimpan sebagai tautan ke platform AI eksternal.
                </p>
              </div>

              {/* Notifikasi khusus jika link sudah diisi */}
              {url.trim() && (
                <div className="rounded-lg border border-blue-500/30 bg-blue-500/10 p-3 text-xs text-blue-700 dark:text-blue-300 flex items-start gap-2.5">
                  <Link2 className="w-4 h-4 shrink-0 text-blue-500 mt-0.5" />
                  <div className="space-y-0.5 flex-1">
                    <p className="font-semibold">Skill Tersedia via Link Sumber</p>
                    <p className="text-[11px] leading-relaxed opacity-90">
                      Karena link di atas sudah diisi, pada halaman publik kotak teks konten Markdown di bawah otomatis tidak ditampilkan agar pengunjung tidak bingung dan langsung diarahkan ke Link Akses.
                    </p>
                  </div>
                </div>
              )}

              {/* Skill Content Editor (Bisa di-expand/collapse) */}
              <div className="rounded-lg border bg-card p-3.5 space-y-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <Label htmlFor="skill-content" className="flex items-center gap-1.5 font-medium cursor-pointer" onClick={() => setShowSkillContent(!showSkillContent)}>
                      <FileText className="w-4 h-4 text-primary" />
                      Skill Content (Markdown System Prompt)
                      {!url.trim() && <span className="text-destructive">*</span>}
                    </Label>
                    {url.trim() && (
                      <Badge variant="outline" className="text-[10px] text-muted-foreground">
                        Opsional
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowSkillContent(!showSkillContent)}
                      className="h-7 px-2 text-xs gap-1 text-primary hover:bg-primary/10"
                    >
                      {showSkillContent ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                      <span>{showSkillContent ? 'Ciutkan' : 'Bentangkan'}</span>
                    </Button>
                    {showSkillContent && (
                      <>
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
                          Upload .md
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
                            .md
                          </Button>
                        )}
                      </>
                    )}
                  </div>
                </div>

                {showSkillContent ? (
                  <>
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
                        className="min-h-[220px] resize-y font-mono text-sm leading-relaxed"
                        placeholder="---&#10;name: rancang-modul-ajar-kurikulum-merdeka&#10;description: >-&#10;  Gunakan skill ini setiap kali...&#10;---&#10;&#10;# Petunjuk Penggunaan..."
                      />
                      {isDraggingMd && (
                        <div className="absolute inset-0 bg-background/90 backdrop-blur-sm border-2 border-dashed border-primary rounded-md flex flex-col items-center justify-center pointer-events-none z-10">
                          <Upload className="w-8 h-8 text-primary animate-bounce mb-2" />
                          <p className="text-sm font-semibold text-primary">Lepaskan file .md di sini untuk memuat</p>
                        </div>
                      )}
                    </div>
                    <div className="flex items-center justify-between text-xs text-muted-foreground mt-1 flex-wrap gap-1">
                      <span>Instruksi sistem Markdown (bisa ketik, upload .md, atau drag & drop). Tarik sudut bawah untuk memperbesar area ketik.</span>
                      {skillContent && (
                        <span className="font-mono text-[11px] text-muted-foreground/80">
                          {skillContent.length.toLocaleString('id-ID')} karakter
                        </span>
                      )}
                    </div>
                  </>
                ) : (
                  <p className="text-xs text-muted-foreground italic">
                    Editor konten disembunyikan. Klik "Bentangkan" jika ingin melihat atau mengedit teks instruksi Markdown.
                  </p>
                )}
              </div>

              {/* Use Case (Expandable Textarea) */}
              <div>
                <Label htmlFor="skill-use-case">Use Case / Kasus Penggunaan (opsional, bisa ditarik/expand)</Label>
                <Textarea
                  id="skill-use-case"
                  value={useCase}
                  onChange={e => setUseCase(e.target.value)}
                  placeholder="Contoh: Cocok kalau kamu ingin bikin video animasi penjelasan 'cara kerja sesuatu' untuk YouTube, konten edukasi, atau presentasi..."
                  className="min-h-[80px] resize-y text-sm leading-relaxed mt-1"
                />
              </div>

              {/* Ringkasan Kartu (Expandable Textarea) */}
              <div>
                <Label htmlFor="skill-description">Ringkasan Kartu (opsional, bisa ditarik/expand)</Label>
                <Textarea
                  id="skill-description"
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="Ringkasan ringkas dan menarik untuk ditampilkan pada kartu katalog..."
                  className="min-h-[75px] resize-y text-sm leading-relaxed mt-1"
                />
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

              {/* ══════════ PAID SKILL SECTION ══════════ */}
              {accessTier === 'paid' && (
                <div className="space-y-4 rounded-xl border border-orange-500/30 bg-orange-500/5 p-4">
                  <div className="flex items-center gap-2 text-orange-400 font-semibold text-sm">
                    <DollarSign className="w-4 h-4" /> Pengaturan Skill Berbayar
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label>Harga (Rp) *</Label>
                      <Input type="number" value={price} onChange={e => setPrice(e.target.value)} placeholder="49000" min="0" />
                    </div>
                    <div>
                      <Label>Harga Coret (Rp)</Label>
                      <Input type="number" value={originalPrice} onChange={e => setOriginalPrice(e.target.value)} placeholder="79000" min="0" />
                    </div>
                  </div>

                  <div>
                    <Label>Tagline / Hook (1 kalimat)</Label>
                    <Input value={tagline} onChange={e => setTagline(e.target.value)} placeholder="Skill ini cocok untuk kreator yang ingin..." />
                  </div>

                  <div>
                    <Label>Deskripsi Lengkap (sales page)</Label>
                    <Textarea value={longDescription} onChange={e => setLongDescription(e.target.value)} placeholder="Ceritakan manfaat skill ini secara lebih lengkap..." className="min-h-[80px] text-sm" />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <Label>Cocok untuk siapa? (1 per baris)</Label>
                      <Textarea value={forWhomStr} onChange={e => setForWhomStr(e.target.value)} placeholder={"Guru yang ingin buat modul ajar\nKreator konten edukasi"} className="min-h-[80px] text-sm" />
                    </div>
                    <div>
                      <Label>Yang kamu dapatkan (1 per baris)</Label>
                      <Textarea value={whatYouGetStr} onChange={e => setWhatYouGetStr(e.target.value)} placeholder={"Skill sistem prompt siap pakai\nUpdate gratis"} className="min-h-[80px] text-sm" />
                    </div>
                  </div>

                  <div>
                    <Label>Cara Pakai (opsional)</Label>
                    <Textarea value={howToUse} onChange={e => setHowToUse(e.target.value)} placeholder="Tempel konten ini sebagai System Prompt di Claude..." className="min-h-[60px] text-sm" />
                  </div>

                  <div>
                    <Label>Link Video Demo (YouTube/Vimeo)</Label>
                    <Input value={videoUrl} onChange={e => setVideoUrl(e.target.value)} placeholder="https://youtube.com/watch?v=..." />
                  </div>

                  <div>
                    <Label>URL File Bonus (PDF, ZIP, Notion, dll)</Label>
                    <Input value={bonusFileUrl} onChange={e => setBonusFileUrl(e.target.value)} placeholder="https://drive.google.com/..." />
                  </div>

                  <div>
                    <Label>Galeri Contoh Hasil (maks 5 gambar)</Label>
                    {galleryImages.length > 0 && (
                      <div className="flex gap-2 flex-wrap mb-2">
                        {galleryImages.map((img, i) => (
                          <div key={i} className="relative w-20 h-16 rounded border overflow-hidden group">
                            <img src={img} alt={`gallery-${i}`} className="w-full h-full object-cover" />
                            <button type="button" onClick={() => setGalleryImages(prev => prev.filter((_, idx) => idx !== i))} className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                              <X className="w-4 h-4 text-white" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                    {galleryImages.length < 5 && (
                      <Input type="file" accept="image/*" multiple onChange={handleGalleryUpload} disabled={uploadingGallery} />
                    )}
                    {uploadingGallery && <p className="text-xs text-muted-foreground mt-1">Mengupload gambar...</p>}
                  </div>
                </div>
              )}
              {/* ══════════ END PAID SECTION ══════════ */}

            </div>
            <DialogFooter className="pt-2">
              <Button variant="outline" onClick={() => setDialogOpen(false)}>Batal</Button>
              <Button onClick={handleSave} disabled={!title.trim() || (!skillContent.trim() && !url.trim()) || createMut.isPending || updateMut.isPending}>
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
