import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Copy, Check, Calendar, Tag, ExternalLink, Play } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { usePromptDetail } from '@/hooks/usePrompts';
import { useToast } from '@/hooks/use-toast';

const getYouTubeEmbedUrl = (url: string) => {
  const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]+)/);
  return match ? `https://www.youtube.com/embed/${match[1]}` : null;
};

const BankPromptDetail = () => {
  const { id } = useParams<{ id: string }>();
  const { data: prompt, isLoading } = usePromptDetail(id!);
  const { toast } = useToast();
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const copyToClipboard = async (text: string, idx: number) => {
    await navigator.clipboard.writeText(text);
    setCopiedIdx(idx);
    toast({ title: 'Copied!', description: 'Prompt berhasil disalin ke clipboard.' });
    setTimeout(() => setCopiedIdx(null), 2000);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background p-6 max-w-7xl mx-auto space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid md:grid-cols-[360px_1fr] gap-6">
          <Skeleton className="h-96 rounded-xl" />
          <Skeleton className="h-96 rounded-xl" />
        </div>
      </div>
    );
  }

  if (!prompt) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <p className="text-muted-foreground">Prompt tidak ditemukan.</p>
          <Link to="/bank-prompt"><Button variant="outline">Kembali</Button></Link>
        </div>
      </div>
    );
  }

  const sections = prompt.sections && prompt.sections.length > 0 ? prompt.sections : null;
  const previewType = prompt.preview_type || 'image';
  const previewUrl = prompt.preview_url || '';

  const renderMediaPreview = () => {
    if (previewType === 'video' && previewUrl) {
      const embedUrl = getYouTubeEmbedUrl(previewUrl);
      return (
        <div className="w-full aspect-video rounded-lg overflow-hidden bg-black">
          <iframe
            src={embedUrl || previewUrl}
            className="w-full h-full"
            allowFullScreen
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            title="Video Preview"
          />
        </div>
      );
    }

    if (previewType === 'website' && previewUrl) {
      return (
        <>
          {prompt.image_url ? (
            <img
              src={prompt.image_url}
              alt={prompt.title}
              className="w-full rounded-lg object-cover aspect-video cursor-pointer hover:opacity-90 transition-opacity"
              onClick={() => setLightboxOpen(true)}
            />
          ) : (
            <div className="w-full aspect-video bg-muted rounded-lg flex items-center justify-center text-5xl">🧠</div>
          )}
          <a href={previewUrl} target="_blank" rel="noopener noreferrer">
            <Button variant="outline" className="w-full gap-2 mt-2">
              <ExternalLink className="w-4 h-4" /> Lihat Website Hasil Prompt
            </Button>
          </a>
        </>
      );
    }

    // Default: image with lightbox
    if (prompt.image_url) {
      return (
        <img
          src={prompt.image_url}
          alt={prompt.title}
          className="w-full rounded-lg object-cover aspect-video cursor-pointer hover:opacity-90 transition-opacity"
          onClick={() => setLightboxOpen(true)}
        />
      );
    }

    return <div className="w-full aspect-video bg-muted rounded-lg flex items-center justify-center text-5xl">🧠</div>;
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        <Link to="/bank-prompt">
          <Button variant="ghost" className="gap-2">
            <ArrowLeft className="w-4 h-4" /> Back to Dashboard
          </Button>
        </Link>

        <div className="grid md:grid-cols-[360px_1fr] gap-6">
          {/* Left: Info card */}
          <div className="rounded-xl border bg-card p-5 space-y-4 h-fit">
            {renderMediaPreview()}
            <h1 className="text-xl font-bold text-foreground">{prompt.title}</h1>
            {prompt.description && <p className="text-sm text-muted-foreground">{prompt.description}</p>}

            <div className="space-y-2 text-sm">
              {prompt.prompt_categories && (
                <div className="flex items-center gap-2">
                  <Tag className="w-4 h-4 text-muted-foreground" />
                  <Badge variant="secondary" className="bg-purple-600/20 text-purple-400 border-purple-500/30">
                    {prompt.prompt_categories.name}
                  </Badge>
                </div>
              )}
              {(prompt.tags ?? []).length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {prompt.tags.map(tag => (
                    <Badge key={tag} variant="outline" className="text-xs">{tag}</Badge>
                  ))}
                </div>
              )}
              <div className="flex items-center gap-2 text-muted-foreground">
                <Calendar className="w-4 h-4" />
                <span>{new Date(prompt.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
              </div>
            </div>
          </div>

          {/* Right: Prompt content(s) */}
          <div className="space-y-4">
            {sections ? (
              sections.map((section, idx) => (
                <div key={idx} className="rounded-xl border bg-zinc-900 text-zinc-100 overflow-hidden">
                  <div className="flex items-center justify-between px-5 py-3 border-b border-zinc-700">
                    <span className="text-sm font-medium text-purple-400">{section.label}</span>
                    <Button
                      size="sm"
                      variant="outline"
                      className="gap-2 bg-zinc-800 border-zinc-700 text-zinc-200 hover:bg-zinc-700"
                      onClick={() => copyToClipboard(section.text, idx)}
                    >
                      {copiedIdx === idx ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      {copiedIdx === idx ? 'Copied!' : 'Copy'}
                    </Button>
                  </div>
                  <pre className="p-5 text-sm font-mono whitespace-pre-wrap leading-relaxed overflow-auto max-h-[50vh]">
                    {section.text}
                  </pre>
                </div>
              ))
            ) : (
              <div className="rounded-xl border bg-zinc-900 text-zinc-100 overflow-hidden flex flex-col">
                <div className="flex items-center justify-between px-5 py-3 border-b border-zinc-700">
                  <span className="text-sm font-medium text-zinc-400">Prompt</span>
                  <Button
                    size="sm"
                    variant="outline"
                    className="gap-2 bg-zinc-800 border-zinc-700 text-zinc-200 hover:bg-zinc-700"
                    onClick={() => copyToClipboard(prompt.content, -1)}
                  >
                    {copiedIdx === -1 ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    {copiedIdx === -1 ? 'Copied!' : 'Copy Prompt'}
                  </Button>
                </div>
                <pre className="p-5 text-sm font-mono whitespace-pre-wrap leading-relaxed flex-1 overflow-auto max-h-[70vh]">
                  {prompt.content}
                </pre>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Lightbox Dialog */}
      {prompt.image_url && (
        <Dialog open={lightboxOpen} onOpenChange={setLightboxOpen}>
          <DialogContent className="max-w-[90vw] max-h-[90vh] p-2 bg-black/95 border-zinc-800">
            <img
              src={prompt.image_url}
              alt={prompt.title}
              className="w-full h-full object-contain max-h-[85vh] rounded"
            />
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

export default BankPromptDetail;
