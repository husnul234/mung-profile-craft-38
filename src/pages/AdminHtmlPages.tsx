import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger,
} from '@/components/ui/dialog';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { Plus, Pencil, Trash2, ExternalLink, Copy, Globe, Lock, FileCode } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { slugify, type MemberHtmlPage } from '@/hooks/useMemberHtmlPages';

const DEFAULT_HTML = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Halaman Baru</title>
</head>
<body>
  <h1>Halaman Admin</h1>
  <p>Edit sesukamu.</p>
</body>
</html>`;

interface AdminPageRow extends MemberHtmlPage {
  owner_name?: string | null;
  owner_email?: string | null;
}

export default function AdminHtmlPages() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [pages, setPages] = useState<AdminPageRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [newTitle, setNewTitle] = useState('');
  const [creating, setCreating] = useState(false);
  const [open, setOpen] = useState(false);
  const [adminId, setAdminId] = useState<string | null>(null);

  const fetchPages = useCallback(async () => {
    setLoading(true);
    const { data: userData } = await supabase.auth.getUser();
    setAdminId(userData.user?.id ?? null);

    const { data, error } = await supabase
      .from('member_html_pages')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      toast({ title: 'Gagal memuat', description: error.message, variant: 'destructive' });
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
    setLoading(false);
  }, [toast]);

  useEffect(() => {
    fetchPages();
  }, [fetchPages]);

  const handleCreate = async () => {
    if (!newTitle.trim() || !adminId) return;
    setCreating(true);
    let slug = slugify(newTitle);
    for (let i = 0; i < 5; i++) {
      const testSlug = i === 0 ? slug : `${slug}-${Math.random().toString(36).slice(2, 6)}`;
      const { data: existing } = await supabase
        .from('member_html_pages')
        .select('id')
        .eq('slug', testSlug)
        .maybeSingle();
      if (!existing) { slug = testSlug; break; }
    }
    const { data, error } = await supabase
      .from('member_html_pages')
      .insert({ user_id: adminId, slug, title: newTitle.trim(), html_content: DEFAULT_HTML })
      .select()
      .single();
    setCreating(false);
    if (error) {
      toast({ title: 'Gagal membuat', description: error.message, variant: 'destructive' });
      return;
    }
    setNewTitle('');
    setOpen(false);
    toast({ title: 'Halaman dibuat' });
    navigate(`/member/pages/${(data as any).id}/edit`);
  };

  const deletePage = async (id: string) => {
    const { error } = await supabase.from('member_html_pages').delete().eq('id', id);
    if (error) {
      toast({ title: 'Gagal menghapus', description: error.message, variant: 'destructive' });
      return;
    }
    toast({ title: 'Halaman dihapus' });
    fetchPages();
  };

  const copyPublicUrl = (slug: string) => {
    const url = `${window.location.origin}/p/${slug}`;
    navigator.clipboard.writeText(url);
    toast({ title: 'Link disalin!', description: url });
  };

  return (
    <AdminLayout title="HTML Pages">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <FileCode className="w-6 h-6 text-primary" />
              HTML Pages (Semua)
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Kelola semua halaman HTML — milik member maupun buatan admin. Admin bebas kuota.
            </p>
          </div>

          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button size="lg">
                <Plus className="w-4 h-4 mr-2" />
                Buat Halaman (Admin)
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Buat Halaman Baru</DialogTitle>
              </DialogHeader>
              <div className="space-y-3 py-2">
                <Label htmlFor="title">Judul Halaman</Label>
                <Input
                  id="title"
                  placeholder="Contoh: Landing Page Promo"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
                  maxLength={80}
                />
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setOpen(false)}>Batal</Button>
                <Button onClick={handleCreate} disabled={!newTitle.trim() || creating}>
                  {creating ? 'Membuat...' : 'Buat & Edit'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {loading ? (
          <div className="space-y-3">
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
        ) : pages.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <FileCode className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
              <p className="text-muted-foreground">Belum ada halaman.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-3">
            {pages.map((page) => (
              <Card key={page.id}>
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div className="min-w-0 flex-1">
                      <CardTitle className="text-lg break-all">{page.title}</CardTitle>
                      <p className="text-xs text-muted-foreground mt-1 font-mono break-all">
                        /p/{page.slug}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Pemilik: {page.owner_name ?? page.user_id.slice(0, 8)}
                      </p>
                    </div>
                    {page.is_published ? (
                      <Badge className="bg-emerald-600 hover:bg-emerald-700 shrink-0">
                        <Globe className="w-3 h-3 mr-1" /> Published
                      </Badge>
                    ) : (
                      <Badge variant="secondary" className="shrink-0">
                        <Lock className="w-3 h-3 mr-1" /> Draft
                      </Badge>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <p className="text-xs text-muted-foreground">
                      {page.view_count} views · Update: {new Date(page.updated_at).toLocaleDateString('id-ID')}
                    </p>
                    <div className="flex gap-1 flex-wrap">
                      {page.is_published && (
                        <>
                          <Button size="sm" variant="ghost" className="h-8 w-8 shrink-0 p-0" onClick={() => copyPublicUrl(page.slug)} title="Salin link">
                            <Copy className="w-3.5 h-3.5" />
                          </Button>
                          <Button size="sm" variant="ghost" className="h-8 w-8 shrink-0 p-0"
                            onClick={() => window.open(`/p/${page.slug}`, '_blank')} title="Buka">
                            <ExternalLink className="w-3.5 h-3.5" />
                          </Button>
                        </>
                      )}
                      <Button size="sm" variant="outline"
                        onClick={() => navigate(`/member/pages/${page.id}/edit`)}>
                        <Pencil className="w-3.5 h-3.5 mr-1" /> Edit
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button size="sm" variant="ghost" className="h-8 w-8 shrink-0 p-0 text-destructive">
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Hapus halaman "{page.title}"?</AlertDialogTitle>
                            <AlertDialogDescription>
                              Halaman akan dihapus permanen dan link publik tidak bisa diakses lagi.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Batal</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => deletePage(page.id)}
                              className="bg-destructive hover:bg-destructive/90"
                            >
                              Hapus
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
