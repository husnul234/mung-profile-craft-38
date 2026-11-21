import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Copy, Check, Calendar, Tag, Lightbulb, ExternalLink, Download, ShoppingCart, Play, Image, ChevronLeft, ChevronRight, Lock, Star } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useAiSkillDetail, useCheckSkillPurchase } from '@/hooks/useAiSkills';
import { useToast } from '@/hooks/use-toast';
import { useMemberAuth } from '@/hooks/useMemberAuth';
import { canAccessTier } from '@/lib/promptAccess';
import { ResourceAccessButton } from '@/components/ResourceAccessButton';
import { ThumbnailFallback } from '@/components/ThumbnailFallback';
import { downloadMarkdownSkill } from '@/lib/markdownDownload';
import { useSocialLocker } from '@/components/SocialLockerProvider';

// Helper: format rupiah
function formatRp(val: number) {
  return 'Rp ' + val.toLocaleString('id-ID');
}

// Helper: YouTube embed URL
function getYouTubeEmbed(url: string) {
  const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([^&?/\s]+)/);
  if (match) return `https://www.youtube.com/embed/${match[1]}`;
  return null;
}

const AiSkillDetail = () => {
  const { id } = useParams<{ id: string }>();
  const { data: skill, isLoading } = useAiSkillDetail(id);
  const { toast } = useToast();
  const { interceptClick } = useSocialLocker();
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const [galleryIdx, setGalleryIdx] = useState(0);
  const { user, profile } = useMemberAuth();
  const isApproved = !!profile?.is_approved;

  // Auto-sync / canonicalize URL to custom slug if skill has a slug and visited via UUID or different casing
  useEffect(() => {
    if (skill?.slug && id && id.toLowerCase() !== skill.slug.toLowerCase()) {
      navigate(`/ai-skill/${skill.slug}`, { replace: true });
    }
  }, [skill?.slug, id, navigate]);

  // Cek apakah user sudah membeli skill ini (gunakan UUID skill?.id)
  const resolvedSkillId = skill?.id || id;
  const { data: hasPurchased } = useCheckSkillPurchase(resolvedSkillId, user?.email);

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

  const handleBuySkill = () => {
    if (!skill) return;
    navigate(`/checkout?type=skill&id=${skill.id}`);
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

  const tier = skill.access_tier ?? 'public';
  const isPaidTier = tier === 'paid';
  const hasAccess = isPaidTier
    ? !!hasPurchased
    : canAccessTier(tier, !!user, profile?.tier, isApproved);

  const price = Number(skill.price ?? 0);
  const originalPrice = skill.original_price ? Number(skill.original_price) : null;
  const galleryImages: string[] = Array.isArray(skill.gallery_images) ? skill.gallery_images as string[] : [];
  const hasLink = !!skill.url?.trim();

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        <Link to="/ai-skills">
          <Button variant="ghost" className="gap-2">
            <ArrowLeft className="w-4 h-4" /> Back to AI Skills
          </Button>
        </Link>

        <div className="grid md:grid-cols-[380px_1fr] gap-6">
          {/* ─── LEFT: Sidebar Info + Beli ─── */}
          <div className="rounded-xl border bg-card p-5 space-y-4 h-fit">
            {/* Cover Image / Thumbnail */}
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

            {/* Judul & Badge */}
            <div className="space-y-1">
              <h1 className="text-xl font-bold text-foreground">{skill.title}</h1>
              {isPaidTier && (
                <Badge className="bg-orange-500/20 text-orange-400 border-orange-500/30 text-xs">
                  🏷️ Skill Berbayar
                </Badge>
              )}
              {!isPaidTier && skill.access_tier && (
                <Badge variant="secondary" className="capitalize text-xs font-normal">
                  {skill.access_tier} Tier
                </Badge>
              )}
            </div>

            {/* Tagline / Use Case */}
            {(skill.tagline || skill.use_case) && (
              <p className="text-sm text-purple-400 font-medium">{skill.tagline || skill.use_case}</p>
            )}

            {/* Deskripsi pendek */}
            {skill.description && <p className="text-sm text-muted-foreground">{skill.description}</p>}

            {/* Tags & Tanggal */}
            <div className="space-y-2 text-sm">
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
              {typeof skill.total_sales === 'number' && skill.total_sales > 0 && (
                <div className="flex items-center gap-2 text-muted-foreground text-xs">
                  <Star className="w-3.5 h-3.5 text-amber-400" />
                  <span>{skill.total_sales} kali dibeli</span>
                </div>
              )}
            </div>

            {/* ─── PAID: Harga + Tombol Beli ─── */}
            {isPaidTier && (
              <div className="border-t pt-4 space-y-3">
                <div className="flex items-center gap-3">
                  <span className="text-2xl font-bold text-foreground">{formatRp(price)}</span>
                  {originalPrice && originalPrice > price && (
                    <span className="text-sm text-muted-foreground line-through">{formatRp(originalPrice)}</span>
                  )}
                </div>

                {hasAccess ? (
                  <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-400 font-medium">
                    ✅ Kamu sudah memiliki skill ini
                  </div>
                ) : (
                  <Button className="w-full gap-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold" onClick={handleBuySkill}>
                    <ShoppingCart className="w-4 h-4" />
                    Beli Skill — {formatRp(price)}
                  </Button>
                )}

                <ul className="space-y-1 text-xs text-muted-foreground">
                  <li>✅ Lifetime access</li>
                  <li>✅ Update gratis selamanya</li>
                  <li>✅ Bisa dipakai di Claude, ChatGPT, Gemini</li>
                  {skill.bonus_file_url && <li>✅ Termasuk file bonus</li>}
                </ul>
              </div>
            )}
          </div>

          {/* ─── RIGHT: Konten ─── */}
          <div className="space-y-5">

            {/* Video Demo */}
            {skill.video_url && (
              <div className="rounded-xl border bg-card overflow-hidden">
                <div className="px-4 py-3 border-b flex items-center gap-2">
                  <Play className="w-4 h-4 text-purple-400" />
                  <span className="text-sm font-medium">Video Demo / Preview</span>
                </div>
                {(() => {
                  const embedUrl = getYouTubeEmbed(skill.video_url);
                  if (embedUrl) {
                    return (
                      <div className="relative aspect-video">
                        <iframe
                          src={embedUrl}
                          className="absolute inset-0 w-full h-full"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      </div>
                    );
                  }
                  return (
                    <div className="p-4">
                      <a href={skill.video_url} target="_blank" rel="noopener noreferrer">
                        <Button variant="outline" className="gap-2">
                          <ExternalLink className="w-4 h-4" /> Tonton Video Demo
                        </Button>
                      </a>
                    </div>
                  );
                })()}
              </div>
            )}

            {/* Deskripsi Panjang */}
            {skill.long_description && (
              <div className="rounded-xl border bg-card p-5 space-y-3">
                <h2 className="font-semibold text-base">Tentang Skill Ini</h2>
                <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">{skill.long_description}</p>
              </div>
            )}

            {/* For Whom + What You Get */}
            {((skill.for_whom ?? []).length > 0 || (skill.what_you_get ?? []).length > 0) && (
              <div className="grid md:grid-cols-2 gap-4">
                {(skill.for_whom ?? []).length > 0 && (
                  <div className="rounded-xl border bg-card p-5 space-y-3">
                    <h3 className="font-semibold text-sm">🎯 Cocok untuk siapa?</h3>
                    <ul className="space-y-1.5">
                      {skill.for_whom!.map((item, i) => (
                        <li key={i} className="text-sm text-muted-foreground flex gap-2">
                          <span className="text-purple-400 shrink-0">→</span> {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {(skill.what_you_get ?? []).length > 0 && (
                  <div className="rounded-xl border bg-card p-5 space-y-3">
                    <h3 className="font-semibold text-sm">🎁 Yang kamu dapatkan</h3>
                    <ul className="space-y-1.5">
                      {skill.what_you_get!.map((item, i) => (
                        <li key={i} className="text-sm text-muted-foreground flex gap-2">
                          <span className="text-emerald-400 shrink-0">✓</span> {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {/* Galeri Contoh Hasil */}
            {galleryImages.length > 0 && (
              <div className="rounded-xl border bg-card p-5 space-y-3">
                <div className="flex items-center gap-2">
                  <Image className="w-4 h-4 text-purple-400" />
                  <h2 className="font-semibold text-sm">Contoh Hasil Menggunakan Skill Ini</h2>
                </div>
                <div className="relative">
                  <img
                    src={galleryImages[galleryIdx]}
                    alt={`Contoh hasil ${galleryIdx + 1}`}
                    className="w-full rounded-lg object-contain max-h-80 bg-muted"
                  />
                  {galleryImages.length > 1 && (
                    <>
                      <button
                        onClick={() => setGalleryIdx(i => (i - 1 + galleryImages.length) % galleryImages.length)}
                        className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white rounded-full p-1.5"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setGalleryIdx(i => (i + 1) % galleryImages.length)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white rounded-full p-1.5"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                      <div className="flex justify-center gap-1.5 mt-3">
                        {galleryImages.map((_, i) => (
                          <button
                            key={i}
                            onClick={() => setGalleryIdx(i)}
                            className={`w-2 h-2 rounded-full transition-colors ${i === galleryIdx ? 'bg-purple-400' : 'bg-muted-foreground/40'}`}
                          />
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}

            {/* ─── KONTEN SKILL ─── */}
            {hasLink ? (
              /* ========================================================= */
              /* SKILL BERBASIS LINK / FILE (Prompt teks tidak dimunculkan) */
              /* ========================================================= */
              !hasAccess ? (
                /* Link terkunci (Paid belum bayar / Member belum login) */
                <div className="rounded-xl border bg-card p-8 flex flex-col items-center justify-center text-center space-y-4">
                  <div className="w-14 h-14 bg-orange-500/10 text-orange-500 rounded-2xl flex items-center justify-center border border-orange-500/20">
                    <Lock className="w-7 h-7" />
                  </div>
                  <div className="space-y-1.5 max-w-md">
                    <h3 className="font-bold text-lg text-foreground">Link Akses & File Terkunci</h3>
                    <p className="text-sm text-muted-foreground">
                      {isPaidTier
                        ? 'Beli skill ini sekarang untuk mendapatkan tautan akses file / resource materi lengkap secara instan.'
                        : 'Silakan login sebagai member untuk membuka link akses materi skill ini.'}
                    </p>
                  </div>
                  {isPaidTier ? (
                    <Button size="lg" className="gap-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold px-6 shadow-md" onClick={handleBuySkill}>
                      <ShoppingCart className="w-4 h-4" />
                      Beli Akses Skill — {formatRp(price)}
                    </Button>
                  ) : (
                    <ResourceAccessButton
                      accessTier={tier}
                      isLoggedIn={!!user}
                      memberTier={profile?.tier}
                      isApproved={isApproved}
                    />
                  )}
                </div>
              ) : (
                /* Link terbuka (Sudah punya akses) */
                <div className="space-y-4">
                  <div className="rounded-xl border border-primary/30 bg-primary/5 p-6 space-y-4 shadow-xs">
                    <div className="flex items-start justify-between gap-4 flex-wrap">
                      <div className="space-y-1">
                        <Badge className="bg-primary/20 text-primary border-primary/30 text-xs mb-1">
                          🔗 Link Akses Tersedia
                        </Badge>
                        <h3 className="font-bold text-lg text-foreground">
                          Tautan File / Sumber AI Skill
                        </h3>
                        <p className="text-xs text-muted-foreground">
                          Klik tombol di bawah ini untuk membuka atau mengunduh resource materi skill ini.
                        </p>
                      </div>
                      <a href={skill.url!} target="_blank" rel="noopener noreferrer">
                        <Button size="lg" className="gap-2 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold shadow-sm">
                          <ExternalLink className="w-4 h-4" /> Buka / Akses Link Skill
                        </Button>
                      </a>
                    </div>
                    <div className="p-3 rounded-lg bg-background/80 border text-xs text-muted-foreground font-mono break-all flex items-center justify-between gap-2">
                      <span className="truncate">{skill.url}</span>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 text-xs shrink-0"
                        onClick={() => {
                          navigator.clipboard.writeText(skill.url!);
                          toast({ title: 'Link Tersalin', description: 'Tautan berhasil disalin ke clipboard.' });
                        }}
                      >
                        Salin Link
                      </Button>
                    </div>
                  </div>

                  {skill.how_to_use && (
                    <div className="rounded-lg border border-purple-500/30 bg-purple-600/10 p-4 flex items-start gap-3">
                      <Lightbulb className="w-5 h-5 text-purple-400 shrink-0 mt-0.5" />
                      <p className="text-sm text-foreground/90">
                        <strong>Petunjuk Penggunaan:</strong> {skill.how_to_use}
                      </p>
                    </div>
                  )}

                  {skill.bonus_file_url && (
                    <div className="rounded-xl border bg-card p-4 flex items-center justify-between gap-3">
                      <div>
                        <p className="font-medium text-sm">📎 File Bonus Tersedia</p>
                        <p className="text-xs text-muted-foreground">File tambahan untuk melengkapi skill ini</p>
                      </div>
                      <a href={skill.bonus_file_url} target="_blank" rel="noopener noreferrer">
                        <Button size="sm" variant="outline" className="gap-2">
                          <Download className="w-4 h-4" /> Download Bonus
                        </Button>
                      </a>
                    </div>
                  )}
                </div>
              )
            ) : (
              /* ========================================================= */
              /* SKILL BERBASIS MARKDOWN PROMPT (Teks instruksi sistem)    */
              /* ========================================================= */
              !hasAccess && isPaidTier ? (
                /* Paid tapi belum beli: preview blur + CTA */
                <div className="rounded-xl border bg-card overflow-hidden">
                  <div className="flex items-center justify-between px-5 py-3 border-b flex-wrap gap-2">
                    <span className="text-sm font-medium text-purple-400">🤖 {skill.title} — Preview</span>
                  </div>
                  {skill.skill_content ? (
                    <div className="relative">
                      <pre className="p-5 text-sm font-mono whitespace-pre-wrap leading-relaxed overflow-auto max-h-40 text-zinc-300 bg-zinc-900">
                        {skill.skill_content.slice(0, 400)}...
                      </pre>
                      <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-zinc-900 to-transparent" />
                      <div className="absolute inset-x-0 bottom-4 flex flex-col items-center gap-3">
                        <div className="flex items-center gap-2 text-sm text-zinc-400">
                          <Lock className="w-4 h-4" /> Konten penuh hanya untuk pembeli
                        </div>
                        <Button className="gap-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold" onClick={handleBuySkill}>
                          <ShoppingCart className="w-4 h-4" />
                          Beli Skill — {formatRp(price)}
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="p-6 text-center">
                      <Lock className="w-8 h-8 text-muted-foreground mx-auto mb-3" />
                      <Button className="gap-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold" onClick={handleBuySkill}>
                        <ShoppingCart className="w-4 h-4" />
                        Beli untuk Akses Skill — {formatRp(price)}
                      </Button>
                    </div>
                  )}
                </div>
              ) : !hasAccess && !isPaidTier ? (
                /* Non-paid tapi akses terkunci (member/premium) */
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
                /* Sudah punya akses ke Markdown prompt */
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

                      {/* How to Use */}
                      <div className="rounded-lg border border-purple-500/30 bg-purple-600/10 p-4 flex items-start gap-3">
                        <Lightbulb className="w-5 h-5 text-purple-400 shrink-0 mt-0.5" />
                        <p className="text-sm text-foreground/90">
                          <strong>Cara pakai:</strong>{' '}
                          {skill.how_to_use || 'Tempel konten ini sebagai System Prompt di Claude, Gemini, ChatGPT, atau AI tool favoritmu. Kemudian beri instruksi/pertanyaan sesuai kebutuhan.'}
                        </p>
                      </div>

                      {/* Bonus File */}
                      {skill.bonus_file_url && (
                        <div className="rounded-xl border bg-card p-4 flex items-center justify-between gap-3">
                          <div>
                            <p className="font-medium text-sm">📎 File Bonus Tersedia</p>
                            <p className="text-xs text-muted-foreground">File tambahan untuk melengkapi skill ini</p>
                          </div>
                          <a href={skill.bonus_file_url} target="_blank" rel="noopener noreferrer">
                            <Button size="sm" variant="outline" className="gap-2">
                              <Download className="w-4 h-4" /> Download Bonus
                            </Button>
                          </a>
                        </div>
                      )}
                    </>
                  )}
                </>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AiSkillDetail;
