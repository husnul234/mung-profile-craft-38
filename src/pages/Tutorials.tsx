import { useState, useEffect, useMemo } from 'react';
import { PublicLayout } from '@/components/public/PublicLayout';
import { Link } from 'react-router-dom';
import { Search, ArrowLeft, Play, ExternalLink, Clock, Monitor, Lock } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useTutorials } from '@/hooks/useTutorials';
import { useAnalytics } from '@/hooks/useAnalytics';
import { useMemberAuth } from '@/hooks/useMemberAuth';
import { canAccessTier } from '@/lib/promptAccess';
import { MembershipBadge, ResourceAccessButton } from '@/components/ResourceAccessButton';
import { ThumbnailFallback } from '@/components/ThumbnailFallback';
import { useSocialLocker } from '@/components/SocialLockerProvider';


const getYouTubeThumbnail = (url: string): string | null => {
  const regExp = /^.*(youtu\.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return match && match[2].length === 11
    ? `https://img.youtube.com/vi/${match[2]}/mqdefault.jpg`
    : null;
};

const Tutorials = () => {
  const [search, setSearch] = useState('');
  const [platformFilter, setPlatformFilter] = useState('all');
  const { data: tutorials, isLoading } = useTutorials();
  const { trackView, trackClick } = useAnalytics();
  const { interceptClick } = useSocialLocker();
  const { user, profile } = useMemberAuth();
  const isApproved = !!profile?.is_approved;

  useEffect(() => { trackView('tutorials_page'); }, [trackView]);

  const platforms = useMemo(() => {
    if (!tutorials) return [];
    return Array.from(new Set(tutorials.map(t => t.platform || 'YouTube')));
  }, [tutorials]);

  const filtered = useMemo(() => {
    if (!tutorials) return [];
    return tutorials.filter(t => {
      if (search && !t.title.toLowerCase().includes(search.toLowerCase())) return false;
      if (platformFilter !== 'all' && (t.platform || 'YouTube') !== platformFilter) return false;
      return true;
    });
  }, [tutorials, search, platformFilter]);

  return (
    <PublicLayout>
      <header className="border-b bg-card">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <Link to="/"><Button variant="ghost" className="gap-2 mb-3"><ArrowLeft className="w-4 h-4" /> Kembali ke Beranda</Button></Link>
          <h1 className="text-2xl font-bold text-foreground">🎬 Video Tutorials <span className="text-muted-foreground font-normal text-lg">by pakhusnul.id</span></h1>
          <p className="text-muted-foreground mt-1 text-sm">Koleksi tutorial video pilihan untuk meningkatkan skill Anda</p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Cari tutorial..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
          </div>
          <Select value={platformFilter} onValueChange={setPlatformFilter}>
            <SelectTrigger className="w-full sm:w-48"><SelectValue placeholder="All Platforms" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Platforms</SelectItem>
              {platforms.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        {!isLoading && (
          <p className="text-sm text-muted-foreground">
            Menampilkan {filtered.length} dari {tutorials?.length ?? 0} tutorial
          </p>
        )}

        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-4 sm:gap-6">
            {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-72 rounded-xl" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">Tidak ada tutorial ditemukan.</div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-4 sm:gap-6">
            {filtered.map(tutorial => {
              const thumbnail = tutorial.thumbnail_url || getYouTubeThumbnail(tutorial.url);
              const tier = tutorial.access_tier ?? 'public';
              const hasAccess = canAccessTier(tier, !!user, profile?.tier, isApproved);

              const cardInner = (
                <>
                  <div className="relative w-full aspect-video bg-portfolio-surface/20 rounded-xl overflow-hidden mb-5 shrink-0 border border-portfolio-surface/50 transition-colors group-hover:border-portfolio-accent/50 shadow-sm">
                    {thumbnail ? (
                      <img src={thumbnail} alt={tutorial.title} className="w-full h-full object-cover transition-transform duration-700 ease-in-out group-hover:scale-105" loading="lazy" />
                    ) : (
                      <ThumbnailFallback title={tutorial.title} />
                    )}
                    {hasAccess ? (
                      <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <div className="w-14 h-14 rounded-full bg-portfolio-accent flex items-center justify-center">
                          <Play className="w-6 h-6 text-portfolio-bg fill-portfolio-bg ml-0.5" />
                        </div>
                      </div>
                    ) : (
                      <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                        <div className="w-14 h-14 rounded-full bg-amber-500/90 flex items-center justify-center">
                          <Lock className="w-6 h-6 text-white" />
                        </div>
                      </div>
                    )}
                    <MembershipBadge tier={tier} className="absolute top-2 left-2 z-10" />

                    {tutorial.duration && (
                      <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-portfolio-surface/90 text-portfolio-highlight text-xs flex items-center gap-1 border border-portfolio-surface">
                        <Clock className="w-3 h-3" />{tutorial.duration}
                      </div>
                    )}
                  </div>
                  
                  <div className="flex flex-col flex-1 px-1">
                    <div className="flex items-center gap-2 mb-2.5 text-[10px] font-bold uppercase tracking-wider text-portfolio-accent">
                      <span>{tutorial.platform || 'YouTube'}</span>
                    </div>
                    
                    <h3 className="font-sora text-sm sm:text-base font-bold text-portfolio-highlight mb-3 line-clamp-2 group-hover:text-portfolio-accent transition-colors leading-tight">
                      {tutorial.title}
                    </h3>
                    
                    <div className="mt-auto pt-2 border-t border-portfolio-surface/30">
                      {!hasAccess ? (
                        <div className="pt-2">
                          <ResourceAccessButton
                            accessTier={tier}
                            isLoggedIn={!!user}
                            memberTier={profile?.tier}
                            isApproved={isApproved}
                          />
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 text-portfolio-highlight/70 text-sm">
                          <ExternalLink className="w-4 h-4" /> Tonton Video
                        </div>
                      )}
                    </div>
                  </div>
                </>
              );

              return hasAccess ? (
                <a key={tutorial.id} href={tutorial.url} target="_blank" rel="noopener noreferrer"
                  onClick={(e) => {
                    if (tier === 'public') {
                      interceptClick(e, {
                        url: tutorial.url,
                        title: tutorial.title,
                        section: 'tutorials',
                        onUnlocked: () => trackClick('tutorials_page', 'tutorial_click', tutorial.id, tutorial.title),
                      });
                    } else {
                      trackClick('tutorials_page', 'tutorial_click', tutorial.id, tutorial.title);
                    }
                  }}
                  className="portfolio-theme font-manrope flex flex-col h-full group bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-portfolio-accent rounded-xl">
                  {cardInner}
                </a>
              ) : (
                <div key={tutorial.id} className="portfolio-theme font-manrope flex flex-col h-full group bg-transparent">
                  {cardInner}
                </div>
              );
            })}
          </div>
        )}
      </main>
    </PublicLayout>
  );
};

export default Tutorials;
