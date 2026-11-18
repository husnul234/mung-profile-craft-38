import { useEffect, useState, useMemo } from 'react';
import { PublicLayout } from '@/components/public/PublicLayout';
import { Link } from 'react-router-dom';
import {
  ArrowLeft, Github, ExternalLink, Globe, Code2, Search, X,
  Lock, Copy, Check, Sparkles, FolderGit2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useGithubRepos, GithubRepo } from '@/hooks/useGithubRepos';
import { useAnalytics } from '@/hooks/useAnalytics';
import { useMemberAuth } from '@/hooks/useMemberAuth';
import { canAccessTier } from '@/lib/promptAccess';
import { MembershipBadge, ResourceAccessButton } from '@/components/ResourceAccessButton';
import { useSocialLocker } from '@/components/SocialLockerProvider';
import { toast } from 'sonner';

export default function GithubRepos() {
  const { data: repos, isLoading } = useGithubRepos();
  const { trackView, trackClick } = useAnalytics();
  const { interceptClick } = useSocialLocker();
  const { user, profile } = useMemberAuth();
  const isApproved = !!profile?.is_approved;

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTier, setSelectedTier] = useState<string>('all');
  const [selectedLanguage, setSelectedLanguage] = useState<string>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    trackView('github_repos_page');
  }, [trackView]);

  const activeRepos = useMemo(() => {
    return (repos || []).filter(r => r.is_active);
  }, [repos]);

  // Extract available languages dynamically
  const languages = useMemo(() => {
    const set = new Set<string>();
    activeRepos.forEach(r => {
      if (r.language?.trim()) set.add(r.language.trim());
    });
    return Array.from(set);
  }, [activeRepos]);

  // Filtered repositories
  const filteredRepos = useMemo(() => {
    return activeRepos.filter(repo => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = repo.title.toLowerCase().includes(q);
        const matchDesc = (repo.description || '').toLowerCase().includes(q);
        const matchLang = (repo.language || '').toLowerCase().includes(q);
        const matchTech = (repo.tech_stack || []).some(t => t.toLowerCase().includes(q));
        if (!matchTitle && !matchDesc && !matchLang && !matchTech) return false;
      }
      if (selectedTier !== 'all') {
        const tier = repo.access_tier ?? 'public';
        if (tier !== selectedTier) return false;
      }
      if (selectedLanguage !== 'all') {
        if ((repo.language || '').toLowerCase() !== selectedLanguage.toLowerCase()) return false;
      }
      return true;
    });
  }, [activeRepos, searchQuery, selectedTier, selectedLanguage]);

  const handleCopyUrl = (repo: GithubRepo, hasAccess: boolean) => {
    if (!hasAccess) {
      toast.error('Akses terbatas. Silakan login atau upgrade akun untuk menyalin URL repositori ini.');
      return;
    }
    navigator.clipboard.writeText(repo.repo_url);
    setCopiedId(repo.id);
    toast.success('URL GitHub berhasil disalin!');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const hasActiveFilters = searchQuery.trim() !== '' || selectedTier !== 'all' || selectedLanguage !== 'all';

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedTier('all');
    setSelectedLanguage('all');
  };

  return (
    <PublicLayout>
      {/* Header Banner */}
      <header className="border-b bg-card">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <Link to="/">
            <Button variant="ghost" className="gap-2 mb-4 text-muted-foreground hover:text-foreground">
              <ArrowLeft className="w-4 h-4" /> Kembali ke Beranda
            </Button>
          </Link>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary mb-1">
                <Github className="w-3.5 h-3.5" />
                <span>Open Source & Code Repos</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground flex items-center gap-3">
                GitHub Repositories
                <span className="text-muted-foreground font-normal text-base sm:text-lg">by pakhusnul.id</span>
              </h1>
              <p className="text-muted-foreground text-sm sm:text-base max-w-2xl">
                Koleksi repositori source code, starter kit, template, dan skrip kodingan yang siap pakai untuk proyek Anda.
              </p>
            </div>

            {/* Stats quick pill */}
            <div className="flex items-center gap-3 bg-muted/60 dark:bg-muted/30 border rounded-xl p-3 text-xs sm:text-sm self-start md:self-auto">
              <div className="text-center px-2">
                <span className="block font-bold text-foreground text-base sm:text-lg">{activeRepos.length}</span>
                <span className="text-muted-foreground text-[11px]">Total Repo</span>
              </div>
              <div className="h-8 w-px bg-border" />
              <div className="text-center px-2">
                <span className="block font-bold text-emerald-600 dark:text-emerald-400 text-base sm:text-lg">
                  {activeRepos.filter(r => r.access_tier === 'public').length}
                </span>
                <span className="text-muted-foreground text-[11px]">Akses Publik</span>
              </div>
              <div className="h-8 w-px bg-border" />
              <div className="text-center px-2">
                <span className="block font-bold text-amber-500 text-base sm:text-lg">
                  {activeRepos.filter(r => r.access_tier !== 'public').length}
                </span>
                <span className="text-muted-foreground text-[11px]">Member Only</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8 space-y-6">
        {/* Search and Filters Toolbar */}
        <div className="bg-card border rounded-2xl p-4 sm:p-5 shadow-sm space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Cari repositori berdasarkan nama, teknologi, deskripsi, bahasa..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="pl-10 pr-10 h-10 rounded-xl text-sm"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t">
            {/* Tier filter */}
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="text-muted-foreground font-medium mr-1">Akses:</span>
              {[
                { id: 'all', label: 'Semua' },
                { id: 'public', label: 'Publik' },
                { id: 'free', label: 'Khusus Member' },
                { id: 'premium', label: 'Premium' },
                { id: 'vip', label: 'VIP' },
              ].map(t => (
                <button
                  key={t.id}
                  onClick={() => setSelectedTier(t.id)}
                  className={`px-3 py-1 rounded-lg transition-all font-medium ${
                    selectedTier === t.id
                      ? 'bg-primary text-primary-foreground shadow-xs'
                      : 'bg-muted/70 hover:bg-muted text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Language filter */}
            {languages.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <span className="text-muted-foreground font-medium mr-1">Bahasa:</span>
                <button
                  onClick={() => setSelectedLanguage('all')}
                  className={`px-3 py-1 rounded-lg transition-all font-medium ${
                    selectedLanguage === 'all'
                      ? 'bg-secondary text-secondary-foreground font-semibold'
                      : 'bg-muted/70 hover:bg-muted text-muted-foreground hover:text-foreground'
                  }`}
                >
                  Semua
                </button>
                {languages.map(lang => (
                  <button
                    key={lang}
                    onClick={() => setSelectedLanguage(lang)}
                    className={`px-3 py-1 rounded-lg transition-all font-medium ${
                      selectedLanguage.toLowerCase() === lang.toLowerCase()
                        ? 'bg-secondary text-secondary-foreground font-semibold'
                        : 'bg-muted/70 hover:bg-muted text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Active filter counter & reset */}
          {hasActiveFilters && (
            <div className="flex items-center justify-between pt-2 border-t text-xs text-muted-foreground">
              <span>Menampilkan {filteredRepos.length} dari {activeRepos.length} repositori</span>
              <Button variant="ghost" size="sm" onClick={resetFilters} className="h-6 px-2 text-xs text-primary gap-1">
                <X className="w-3.5 h-3.5" /> Reset Filter
              </Button>
            </div>
          )}
        </div>

        {/* Repos Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-64 rounded-2xl" />
            ))}
          </div>
        ) : activeRepos.length === 0 ? (
          <div className="text-center py-24 border rounded-2xl bg-card space-y-3">
            <Github className="w-12 h-12 mx-auto text-muted-foreground/40" />
            <h3 className="font-semibold text-lg text-foreground">Belum ada repositori</h3>
            <p className="text-sm text-muted-foreground">Repositori GitHub akan segera ditambahkan di sini.</p>
          </div>
        ) : filteredRepos.length === 0 ? (
          <div className="text-center py-16 border rounded-2xl bg-card space-y-3">
            <FolderGit2 className="w-10 h-10 mx-auto text-muted-foreground/50" />
            <h3 className="font-medium text-foreground">Tidak ada repositori yang cocok</h3>
            <p className="text-xs text-muted-foreground">Coba ubah kata kunci pencarian atau filter akses Anda.</p>
            <Button variant="outline" size="sm" onClick={resetFilters}>
              Reset Pencarian
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredRepos.map(repo => {
              const tier = repo.access_tier ?? 'public';
              const hasAccess = canAccessTier(tier, !!user, profile?.tier, isApproved);

              return (
                <div
                  key={repo.id}
                  className="group bg-card hover:bg-card/90 border hover:border-primary/40 rounded-2xl p-5 flex flex-col justify-between transition-all duration-200 shadow-xs hover:shadow-md relative overflow-hidden"
                >
                  {/* Subtle top ambient gradient */}
                  <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-zinc-500/20 via-primary/30 to-zinc-500/20 group-hover:from-primary/40 group-hover:via-primary/70 group-hover:to-primary/40 transition-all" />

                  <div className="space-y-3.5">
                    {/* Card Top: Badges & Language */}
                    <div className="flex items-center justify-between gap-2">
                      <MembershipBadge tier={tier} />

                      {repo.language && (
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground bg-muted px-2.5 py-0.5 rounded-full">
                          <span className="w-2 h-2 rounded-full bg-emerald-500" />
                          {repo.language}
                        </span>
                      )}
                    </div>

                    {/* Repo Title & Description */}
                    <div className="space-y-1.5">
                      <h3 className="text-base sm:text-lg font-bold text-foreground group-hover:text-primary transition-colors flex items-center gap-2">
                        <Github className="w-4 h-4 shrink-0 text-muted-foreground group-hover:text-primary transition-colors" />
                        <span className="line-clamp-1">{repo.title}</span>
                      </h3>
                      {repo.description && (
                        <p className="text-xs sm:text-sm text-muted-foreground line-clamp-3 leading-relaxed">
                          {repo.description}
                        </p>
                      )}
                    </div>

                    {/* Tech Stack Chips */}
                    {repo.tech_stack && repo.tech_stack.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {repo.tech_stack.map((tech, idx) => (
                          <span
                            key={idx}
                            className="text-[11px] px-2 py-0.5 rounded-md bg-secondary text-secondary-foreground font-mono"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Card Bottom: Actions */}
                  <div className="pt-5 mt-4 border-t space-y-2">
                    {/* Primary Button via ResourceAccessButton */}
                    <ResourceAccessButton
                      accessTier={tier}
                      isLoggedIn={!!user}
                      memberTier={profile?.tier}
                      isApproved={isApproved}
                      href={hasAccess ? repo.repo_url : null}
                      openLabel="Lihat Repo (GitHub)"
                      onOpen={() => trackClick('github_repos_page', 'repo_click', repo.id, repo.title)}
                      lockerSection="github_repos"
                      itemTitle={repo.title}
                    />

                    {/* Secondary Actions (Live Demo & Copy URL) - Copy URL hanya untuk yang memiliki akses */}
                    {(repo.demo_url || hasAccess) && (
                      <div className="flex items-center gap-2">
                        {repo.demo_url && (
                          <a
                            href={repo.demo_url}
                            target="_blank"
                            rel="noreferrer"
                            className={hasAccess ? "flex-1" : "w-full"}
                            onClick={() => trackClick('github_repos_page', 'demo_click', repo.id, repo.title)}
                          >
                            <Button
                              variant="outline"
                              size="sm"
                              className="w-full gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 hover:text-emerald-700"
                            >
                              <Globe className="w-3.5 h-3.5" /> Live Demo
                            </Button>
                          </a>
                        )}

                        {hasAccess && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              if (tier === 'public') {
                                interceptClick(e, {
                                  url: repo.repo_url,
                                  title: repo.title,
                                  section: 'github_repos',
                                  onUnlocked: () => handleCopyUrl(repo, hasAccess),
                                });
                              } else {
                                handleCopyUrl(repo, hasAccess);
                              }
                            }}
                            className={`text-xs gap-1.5 ${!repo.demo_url ? 'w-full' : 'px-3'}`}
                            title="Salin URL Repositori"
                          >
                            {copiedId === repo.id ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-500" />
                                <span>Tersalin</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" />
                                <span>{!repo.demo_url ? 'Salin URL Repo' : ''}</span>
                              </>
                            )}
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </PublicLayout>
  );
}
