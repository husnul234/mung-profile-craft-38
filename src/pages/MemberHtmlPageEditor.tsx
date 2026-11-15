import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import CodeMirror from '@uiw/react-codemirror';
import { html as htmlLang } from '@codemirror/lang-html';
import { MemberLayout } from '@/components/member/MemberLayout';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { useMemberAuth } from '@/hooks/useMemberAuth';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import {
  Save, Globe, Lock, ExternalLink, Copy, ArrowLeft,
  Smartphone, Tablet, Monitor, Eye, Code2,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { MemberHtmlPage } from '@/hooks/useMemberHtmlPages';
import { slugify } from '@/hooks/useMemberHtmlPages';
import { isReservedSlug } from '@/lib/reservedSlugs';

type Viewport = 'mobile' | 'tablet' | 'desktop';

const VIEWPORT_WIDTHS: Record<Viewport, string> = {
  mobile: '375px',
  tablet: '768px',
  desktop: '100%',
};

export default function MemberHtmlPageEditor() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const isAdminPath = location.pathname.startsWith('/admin');
  const { user, loading: authLoading } = useMemberAuth();
  const { toast } = useToast();

  const [page, setPage] = useState<MemberHtmlPage | null>(null);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [content, setContent] = useState('');
  const [isPublished, setIsPublished] = useState(false);
  const [saving, setSaving] = useState(false);
  const [viewport, setViewport] = useState<Viewport>('desktop');
  const [dirty, setDirty] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      navigate(isAdminPath ? '/admin/login' : '/member/login');
      return;
    }
    if (!id) return;

    (async () => {
      setLoading(true);
      let query = supabase
        .from('member_html_pages')
        .select('*')
        .eq('id', id);

      // Jika bukan admin, hanya bisa lihat halamannya sendiri
      if (!isAdminPath) {
        query = query.eq('user_id', user.id);
      }

      const { data, error } = await query.maybeSingle();

      if (error || !data) {
        toast({ title: 'Halaman tidak ditemukan', variant: 'destructive' });
        navigate(isAdminPath ? '/admin/html-pages' : '/member/pages');
        return;
      }
      setPage(data as MemberHtmlPage);
      setTitle(data.title);
      setSlug(data.slug);
      setContent(data.html_content);
      setIsPublished(data.is_published);
      setLoading(false);
    })();
  }, [id, user, authLoading, isAdminPath, navigate, toast]);

  // Update preview via srcDoc (auto)
  const previewDoc = useMemo(() => content, [content]);

  const publicUrl = useMemo(
    () => (page ? `${window.location.origin}/${slug}` : ''),
    [page, slug]
  );

  const markDirty = () => setDirty(true);

  const handleSave = async (opts?: { publish?: boolean; unpublish?: boolean }) => {
    if (!page || !user) return;
    setSaving(true);

    const newSlug = slugify(slug || title);
    if (isReservedSlug(newSlug)) {
      setSaving(false);
      toast({
        title: 'Slug tidak bisa digunakan',
        description: `Slug "${newSlug}" adalah rute sistem yang dilindungi. Silakan gunakan slug lain.`,
        variant: 'destructive',
      });
      return;
    }

    const patch: Partial<MemberHtmlPage> = {
      title: title.trim() || 'Untitled',
      slug: newSlug,
      html_content: content,
    };
    if (opts?.publish) patch.is_published = true;
    if (opts?.unpublish) patch.is_published = false;

    const { error } = await supabase
      .from('member_html_pages')
      .update(patch)
      .eq('id', page.id);

    setSaving(false);

    if (error) {
      let desc = error.message;
      if (error.message.includes('duplicate')) {
        desc = 'Slug sudah dipakai, coba gunakan slug lain.';
      } else if (error.message.includes('html_size')) {
        desc = `Ukuran konten HTML (${Math.round(content.length / 1024)} KB) melebihi batas database (512 KB) karena terdapat gambar base64 besar. Silakan jalankan script SQL peningkatan batas 10 MB di Supabase atau kompres gambar Anda.`;
      }
      toast({
        title: 'Gagal menyimpan',
        description: desc,
        variant: 'destructive',
      });
      return;
    }

    if (opts?.publish) setIsPublished(true);
    if (opts?.unpublish) setIsPublished(false);
    if (patch.slug) setSlug(patch.slug);
    setDirty(false);
    toast({
      title: opts?.publish ? 'Halaman dipublish! 🎉' : opts?.unpublish ? 'Halaman di-unpublish' : 'Perubahan disimpan',
    });
  };

  const copyLink = () => {
    navigator.clipboard.writeText(publicUrl);
    toast({ title: 'Link disalin!', description: publicUrl });
  };

  const LayoutWrapper = ({ children }: { children: React.ReactNode }) => {
    if (isAdminPath) {
      return (
        <AdminLayout title={`Edit HTML: ${title || 'Halaman'}`}>
          {children}
        </AdminLayout>
      );
    }
    return <MemberLayout>{children}</MemberLayout>;
  };

  if (loading) {
    return (
      <LayoutWrapper>
        <div className="space-y-4">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-[500px] w-full" />
        </div>
      </LayoutWrapper>
    );
  }

  if (!page) return null;

  return (
    <LayoutWrapper>
      <div className="space-y-4">
        {/* Top bar */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate(isAdminPath ? '/admin/html-pages' : '/member/pages')}
            >
              <ArrowLeft className="w-4 h-4 mr-1" /> {isAdminPath ? 'Kembali ke Daftar Admin' : 'Kembali'}
            </Button>
            <div className="flex items-center gap-2">
              <Badge
                variant="outline"
                className={`text-xs font-mono ${
                  Math.round(content.length / 1024) > 500
                    ? 'text-amber-500 border-amber-500/40 bg-amber-500/5'
                    : 'text-muted-foreground'
                }`}
                title="Ukuran karakter konten HTML"
              >
                {Math.round(content.length / 1024) >= 1024
                  ? `${(content.length / (1024 * 1024)).toFixed(2)} MB`
                  : `${Math.round(content.length / 1024)} KB`}
              </Badge>
              {isPublished ? (
                <Badge className="bg-emerald-600"><Globe className="w-3 h-3 mr-1" /> Published</Badge>
              ) : (
                <Badge variant="secondary"><Lock className="w-3 h-3 mr-1" /> Draft</Badge>
              )}
              {dirty && <Badge variant="outline" className="text-amber-600 border-amber-600">Belum disimpan</Badge>}
            </div>
          </div>

          {/* Meta fields */}
          <Card>
            <CardContent className="pt-4 space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <Label htmlFor="title" className="text-xs">Judul</Label>
                  <Input
                    id="title"
                    value={title}
                    onChange={(e) => { setTitle(e.target.value); markDirty(); }}
                    maxLength={80}
                  />
                </div>
                <div>
                  <Label htmlFor="slug" className="text-xs">URL Slug</Label>
                  <div className="flex items-center gap-1">
                    <span className="text-xs text-muted-foreground shrink-0 font-mono">/</span>
                    <Input
                      id="slug"
                      value={slug}
                      onChange={(e) => { setSlug(e.target.value.toLowerCase().replace(/\s+/g, '-')); markDirty(); }}
                      maxLength={40}
                      className="font-mono text-sm"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between flex-wrap gap-3 pt-2 border-t">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2">
                    <Switch
                      id="publish"
                      checked={isPublished}
                      onCheckedChange={(checked) => handleSave(checked ? { publish: true } : { unpublish: true })}
                      disabled={saving}
                    />
                    <Label htmlFor="publish" className="text-sm cursor-pointer">
                      {isPublished ? 'Live' : 'Publish'}
                    </Label>
                  </div>
                  {isPublished && (
                    <div className="flex items-center gap-1">
                      <Button size="sm" variant="ghost" onClick={copyLink} title="Salin link">
                        <Copy className="w-3.5 h-3.5" />
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => window.open(publicUrl, '_blank')} title="Buka publik">
                        <ExternalLink className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  )}
                </div>
                <Button onClick={() => handleSave()} disabled={saving || !dirty} size="sm">
                  <Save className="w-4 h-4 mr-1" />
                  {saving ? 'Menyimpan...' : 'Simpan'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Editor + Preview */}
        <Tabs defaultValue="split" className="w-full">
          <TabsList>
            <TabsTrigger value="code"><Code2 className="w-4 h-4 mr-1" /> Code</TabsTrigger>
            <TabsTrigger value="split" className="hidden md:inline-flex">Split</TabsTrigger>
            <TabsTrigger value="preview"><Eye className="w-4 h-4 mr-1" /> Preview</TabsTrigger>
          </TabsList>

          <TabsContent value="code" className="mt-3">
            <EditorPane content={content} onChange={(v) => { setContent(v); markDirty(); }} />
          </TabsContent>

          <TabsContent value="split" className="mt-3">
            <div className="grid md:grid-cols-2 gap-3">
              <EditorPane content={content} onChange={(v) => { setContent(v); markDirty(); }} />
              <PreviewPane doc={previewDoc} viewport={viewport} setViewport={setViewport} iframeRef={iframeRef} />
            </div>
          </TabsContent>

          <TabsContent value="preview" className="mt-3">
            <PreviewPane doc={previewDoc} viewport={viewport} setViewport={setViewport} iframeRef={iframeRef} />
          </TabsContent>
        </Tabs>
      </div>
    </LayoutWrapper>
  );
}

function EditorPane({ content, onChange }: { content: string; onChange: (v: string) => void }) {
  return (
    <div className="border rounded-lg overflow-hidden bg-background">
      <CodeMirror
        value={content}
        height="600px"
        extensions={[htmlLang()]}
        theme="dark"
        onChange={onChange}
        basicSetup={{
          lineNumbers: true,
          foldGutter: true,
          highlightActiveLine: true,
          autocompletion: true,
        }}
      />
    </div>
  );
}

function PreviewPane({
  doc, viewport, setViewport, iframeRef,
}: {
  doc: string;
  viewport: Viewport;
  setViewport: (v: Viewport) => void;
  iframeRef: React.RefObject<HTMLIFrameElement>;
}) {
  return (
    <div className="border rounded-lg overflow-hidden bg-muted/30 flex flex-col">
      <div className="flex items-center gap-1 p-2 border-b bg-background">
        <Button size="sm" variant={viewport === 'mobile' ? 'default' : 'ghost'} onClick={() => setViewport('mobile')}>
          <Smartphone className="w-3.5 h-3.5" />
        </Button>
        <Button size="sm" variant={viewport === 'tablet' ? 'default' : 'ghost'} onClick={() => setViewport('tablet')}>
          <Tablet className="w-3.5 h-3.5" />
        </Button>
        <Button size="sm" variant={viewport === 'desktop' ? 'default' : 'ghost'} onClick={() => setViewport('desktop')}>
          <Monitor className="w-3.5 h-3.5" />
        </Button>
        <span className="ml-auto text-xs text-muted-foreground">{VIEWPORT_WIDTHS[viewport]}</span>
      </div>
      <div className="flex-1 flex items-start justify-center overflow-auto p-2" style={{ minHeight: 600 }}>
        <iframe
          ref={iframeRef}
          title="Preview"
          srcDoc={doc}
          allow="camera; microphone; fullscreen"
          sandbox="allow-scripts allow-forms allow-popups"
          style={{ width: VIEWPORT_WIDTHS[viewport], height: 600, background: 'white' }}
          className="border rounded shadow-sm"
        />
      </div>
    </div>
  );
}
