import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Copy, Check, Calendar, Tag, Lightbulb, ExternalLink, Download } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useAiSkillDetail } from '@/hooks/useAiSkills';
import { useToast } from '@/hooks/use-toast';
import { useMemberAuth } from '@/hooks/useMemberAuth';
import { canAccessTier } from '@/lib/promptAccess';
import { ResourceAccessButton } from '@/components/ResourceAccessButton';
import { Lock } from 'lucide-react';
import { ThumbnailFallback } from '@/components/ThumbnailFallback';
import { downloadMarkdownSkill } from '@/lib/markdownDownload';
import { useSocialLocker } from '@/components/SocialLockerProvider';

const AiSkillDetail = () => {
  const { id } = useParams<{ id: string }>();
  const { data: skill, isLoading } = useAiSkillDetail(id!);
  const { toast } = useToast();
  const { interceptClick } = useSocialLocker();
  const [copied, setCopied] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const { user, profile } = useMemberAuth();
  const isApproved = !!profile?.is_approved;

  const doCopyContent = async () => {
    if (!skill || !skill.skill_content) return;
    await navigator.clipboard.writeText(skill.skill_content);
    setCopied(true);
    toast({ title: 'Copied!', description: 'AI Skill berhasil disalin ke clipboard.' });
    setTimeout(() => setCopied(false), 2000);
  };

  const copyContent = () => {
    if (!skill) return;
    const t = skill.access_tier ?? 'public';
    if (t === 'public') {
      interceptClick(undefined, {
        title: `Salin ${skill.title}`,
        section: 'ai_skills',
        onUnlocked: () => { doCopyContent(); },
      });
    } else {
      doCopyContent();
    }
  };

  const doDownload = () => {
    if (!skill || !skill.skill_content) return;
    const filename = downloadMarkdownSkill(skill.title, skill.skill_content);
    setDownloaded(true);
    toast({
      title: 'Download Dimulai',
      description: `File "${filename}" berhasil diunduh.`,
    });
    setTimeout(() => setDownloaded(false), 2000);
  };

  const handleDownload = () => {
    if (!skill) return;
    const t = skill.access_tier ?? 'public';
    if (t === 'public') {
      interceptClick(undefined, {
        title: `${skill.title} (.md)`,
        section: 'ai_skills',
        onUnlocked: doDownload,
      });
    } else {
      doDownload();
    }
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

  if (!skill) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <p className="text-muted-foreground">AI Skill tidak ditemukan.</p>
          <Link to="/ai-skills"><Button variant="outline">Kembali</Button></Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        <Link to="/ai-skills">
          <Button variant="ghost" className="gap-2">
            <ArrowLeft className="w-4 h-4" /> Back to AI Skills
          </Button>
        </Link>

        {(() => {
          const tier = skill.access_tier ?? 'public';
          const hasAccess = canAccessTier(tier, !!user, profile?.tier, isApproved);
          return (
            <div className="grid md:grid-cols-[360px_1fr] gap-6">
              <div className="rounded-xl border bg-card p-5 space-y-4 h-fit">
            {skill.image_url ? (
              <img
                src={skill.image_url}
                alt={skill.title}
                loading="lazy"
                className="w-full rounded-lg object-cover aspect-video"
              />
            ) : (
              <div className="w-full aspect-video rounded-lg overflow-hidden flex items-center justify-center relative">
                <ThumbnailFallback title={skill.title} />
              </div>
            )}
            <div className="space-y-1">
              <h1 className="text-xl font-bold text-foreground flex items-center gap-2 flex-wrap">
                {skill.title}
              </h1>
              {skill.access_tier && (
                <Badge variant="secondary" className="capitalize text-xs font-normal">
                  {skill.access_tier} Tier
                </Badge>
              )}
            </div>
            {skill.use_case && (
              <p className="text-sm text-purple-400 font-medium">{skill.use_case}</p>
            )}
            {skill.description && <p className="text-sm text-muted-foreground">{skill.description}</p>}

            <div className="space-y-2 text-sm">
              {skill.prompt_categories && (
                <div className="flex items-center gap-2">
                  <Tag className="w-4 h-4 text-muted-foreground" />
                  <Badge variant="secondary" className="bg-purple-600/20 text-purple-400 border-purple-500/30">
                    {skill.prompt_categories.name}
                  </Badge>
                </div>
              )}
              {(skill.tags ?? []).length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {skill.tags.map(tag => (
                    <Badge key={tag} variant="outline" className="text-xs">{tag}</Badge>
                  ))}
                </div>
              )}
              <div className="flex items-center gap-2 text-muted-foreground">
                <Calendar className="w-4 h-4" />
                <span>{new Date(skill.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            {!hasAccess ? (
              <div className="rounded-xl border bg-card p-6 flex flex-col items-center justify-center text-center space-y-4">
                <div className="w-12 h-12 bg-amber-500/20 text-amber-500 rounded-full flex items-center justify-center">
                  <Lock className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg">Akses Terkunci</h3>
                  <p className="text-sm text-muted-foreground mb-4">Anda perlu upgrade atau login untuk melihat isi skill ini.</p>
                  <ResourceAccessButton
                    accessTier={tier}
                    isLoggedIn={!!user}
                    memberTier={profile?.tier}
                    isApproved={isApproved}
                  />
                </div>
              </div>
            ) : (
              <>
                {skill.skill_content && (
                  <>
                    <div className="rounded-xl border bg-zinc-900 text-zinc-100 overflow-hidden">
                      <div className="flex items-center justify-between px-5 py-3 border-b border-zinc-700 flex-wrap gap-2">
                        <span className="text-sm font-medium text-purple-400">
                          🤖 {skill.title} — AI Skill Siap Pakai
                        </span>
                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            className="gap-2 bg-zinc-800 border-zinc-700 text-zinc-200 hover:bg-zinc-700 hover:text-white"
                            onClick={handleDownload}
                            title="Download sebagai file .md"
                          >
                            {downloaded ? <Check className="w-4 h-4 text-emerald-400" /> : <Download className="w-4 h-4 text-purple-400" />}
                            {downloaded ? 'Downloaded!' : 'Download .md'}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="gap-2 bg-zinc-800 border-zinc-700 text-zinc-200 hover:bg-zinc-700 hover:text-white"
                            onClick={copyContent}
                            title="Salin isi skill ke clipboard"
                          >
                            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-purple-400" />}
                            {copied ? 'Copied!' : 'Copy Skill'}
                          </Button>
                        </div>
                      </div>
                      <pre className="p-5 text-sm font-mono whitespace-pre-wrap leading-relaxed overflow-auto max-h-[70vh]">
                        {skill.skill_content}
                      </pre>
                    </div>

                    <div className="rounded-lg border border-purple-500/30 bg-purple-600/10 p-4 flex items-start gap-3">
                      <Lightbulb className="w-5 h-5 text-purple-400 shrink-0 mt-0.5" />
                      <p className="text-sm text-foreground/90">
                        <strong>Cara pakai:</strong> Tempel konten ini sebagai <em>System Prompt</em> di Claude, Gemini, ChatGPT, atau AI tool favoritmu. Kemudian beri instruksi/pertanyaan sesuai kebutuhan.
                      </p>
                    </div>
                  </>
                )}

                {skill.url && (
                  <div className="rounded-xl border bg-card p-5 space-y-3">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div className="flex items-center gap-2 text-foreground font-medium text-sm">
                        <ExternalLink className="w-4 h-4 text-purple-400" />
                        <span>Link Platform / Sumber AI Eksternal</span>
                      </div>
                      <a href={skill.url} target="_blank" rel="noopener noreferrer">
                        <Button size="sm" className="gap-2">
                          <ExternalLink className="w-4 h-4" /> Buka Link
                        </Button>
                      </a>
                    </div>
                    <p className="text-xs text-muted-foreground break-all">{skill.url}</p>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
        );
        })()}
      </div>
    </div>
  );
};

export default AiSkillDetail;
