import { useEffect, useState, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Plus,
  Edit,
  Trash2,
  ExternalLink,
  Copy,
  CopyPlus,
  Search,
  LayoutGrid,
  List,
  ChevronLeft,
  ChevronRight,
  FileCode,
  FileCode2,
  X,
  Loader2,
  Eye,
} from 'lucide-react';
import { toast } from 'sonner';
import { slugify, type MemberHtmlPage } from '@/hooks/useMemberHtmlPages';
import { isReservedSlug } from '@/lib/reservedSlugs';

const DEFAULT_HTML = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Halaman Baru</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; max-width: 800px; margin: 2rem auto; padding: 1.5rem; line-height: 1.6; }
    h1 { color: #10b981; }
  </style>
</head>
<body>
  <h1>Halo Dunia 👋</h1>
  <p>Ini halaman HTML buatan admin. Silakan paste kode HTML lengkap Anda di editor.</p>
</body>
</html>`;

interface AdminPageRow extends MemberHtmlPage {
  owner_name?: string | null;
  owner_email?: string | null;
}

type StatusFilter = 'all' | 'published' | 'draft';
type SortKey = 'newest' | 'oldest' | 'title' | 'views';
type ViewMode = 'grid' | 'list';

const PAGE_SIZE = 12;
const VIEW_STORAGE_KEY = 'admin:html_pages:view_mode';

export default function AdminHtmlPages() {
  const navigate = useNavigate();
  const [pages, setPages] = useState<AdminPageRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [adminId, setAdminId] = useState<string | null>(null);

  // Filters, search & view mode
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [sort, setSort] = useState<SortKey>('newest');
  const [currentPage, setCurrentPage] = useState(1);
  const [viewMode, setViewMode] = useState<ViewMode>(() => {
    if (typeof window !== 'undefined') {
      return (localStorage.getItem(VIEW_STORAGE_KEY) as ViewMode) || 'grid';
    }
    return 'grid';
  });

  // Action states
  const [createOpen, setCreateOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [creating, setCreating] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<AdminPageRow | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [duplicatingId, setDuplicatingId] = useState<string | null>(null);

  // Save view preference
  useEffect(() => {
    localStorage.setItem(VIEW_STORAGE_KEY, viewMode);
  }, [viewMode]);

  // Reset page to 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter, sort]);

  const fetchPages = useCallback(async () => {
    setLoading(true);
    try {
      const { data: userData } = await supabase.auth.getUser();
      setAdminId(userData.user?.id ?? null);

      const { data, error } = await supabase
        .from('member_html_pages')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        toast.error(`Gagal memuat halaman: ${error.message}`);
        setLoading(false);
        return;
      }

      const rows = (data ?? []) as MemberHtmlPage[];
      const ownerIds = Array.from(new Set(rows.map((r) => r.user_id)));
      let profileMap: Record<string, { name?: string | null }> = {};

      if (ownerIds.length) {
        const { data: profs } = await supabase
          .from('member_profiles')
          .select('user_id, full_name')
          .in('user_id', ownerIds);

        (profs ?? []).forEach((p: any) => {
          profileMap[p.user_id] = { name: p.full_name };
        });
      }

      setPages(
        rows.map((r) => ({
          ...r,
          owner_name: profileMap[r.user_id]?.name ?? (r.user_id === userData.user?.id ? 'Admin (kamu)' : null),
        }))
      );
    } catch (err: any) {
      toast.error('Terjadi kesalahan saat memuat data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPages();
  }, [fetchPages]);

  // Filter & sorting logic
  const counts = useMemo(() => {
    return {
      all: pages.length,
      published: pages.filter((p) => p.is_published).length,
      draft: pages.filter((p) => !p.is_published).length,
    };
  }, [pages]);

  const filteredPages = useMemo(() => {
    const q = search.trim().toLowerCase();
    let rows = pages.filter((p) => {
      const matchQuery =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        (p.owner_name && p.owner_name.toLowerCase().includes(q));

      const matchStatus =
        statusFilter === 'all' ||
        (statusFilter === 'published' ? p.is_published : !p.is_published);

      return matchQuery && matchStatus;
    });

    return [...rows].sort((a, b) => {
      if (sort === 'title') return a.title.localeCompare(b.title, 'id');
      if (sort === 'views') return (b.view_count || 0) - (a.view_count || 0);
      const timeA = new Date(a.updated_at || a.created_at).getTime();
      const timeB = new Date(b.updated_at || b.created_at).getTime();
      return sort === 'oldest' ? timeA - timeB : timeB - timeA;
    });
  }, [pages, search, statusFilter, sort]);

  const totalPages = Math.max(1, Math.ceil(filteredPages.length / PAGE_SIZE));
  const validPage = Math.min(currentPage, totalPages);
  const paginatedPages = useMemo(() => {
    return filteredPages.slice((validPage - 1) * PAGE_SIZE, validPage * PAGE_SIZE);
  }, [filteredPages, validPage]);

  // Create page
  const handleCreate = async () => {
    if (!newTitle.trim() || !adminId) return;
    setCreating(true);
    try {
      let slug = slugify(newTitle);
      if (isReservedSlug(slug)) {
        slug = `${slug}-page`;
      }
      for (let i = 0; i < 5; i++) {
        const testSlug = i === 0 ? slug : `${slug}-${Math.random().toString(36).slice(2, 6)}`;
        if (isReservedSlug(testSlug)) continue;
        const { data: existing } = await supabase
          .from('member_html_pages')
          .select('id')
          .eq('slug', testSlug)
          .maybeSingle();
        if (!existing) {
          slug = testSlug;
          break;
        }
      }

      const { data, error } = await supabase
        .from('member_html_pages')
        .insert({
          user_id: adminId,
          slug,
          title: newTitle.trim(),
          html_content: DEFAULT_HTML,
          is_published: false,
        })
        .select()
        .single();

      if (error) throw error;

      setNewTitle('');
      setCreateOpen(false);
      toast.success('Halaman HTML berhasil dibuat!');
      navigate(`/admin/html-pages/${(data as any).id}/edit`);
    } catch (err: any) {
      toast.error(`Gagal membuat halaman: ${err.message}`);
    } finally {
      setCreating(false);
    }
  };

  // Instant toggle publish
  const handleTogglePublish = async (id: string, published: boolean) => {
    setTogglingId(id);
    try {
      const now = new Date().toISOString();
      const { error } = await supabase
        .from('member_html_pages')
        .update({
          is_published: published,
          published_at: published ? now : null,
          updated_at: now,
        })
        .eq('id', id);

      if (error) throw error;

      setPages((prev) =>
        prev.map((p) => (p.id === id ? { ...p, is_published: published, updated_at: now } : p))
      );
      toast.success(
        published
          ? 'Halaman dipublikasikan (Online)'
          : 'Halaman dijadikan draft (Privat)'
      );
    } catch (err: any) {
      toast.error(`Gagal mengubah status publish: ${err.message}`);
    } finally {
      setTogglingId(null);
    }
  };

  // Duplicate page
  const handleDuplicate = async (page: AdminPageRow) => {
    if (!adminId) return;
    setDuplicatingId(page.id);
    try {
      const baseSlug = `${page.slug}-copy`;
      let finalSlug = baseSlug;

      for (let i = 1; i <= 10; i++) {
        const testSlug = i === 1 ? baseSlug : `${baseSlug}-${i}`;
        const { data: existing } = await supabase
          .from('member_html_pages')
          .select('id')
          .eq('slug', testSlug)
          .maybeSingle();
        if (!existing) {
          finalSlug = testSlug;
          break;
        }
      }

      const { data, error } = await supabase
        .from('member_html_pages')
        .insert({
          user_id: adminId,
          slug: finalSlug,
          title: `${page.title} (Salinan)`,
          html_content: page.html_content || DEFAULT_HTML,
          is_published: false,
        })
        .select()
        .single();

      if (error) throw error;

      toast.success(`Halaman diduplikasi sebagai draft: /${finalSlug}`);
      await fetchPages();
    } catch (err: any) {
      toast.error(`Gagal menduplikasi halaman: ${err.message}`);
    } finally {
      setDuplicatingId(null);
    }
  };

  // Delete page
  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const { error } = await supabase
        .from('member_html_pages')
        .delete()
        .eq('id', deleteTarget.id);

      if (error) throw error;

      toast.success(`Halaman "${deleteTarget.title}" berhasil dihapus`);
      setDeleteTarget(null);
      await fetchPages();
    } catch (err: any) {
      toast.error(`Gagal menghapus halaman: ${err.message}`);
    } finally {
      setDeleting(false);
    }
  };

  const copyPublicUrl = (slug: string) => {
    const url = `${window.location.origin}/${slug}`;
    navigator.clipboard.writeText(url);
    toast.success('Link halaman berhasil disalin ke clipboard!', {
      description: url,
    });
  };

  const formatShortDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
    } catch {
      return dateString;
    }
  };

  return (
    <AdminLayout title="HTML Pages">
      <div className="space-y-6">
        {/* Top Header Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground flex items-center gap-2.5">
              <FileCode className="w-7 h-7 text-primary" />
              HTML Pages
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Paste full HTML (single page) lalu publish. Kelola semua halaman HTML — milik member maupun buatan admin.
            </p>
          </div>

          <Button onClick={() => setCreateOpen(true)} className="gap-2 shadow-sm shrink-0">
            <Plus className="w-4 h-4" />
            <span>Buat HTML Page</span>
          </Button>
        </div>

        {/* Search, Filters & Controls Bar */}
        <div className="space-y-3">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
            {/* Search Input */}
            <div className="relative w-full lg:max-w-md">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Cari judul atau slug..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10 pr-10 h-10 rounded-xl text-sm"
              />
              {search && (
                <button
                  onClick={() => setSearch('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Sort & View Toggle */}
            <div className="flex items-center gap-2 self-end lg:self-auto">
              <Select value={sort} onValueChange={(val) => setSort(val as SortKey)}>
                <SelectTrigger className="w-[150px] h-10 rounded-xl text-xs sm:text-sm">
                  <SelectValue placeholder="Urutkan" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Terbaru</SelectItem>
                  <SelectItem value="oldest">Terlama</SelectItem>
                  <SelectItem value="title">Judul A-Z</SelectItem>
                  <SelectItem value="views">Views Terbanyak</SelectItem>
                </SelectContent>
              </Select>

              <div className="flex items-center rounded-xl border bg-muted/30 p-1">
                <Button
                  variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
                  size="icon"
                  className="h-8 w-8 rounded-lg"
                  onClick={() => setViewMode('grid')}
                  title="Tampilan Grid"
                >
                  <LayoutGrid className="w-4 h-4" />
                </Button>
                <Button
                  variant={viewMode === 'list' ? 'secondary' : 'ghost'}
                  size="icon"
                  className="h-8 w-8 rounded-lg"
                  onClick={() => setViewMode('list')}
                  title="Tampilan List"
                >
                  <List className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Status Filter Tabs */}
          <Tabs
            value={statusFilter}
            onValueChange={(v) => setStatusFilter(v as StatusFilter)}
            className="w-full"
          >
            <TabsList className="bg-muted/50 p-1 rounded-xl w-full sm:w-auto justify-start overflow-x-auto">
              <TabsTrigger value="all" className="rounded-lg text-xs sm:text-sm">
                Semua ({counts.all})
              </TabsTrigger>
              <TabsTrigger value="published" className="rounded-lg text-xs sm:text-sm">
                Published ({counts.published})
              </TabsTrigger>
              <TabsTrigger value="draft" className="rounded-lg text-xs sm:text-sm">
                Draft ({counts.draft})
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {/* Content Area */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <Card key={i} className="overflow-hidden rounded-2xl border">
                <Skeleton className="h-40 w-full" />
                <div className="p-4 space-y-3">
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                  <div className="pt-3 border-t flex justify-between">
                    <Skeleton className="h-6 w-20" />
                    <Skeleton className="h-6 w-24" />
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : filteredPages.length === 0 ? (
          <Card className="rounded-2xl border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-16 text-center space-y-3">
              <div className="w-14 h-14 rounded-2xl bg-muted/60 flex items-center justify-center text-muted-foreground/60">
                <FileCode2 className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-semibold text-foreground">
                  {pages.length === 0 ? 'Belum ada HTML Page' : 'Tidak ada halaman yang cocok'}
                </h3>
                <p className="text-xs sm:text-sm text-muted-foreground max-w-sm">
                  {pages.length === 0
                    ? 'Buat halaman HTML pertama Anda dengan template siap pakai atau paste kode HTML langsung.'
                    : 'Coba ubah kata kunci pencarian atau ganti filter status di atas.'}
                </p>
              </div>
              {pages.length === 0 ? (
                <Button onClick={() => setCreateOpen(true)} className="gap-2 mt-2">
                  <Plus className="w-4 h-4" /> Buat HTML Page
                </Button>
              ) : (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSearch('');
                    setStatusFilter('all');
                  }}
                  className="mt-2"
                >
                  Reset Filter
                </Button>
              )}
            </CardContent>
          </Card>
        ) : viewMode === 'grid' ? (
          /* ============================================================ */
          /* GRID VIEW: Responsive Cards with Miniature Preview           */
          /* ============================================================ */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {paginatedPages.map((page) => (
              <Card
                key={page.id}
                className="group flex flex-col rounded-2xl overflow-hidden border hover:border-primary/40 transition-all duration-200 shadow-xs hover:shadow-md bg-card"
              >
                {/* Thumbnail Preview Container */}
                <div className="relative h-40 w-full overflow-hidden border-b bg-muted/40 flex items-center justify-center group/preview">
                  {page.html_content ? (
                    <div className="w-[1200px] h-[750px] absolute top-0 left-0 origin-top-left pointer-events-none select-none scale-[0.27] sm:scale-[0.28] opacity-95 transition-opacity group-hover/preview:opacity-100 bg-white">
                      <iframe
                        srcDoc={page.html_content}
                        title={page.title}
                        className="w-full h-full border-0"
                        sandbox="allow-same-origin"
                        tabIndex={-1}
                        loading="lazy"
                      />
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center gap-1.5 text-muted-foreground/40">
                      <FileCode2 className="w-10 h-10" />
                      <span className="text-[11px] font-mono">/{page.slug}</span>
                    </div>
                  )}

                  {/* Clickable link directly over preview */}
                  <a
                    href={`/${page.slug}`}
                    target="_blank"
                    rel="noreferrer"
                    className="absolute inset-0 z-10"
                    title={`Buka /${page.slug}`}
                  />
                </div>

                {/* Card Body */}
                <CardContent className="p-4 flex flex-1 flex-col justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <h3
                        className="font-bold text-sm sm:text-base text-foreground line-clamp-1 group-hover:text-primary transition-colors cursor-pointer"
                        title={page.title}
                        onClick={() => navigate(`/admin/html-pages/${page.id}/edit`)}
                      >
                        {page.title}
                      </h3>
                      <Badge
                        variant={page.is_published ? 'default' : 'secondary'}
                        className={`shrink-0 text-[10px] font-semibold ${
                          page.is_published ? 'bg-emerald-600 hover:bg-emerald-600 text-white' : ''
                        }`}
                      >
                        {page.is_published ? 'Published' : 'Draft'}
                      </Badge>
                    </div>

                    <p className="font-mono text-xs text-muted-foreground truncate">
                      /{page.slug}
                    </p>

                    <div className="flex items-center justify-between text-[11px] text-muted-foreground pt-0.5">
                      <span>Diperbarui {formatShortDate(page.updated_at || page.created_at)}</span>
                      {page.owner_name && (
                        <span className="truncate max-w-[120px]" title={page.owner_name}>
                          {page.owner_name}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Card Bottom: Publish Switch & Quick Actions */}
                  <div className="pt-3 border-t flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={page.is_published}
                        onCheckedChange={(checked) => handleTogglePublish(page.id, checked)}
                        disabled={togglingId === page.id}
                        aria-label="Toggle publish"
                      />
                      <span className="text-xs text-muted-foreground font-medium select-none">
                        Publish
                      </span>
                    </div>

                    <div className="flex items-center gap-0.5">
                      {/* Duplicate */}
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8 text-muted-foreground hover:text-foreground"
                        onClick={() => handleDuplicate(page)}
                        title="Duplikat Halaman"
                        disabled={duplicatingId === page.id}
                      >
                        {duplicatingId === page.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <CopyPlus className="w-4 h-4" />
                        )}
                      </Button>

                      {/* Copy Link */}
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8 text-muted-foreground hover:text-foreground"
                        onClick={() => copyPublicUrl(page.slug)}
                        title="Salin Link Publik"
                      >
                        <Copy className="w-4 h-4" />
                      </Button>

                      {/* Open in New Tab */}
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8 text-muted-foreground hover:text-foreground"
                        asChild
                        title="Buka Halaman"
                      >
                        <a href={`/${page.slug}`} target="_blank" rel="noreferrer">
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      </Button>

                      {/* Edit */}
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8 text-muted-foreground hover:text-foreground"
                        onClick={() => navigate(`/admin/html-pages/${page.id}/edit`)}
                        title="Edit Halaman"
                      >
                        <Edit className="w-4 h-4" />
                      </Button>

                      {/* Delete */}
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8 text-muted-foreground hover:text-destructive"
                        onClick={() => setDeleteTarget(page)}
                        title="Hapus Halaman"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          /* ============================================================ */
          /* LIST VIEW: Clean Table/Row Layout                             */
          /* ============================================================ */
          <div className="overflow-hidden rounded-2xl border bg-card shadow-xs">
            <div className="hidden sm:grid grid-cols-[2fr_1.5fr_1fr_120px_160px] gap-4 px-5 py-3 text-[11px] font-semibold tracking-wider text-muted-foreground bg-muted/40 uppercase">
              <span>Judul Halaman</span>
              <span>URL Slug</span>
              <span>Pemilik & Update</span>
              <span>Publish</span>
              <span className="text-right">Aksi</span>
            </div>

            <div className="divide-y">
              {paginatedPages.map((page) => (
                <div
                  key={page.id}
                  className="flex flex-col sm:grid sm:grid-cols-[2fr_1.5fr_1fr_120px_160px] gap-3 sm:gap-4 px-5 py-3.5 items-center hover:bg-muted/30 transition-colors"
                >
                  {/* Title & Badge */}
                  <div className="flex items-center gap-2.5 w-full min-w-0">
                    <FileCode2 className="w-4 h-4 text-primary shrink-0" />
                    <div className="min-w-0 flex-1">
                      <span
                        className="font-bold text-sm text-foreground hover:text-primary transition-colors cursor-pointer truncate block"
                        onClick={() => navigate(`/member/pages/${page.id}/edit`)}
                        title={page.title}
                      >
                        {page.title}
                      </span>
                    </div>
                    <Badge
                      variant={page.is_published ? 'default' : 'secondary'}
                      className={`text-[10px] sm:hidden ${
                        page.is_published ? 'bg-emerald-600 text-white' : ''
                      }`}
                    >
                      {page.is_published ? 'Published' : 'Draft'}
                    </Badge>
                  </div>

                  {/* Slug */}
                  <div className="w-full sm:w-auto font-mono text-xs text-muted-foreground truncate">
                    /{page.slug}
                  </div>

                  {/* Meta / Owner */}
                  <div className="w-full sm:w-auto text-xs text-muted-foreground">
                    <p className="truncate">{page.owner_name ?? 'Admin'}</p>
                    <p className="text-[11px]">{formatShortDate(page.updated_at || page.created_at)}</p>
                  </div>

                  {/* Switch */}
                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <Switch
                      checked={page.is_published}
                      onCheckedChange={(checked) => handleTogglePublish(page.id, checked)}
                      disabled={togglingId === page.id}
                      aria-label="Toggle publish"
                    />
                    <Badge
                      variant={page.is_published ? 'default' : 'secondary'}
                      className={`text-[10px] hidden sm:inline-flex ${
                        page.is_published ? 'bg-emerald-600 hover:bg-emerald-600 text-white' : ''
                      }`}
                    >
                      {page.is_published ? 'Published' : 'Draft'}
                    </Badge>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center justify-end gap-1 w-full sm:w-auto">
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8 text-muted-foreground hover:text-foreground"
                      onClick={() => handleDuplicate(page)}
                      title="Duplikat Halaman"
                      disabled={duplicatingId === page.id}
                    >
                      {duplicatingId === page.id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <CopyPlus className="w-4 h-4" />
                      )}
                    </Button>

                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8 text-muted-foreground hover:text-foreground"
                      onClick={() => copyPublicUrl(page.slug)}
                      title="Salin Link Publik"
                    >
                      <Copy className="w-4 h-4" />
                    </Button>

                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8 text-muted-foreground hover:text-foreground"
                      asChild
                      title="Buka di Tab Baru"
                    >
                      <a href={`/${page.slug}`} target="_blank" rel="noreferrer">
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    </Button>

                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8 text-muted-foreground hover:text-foreground"
                      onClick={() => navigate(`/admin/html-pages/${page.id}/edit`)}
                      title="Edit Halaman"
                    >
                      <Edit className="w-4 h-4" />
                    </Button>

                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      onClick={() => setDeleteTarget(page)}
                      title="Hapus Halaman"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Pagination Bar */}
        {!loading && filteredPages.length > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
            <p className="text-xs text-muted-foreground">
              Menampilkan {(validPage - 1) * PAGE_SIZE + 1} –{' '}
              {Math.min(validPage * PAGE_SIZE, filteredPages.length)} dari {filteredPages.length}{' '}
              halaman
            </p>

            {totalPages > 1 && (
              <div className="flex items-center gap-1.5">
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8 rounded-lg"
                  disabled={validPage === 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  title="Halaman Sebelumnya"
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <span className="px-3 text-xs font-medium text-muted-foreground">
                  Halaman <strong className="text-foreground">{validPage}</strong> / {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8 rounded-lg"
                  disabled={validPage === totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  title="Halaman Selanjutnya"
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            )}
          </div>
        )}

        {/* Create Dialog */}
        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogContent className="sm:max-w-md rounded-2xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Plus className="w-5 h-5 text-primary" />
                Buat HTML Page Baru
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="space-y-2">
                <Label htmlFor="page_title">Judul Halaman *</Label>
                <Input
                  id="page_title"
                  placeholder="Contoh: Landing Page Kursus AI"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
                  maxLength={80}
                  autoFocus
                />
                <p className="text-[11px] text-muted-foreground">
                  Slug permalink URL akan dibuat otomatis dan dapat disesuaikan di editor.
                </p>
              </div>
            </div>
            <DialogFooter className="gap-2 sm:gap-0">
              <Button variant="outline" onClick={() => setCreateOpen(false)}>
                Batal
              </Button>
              <Button onClick={handleCreate} disabled={!newTitle.trim() || creating} className="gap-2">
                {creating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Membuat...</span>
                  </>
                ) : (
                  <>
                    <span>Buat & Buka Editor</span>
                  </>
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation Alert Dialog */}
        <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
          <AlertDialogContent className="rounded-2xl">
            <AlertDialogHeader>
              <AlertDialogTitle>Hapus HTML Page?</AlertDialogTitle>
              <AlertDialogDescription>
                Halaman <strong>"{deleteTarget?.title}"</strong> (<code>/{deleteTarget?.slug}</code>) akan
                dihapus permanen dan link publiknya tidak akan bisa diakses lagi.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={deleting}>Batal</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleDelete}
                disabled={deleting}
                className="bg-destructive hover:bg-destructive/90 text-destructive-foreground gap-2"
              >
                {deleting && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Hapus Permanen</span>
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </AdminLayout>
  );
}
