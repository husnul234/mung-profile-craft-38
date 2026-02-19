import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Copy, Check, Calendar, Tag } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { usePromptDetail } from '@/hooks/usePrompts';
import { useToast } from '@/hooks/use-toast';

const BankPromptDetail = () => {
  const { id } = useParams<{ id: string }>();
  const { data: prompt, isLoading } = usePromptDetail(id!);
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!prompt) return;
    await navigator.clipboard.writeText(prompt.content);
    setCopied(true);
    toast({ title: 'Copied!', description: 'Prompt berhasil disalin ke clipboard.' });
    setTimeout(() => setCopied(false), 2000);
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

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        {/* Back button */}
        <Link to="/bank-prompt">
          <Button variant="ghost" className="gap-2">
            <ArrowLeft className="w-4 h-4" /> Back to Dashboard
          </Button>
        </Link>

        {/* 2-column layout */}
        <div className="grid md:grid-cols-[360px_1fr] gap-6">
          {/* Left: Info card */}
          <div className="rounded-xl border bg-card p-5 space-y-4 h-fit">
            {prompt.image_url ? (
              <img src={prompt.image_url} alt={prompt.title} className="w-full rounded-lg object-cover aspect-video" />
            ) : (
              <div className="w-full aspect-video bg-muted rounded-lg flex items-center justify-center text-5xl">🧠</div>
            )}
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
              <div className="flex items-center gap-2">
                <Badge variant={prompt.status === 'published' ? 'default' : 'secondary'}>
                  {prompt.status === 'published' ? 'Published' : 'Draft'}
                </Badge>
              </div>
            </div>
          </div>

          {/* Right: Prompt content */}
          <div className="rounded-xl border bg-zinc-900 text-zinc-100 p-0 overflow-hidden flex flex-col">
            <div className="flex items-center justify-between px-5 py-3 border-b border-zinc-700">
              <span className="text-sm font-medium text-zinc-400">Prompt</span>
              <Button
                size="sm"
                variant="outline"
                className="gap-2 bg-zinc-800 border-zinc-700 text-zinc-200 hover:bg-zinc-700"
                onClick={handleCopy}
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied!' : 'Copy Prompt'}
              </Button>
            </div>
            <pre className="p-5 text-sm font-mono whitespace-pre-wrap leading-relaxed flex-1 overflow-auto max-h-[70vh]">
              {prompt.content}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BankPromptDetail;
