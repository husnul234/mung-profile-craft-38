import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MemberLayout } from '@/components/member/MemberLayout';
import { useMemberAuth } from '@/hooks/useMemberAuth';
import { useMemberHtmlPages, useTierLimits, MemberTier } from '@/hooks/useMemberHtmlPages';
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

export default function MemberHtmlPages() {
  const { user, profile } = useMemberAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { pages, loading, createPage, deletePage } = useMemberHtmlPages(user?.id);
  const [newTitle, setNewTitle] = useState('');
  const [creating, setCreating] = useState(false);
  const [open, setOpen] = useState(false);

  const { limits } = useTierLimits();
  const tier = (profile?.tier ?? 'free') as MemberTier;
  const limit = limits[tier];
  const isUnlimited = limit === Infinity;
  const remaining = isUnlimited ? Infinity : Math.max(0, limit - pages.length);
  const canCreate = isUnlimited || pages.length < limit;

  const handleCreate = async () => {
    if (!newTitle.trim()) return;
    setCreating(true);
    const page = await createPage(newTitle.trim());
    setCreating(false);
    if (page) {
      setNewTitle('');
      setOpen(false);
      navigate(`/member/pages/${page.id}/edit`);
    }
  };

  const copyPublicUrl = (slug: string) => {
    const url = `${window.location.origin}/p/${slug}`;
    navigator.clipboard.writeText(url);
    toast({ title: 'Link disalin!', description: url });
  };

  return (
    <MemberLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <FileCode className="w-6 h-6 text-primary" />
              HTML Pages
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Bikin halaman HTML custom & publish di bawah domain pakhusnul.id
            </p>
          </div>

          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button disabled={!canCreate} size="lg">
                <Plus className="w-4 h-4 mr-2" />
                Buat Halaman Baru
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
                  placeholder="Contoh: Landing Page Produk Saya"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
                  maxLength={80}
                />
                <p className="text-xs text-muted-foreground">
                  URL akan digenerate otomatis dari judul (bisa diedit nanti).
                </p>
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

        {/* Quota card */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div>
                <p className="text-sm text-muted-foreground">Kuota halaman ({tier.toUpperCase()})</p>
                <p className="text-2xl font-bold mt-1">
                  {pages.length} / {isUnlimited ? '∞' : limit}
                </p>
              </div>
              {!canCreate && (
                <div className="text-right">
                  <Badge variant="destructive" className="mb-1">Kuota penuh</Badge>
                  <p className="text-xs text-muted-foreground">
                    Upgrade ke {tier === 'free' ? 'PREMIUM (5 halaman)' : 'VIP (unlimited)'}
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Pages list */}
        {loading ? (
          <div className="space-y-3">
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
        ) : pages.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <FileCode className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
              <p className="text-muted-foreground mb-4">Belum ada halaman. Bikin yang pertama yuk!</p>
              <Button onClick={() => setOpen(true)} disabled={!canCreate}>
                <Plus className="w-4 h-4 mr-2" />
                Buat Halaman Baru
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-3">
            {pages.map((page) => (
              <Card key={page.id}>
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div className="min-w-0 flex-1">
                      <CardTitle className="text-lg truncate">{page.title}</CardTitle>
                      <p className="text-xs text-muted-foreground mt-1 font-mono truncate">
                        /p/{page.slug}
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
                    <div className="flex gap-1">
                      {page.is_published && (
                        <>
                          <Button size="sm" variant="ghost" onClick={() => copyPublicUrl(page.slug)} title="Salin link">
                            <Copy className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => window.open(`/p/${page.slug}`, '_blank')}
                            title="Buka halaman publik"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </Button>
                        </>
                      )}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => navigate(`/member/pages/${page.id}/edit`)}
                      >
                        <Pencil className="w-3.5 h-3.5 mr-1" /> Edit
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button size="sm" variant="ghost" className="text-destructive">
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Hapus halaman ini?</AlertDialogTitle>
                            <AlertDialogDescription>
                              Halaman "{page.title}" akan dihapus permanen. Link publik langsung tidak bisa diakses.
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

        {/* Coming soon note about editor */}
        <Card className="border-dashed">
          <CardContent className="pt-6">
            <p className="text-xs text-muted-foreground">
              💡 <strong>Info:</strong> Editor HTML + live preview + tombol Publish tersedia setelah kamu klik "Edit" pada halaman.
              URL publik: <code className="font-mono">pakhusnul.id/p/[slug]</code>
            </p>
          </CardContent>
        </Card>
      </div>
    </MemberLayout>
  );
}
