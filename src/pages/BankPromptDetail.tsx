import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Copy, Check, Calendar, Tag, ExternalLink, Play, Lock, Crown, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { usePromptDetail, usePromptAccess } from '@/hooks/usePrompts';
import { useToast } from '@/hooks/use-toast';
import { getPromptThumbnail } from '@/lib/promptThumbnail';
import { useMemberAuth } from '@/hooks/useMemberAuth';
import { canAccessPrompt, ACCESS_TIER_LABELS, ACCESS_TIER_BADGE_CLASS } from '@/lib/promptAccess';

const getYouTubeEmbedUrl = (url: string) => {
  const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]+)/);
  return match ? `https://www.youtube.com/embed/${match[1]}` : null;
};

const BankPromptDetail = () => {
  const { id } = useParams<{ id: string }>();
  const { data: prompt, isLoading } = usePromptDetail(id!);
  const { data: access } = usePromptAccess(id!);
  const { toast } = useToast();
  const navigate = useNavigate();
  const { user, profile, loading: authLoading } = useMemberAuth();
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
  const accessTier = ((prompt as any).access_tier ?? 'public') as 'public' | 'free' | 'premium' | 'vip';
  const isApproved = !!profile?.is_approved;
  const hasAccess = canAccessPrompt(accessTier, !!user, profile?.tier, isApproved);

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
      const thumb = getPromptThumbnail(prompt.image_url, prompt.prompt_categories?.name);
      return (
        <>
          {thumb ? (
            <img
              src={thumb}
              alt={prompt.title}
              loading="lazy"
              className="w-full rounded-lg object-cover aspect-video cursor-pointer hover:opacity-90 transition-opacity"
              onClick={() => prompt.image_url && setLightboxOpen(true)}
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
    const fallbackThumb = getPromptThumbnail(prompt.image_url, prompt.prompt_categories?.name);
    if (fallbackThumb) {
      return (
        <img
          src={fallbackThumb}
          alt={prompt.title}
          loading="lazy"
          className="w-full rounded-lg object-cover aspect-video cursor-pointer hover:opacity-90 transition-opacity"
          onClick={() => prompt.image_url && setLightboxOpen(true)}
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
              <Badge variant="outline" className={`gap-1 ${ACCESS_TIER_BADGE_CLASS[accessTier]}`}>
                {accessTier !== 'public' && <Lock className="w-3 h-3" />}
                Level Akses: {ACCESS_TIER_LABELS[accessTier]}
              </Badge>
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
            {!hasAccess && !authLoading ? (
              <LockedPromptCard
                accessTier={accessTier}
                isLoggedIn={!!user}
                userTier={profile?.tier}
                isApproved={isApproved}
                onLogin={() => navigate('/member/login')}
                onRegister={() => navigate('/member/register')}
              />
            ) : (
              (() => {
                const allSections: { label: string; text: string }[] = [];
                if (prompt.content) {
                  allSections.push({ label: sections ? 'Prompt 1' : 'Prompt', text: prompt.content });
                }
                if (sections) {
                  allSections.push(...sections);
                }
                return allSections.map((section, idx) => (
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
                ));
              })()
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

function LockedPromptCard({
  accessTier,
  isLoggedIn,
  userTier,
  isApproved,
  onLogin,
  onRegister,
}: {
  accessTier: 'public' | 'free' | 'premium' | 'vip';
  isLoggedIn: boolean;
  userTier: 'free' | 'premium' | 'vip' | null | undefined;
  isApproved: boolean;
  onLogin: () => void;
  onRegister: () => void;
}) {
  const tierLabel = ACCESS_TIER_LABELS[accessTier];
  let title = `Prompt ini khusus ${tierLabel}`;
  let subtitle = '';
  const buttons: React.ReactNode[] = [];

  if (!isLoggedIn) {
    subtitle = 'Login atau daftar member gratis untuk membuka akses.';
    buttons.push(
      <Button key="login" onClick={onLogin} className="gap-2"><Lock className="w-4 h-4" /> Login Member</Button>,
      <Button key="reg" variant="outline" onClick={onRegister} className="gap-2"><Sparkles className="w-4 h-4" /> Daftar Gratis</Button>,
    );
  } else if (!isApproved) {
    subtitle = 'Akun kamu sedang menunggu persetujuan admin.';
  } else {
    // logged in but tier not enough
    if (accessTier === 'premium') {
      subtitle = `Tier kamu saat ini: ${userTier?.toUpperCase() ?? '-'}. Upgrade ke Premium atau VIP untuk membuka.`;
    } else if (accessTier === 'vip') {
      subtitle = `Tier kamu saat ini: ${userTier?.toUpperCase() ?? '-'}. Upgrade ke VIP untuk membuka.`;
    } else {
      subtitle = 'Tier kamu belum memenuhi syarat akses prompt ini.';
    }
    buttons.push(
      <Button key="wa" asChild className="gap-2 bg-amber-600 hover:bg-amber-700">
        <a href="https://wa.me/6285172385644?text=Halo,%20saya%20mau%20upgrade%20akun%20member%20untuk%20akses%20Bank%20Prompt" target="_blank" rel="noopener noreferrer">
          <Crown className="w-4 h-4" /> Upgrade Sekarang
        </a>
      </Button>,
    );
  }

  return (
    <div className="rounded-xl border-2 border-dashed border-amber-500/40 bg-gradient-to-br from-amber-500/5 via-background to-purple-500/5 p-8 text-center space-y-4">
      <div className="w-16 h-16 mx-auto rounded-full bg-amber-500/20 flex items-center justify-center">
        <Lock className="w-8 h-8 text-amber-500" />
      </div>
      <div className="space-y-1">
        <Badge variant="outline" className={ACCESS_TIER_BADGE_CLASS[accessTier]}>{tierLabel}</Badge>
        <h3 className="text-xl font-bold text-foreground">{title}</h3>
        <p className="text-sm text-muted-foreground max-w-md mx-auto">{subtitle}</p>
      </div>
      <div className="flex flex-wrap gap-2 justify-center pt-2">{buttons}</div>

      {/* Blurred preview to tease */}
      <div className="mt-6 rounded-lg border bg-zinc-900 text-zinc-100 overflow-hidden text-left">
        <div className="px-5 py-3 border-b border-zinc-700">
          <span className="text-sm font-medium text-purple-400">Prompt</span>
        </div>
        <pre className="p-5 text-sm font-mono whitespace-pre-wrap leading-relaxed blur-sm select-none pointer-events-none">
          {`Isi prompt disembunyikan.\nUpgrade akun kamu untuk melihat prompt lengkap dan tombol copy.\n\n• Ratusan prompt siap pakai\n• Update rutin dari pakhusnul.id\n• Akses cepat 1-klik copy`}
        </pre>
      </div>
    </div>
  );
}

export default BankPromptDetail;
