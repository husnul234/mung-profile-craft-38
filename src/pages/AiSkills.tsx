import { useState } from 'react';
import { PublicLayout } from '@/components/public/PublicLayout';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Eye, ArrowLeft, BookOpen, ExternalLink, ShieldCheck, Download, ShoppingCart } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAiSkills } from '@/hooks/useAiSkills';
import { useAiSkillCategories } from '@/hooks/useAiSkills';
import { useMemberAuth } from '@/hooks/useMemberAuth';
import { canAccessTier } from '@/lib/promptAccess';
import { MembershipBadge, ResourceAccessButton } from '@/components/ResourceAccessButton';
import { ThumbnailFallback } from '@/components/ThumbnailFallback';
import { useToast } from '@/hooks/use-toast';
import { downloadMarkdownSkill } from '@/lib/markdownDownload';
import { useSocialLocker } from '@/components/SocialLockerProvider';

const AiSkills = () => {
  const { toast } = useToast();
  const { interceptClick } = useSocialLocker();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [tierFilter, setTierFilter] = useState('all');

  const { data: categories, isLoading: catLoading } = useAiSkillCategories();
  const { data: skills, isLoading } = useAiSkills(
    categoryFilter !== 'all' ? categoryFilter : undefined,
    search || undefined
  );

  const { user, profile } = useMemberAuth();
  const isApproved = !!profile?.is_approved;

  // Filter by tier
  const filteredSkills = tierFilter === 'all'
    ? skills
    : skills?.filter(s => s.access_tier === tierFilter);

  return (
    <PublicLayout>
      <header className="border-b bg-card">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between gap-3 mb-3 flex-wrap">
            <Link to="/">
              <Button variant="ghost" className="gap-2">
                <ArrowLeft className="w-4 h-4" /> Kembali ke Beranda
              </Button>
            </Link>
            <Link to="/bank-prompt">
              <Button variant="outline" size="sm" className="gap-2">
                <BookOpen className="w-4 h-4" /> Bank Prompt
              </Button>
            </Link>
          </div>
          <h1 className="text-2xl font-bold text-foreground">
            🤖 AI Skills <span className="text-muted-foreground font-normal text-lg">by pakhusnul.id</span>
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Kumpulan instruksi sistem dan AI Skills siap pakai untuk mempercepat kerja Anda.
          </p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Cari AI Skill..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={tierFilter} onValueChange={setTierFilter}>
            <SelectTrigger className="w-full sm:w-40">
              <SelectValue placeholder="Semua Akses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Akses</SelectItem>
              <SelectItem value="public">🟢 Gratis Publik</SelectItem>
              <SelectItem value="free">🔵 Member Free</SelectItem>
              <SelectItem value="paid">🟠 Berbayar</SelectItem>
              <SelectItem value="premium">⭐ Premium</SelectItem>
            </SelectContent>
          </Select>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-full sm:w-48">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {(categories ?? []).map(c => (
                <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {isLoading || catLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-4 sm:gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-72 rounded-xl" />
            ))}
          </div>
        ) : !skills || skills.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">Belum ada AI Skill tersedia.</div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-4 sm:gap-6">
            {(tierFilter === 'all' ? skills : skills.filter(s => s.access_tier === tierFilter)).map(skill => {
              const tier = skill.access_tier ?? 'public';
              const isPaidTier = tier === 'paid';
              const hasAccess = isPaidTier ? false : canAccessTier(tier, !!user, profile?.tier, isApproved);
              const price = Number(skill.price ?? 0);

              const skillTargetUrl = `/ai-skill/${skill.slug || skill.id}`;

              return (
                <div key={skill.id} className="portfolio-theme font-manrope flex flex-col h-full group bg-transparent">
                  <Link to={skillTargetUrl} className="block relative w-full aspect-[4/3] bg-portfolio-surface/20 rounded-xl overflow-hidden mb-5 shrink-0 border border-portfolio-surface/50 transition-colors group-hover:border-portfolio-accent/50 shadow-sm">
                    {skill.image_url ? (
                      <img src={skill.image_url} alt={skill.title} loading="lazy" className="w-full h-full object-cover transition-transform duration-700 ease-in-out group-hover:scale-105" />
                    ) : (
                      <ThumbnailFallback title={skill.title} />
                    )}
                    <MembershipBadge tier={tier} className="absolute top-2 right-2 z-10" />
                    {/* Harga badge untuk paid skill */}
                    {isPaidTier && price > 0 && (
                      <div className="absolute bottom-2 left-2 bg-orange-500 text-white text-xs font-bold px-2 py-0.5 rounded-md z-10">
                        {'Rp ' + price.toLocaleString('id-ID')}
                      </div>
                    )}
                  </Link>

                  <div className="flex flex-col flex-1 px-1">
                    {skill.ai_skill_categories && (
                      <div className="flex items-center gap-2 mb-2.5 text-[10px] font-bold uppercase tracking-wider text-portfolio-accent">
                        <span>{skill.ai_skill_categories.name}</span>
                      </div>
                    )}

                    <Link to={skillTargetUrl}>
                      <h3 className="font-sora text-sm sm:text-base font-bold text-portfolio-highlight mb-3 line-clamp-2 group-hover:text-portfolio-accent transition-colors leading-tight">
                        {skill.title}
                      </h3>
                    </Link>

                    {(skill.tagline || skill.use_case || skill.description) && (
                      <p className="text-portfolio-highlight/70 text-sm mb-5 line-clamp-2 leading-relaxed">
                        {skill.tagline || skill.use_case || skill.description}
                      </p>
                    )}

                    <div className="mt-auto flex flex-col gap-3 pt-2 border-t border-portfolio-surface/30">
                      {(skill.tags ?? []).length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {skill.tags.slice(0, 4).map(tag => (
                            <span key={tag} className="text-[10px] px-2 py-1 rounded bg-portfolio-surface text-portfolio-highlight/90 font-medium">{tag}</span>
                          ))}
                        </div>
                      )}
                      <div className="flex flex-col gap-2 mt-2 w-full">
                        {isPaidTier ? (
                          /* Paid Skill CTA */
                          <Link to={skillTargetUrl} className="w-full">
                            <Button size="sm" className="w-full gap-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold">
                              <ShoppingCart className="w-4 h-4" />
                              {hasAccess ? 'Lihat Skill' : `Beli — ${'Rp ' + price.toLocaleString('id-ID')}`}
                            </Button>
                          </Link>
                        ) : !hasAccess ? (
                          <ResourceAccessButton
                            accessTier={tier}
                            isLoggedIn={!!user}
                            memberTier={profile?.tier}
                            isApproved={isApproved}
                          />
                        ) : (
                          <div className="flex gap-2 w-full">
                            {skill.url ? (
                              /* Skill berbasis Link/File - jangan tampilkan download .md agar tidak membingungkan */
                              <>
                                <Link to={skillTargetUrl} className="flex-1">
                                  <Button variant="outline" size="sm" className="w-full gap-2 border-portfolio-surface/50 text-portfolio-highlight hover:bg-portfolio-surface hover:text-portfolio-accent">
                                    <Eye className="w-4 h-4" /> Detail
                                  </Button>
                                </Link>
                                <a
                                  href={skill.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="flex-1"
                                  onClick={(e) => {
                                    if (tier === 'public') interceptClick(e, { url: skill.url!, title: skill.title, section: 'ai_skills' });
                                  }}
                                >
                                  <Button variant="default" size="sm" className="w-full gap-2">
                                    <ExternalLink className="w-4 h-4" /> Buka Link
                                  </Button>
                                </a>
                              </>
                            ) : (
                              /* Skill berbasis teks prompt Markdown */
                              <>
                                <Link to={skillTargetUrl} className="flex-1">
                                  <Button variant="outline" size="sm" className="w-full gap-2 border-portfolio-surface/50 text-portfolio-highlight hover:bg-portfolio-surface hover:text-portfolio-accent">
                                    <Eye className="w-4 h-4" /> Lihat Skill
                                  </Button>
                                </Link>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="px-2.5 border-portfolio-surface/50 text-portfolio-highlight hover:bg-portfolio-surface hover:text-portfolio-accent shrink-0"
                                  title="Download file .md"
                                  onClick={(e) => {
                                    const runDownload = () => {
                                      const fn = downloadMarkdownSkill(skill.title, skill.skill_content || '');
                                      toast({ title: 'Download Dimulai', description: `File ${fn} berhasil diunduh.` });
                                    };
                                    if (tier === 'public') {
                                      interceptClick(e, { title: `${skill.title} (.md)`, section: 'ai_skills', onUnlocked: runDownload });
                                    } else {
                                      runDownload();
                                    }
                                  }}
                                >
                                  <Download className="w-4 h-4" />
                                </Button>
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </PublicLayout>
  );
};

export default AiSkills;

