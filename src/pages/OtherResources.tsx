import { useState, useMemo, useEffect } from 'react';
import { PublicLayout } from '@/components/public/PublicLayout';
import { Link } from 'react-router-dom';
import { ArrowLeft, ExternalLink, FolderOpen, Lock, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useOtherResources } from '@/hooks/useOtherResources';
import { useAnalytics } from '@/hooks/useAnalytics';
import { useMemberAuth } from '@/hooks/useMemberAuth';
import { canAccessTier } from '@/lib/promptAccess';
import { MembershipBadge, ResourceAccessButton } from '@/components/ResourceAccessButton';
import { ThumbnailFallback } from '@/components/ThumbnailFallback';


const OtherResources = () => {
  const { data: items, isLoading } = useOtherResources();
  const { trackView, trackClick } = useAnalytics();
  const { user, profile } = useMemberAuth();
  const isApproved = !!profile?.is_approved;

  useEffect(() => { trackView('other_resources_page'); }, [trackView]);

  const [search, setSearch] = useState('');

  const activeItems = useMemo(() => {
    if (!items) return [];
    let filtered = items.filter(a => a.is_active);
    if (search) {
      const q = search.toLowerCase();
      filtered = filtered.filter(a => 
        a.title.toLowerCase().includes(q) || 
        (a.description && a.description.toLowerCase().includes(q))
      );
    }
    return filtered;
  }, [items, search]);

  return (
    <PublicLayout>
      <header className="border-b bg-card">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <Link to="/"><Button variant="ghost" className="gap-2 mb-3"><ArrowLeft className="w-4 h-4" /> Kembali ke Beranda</Button></Link>
          <h1 className="text-2xl font-bold text-foreground">📂 Other Resources <span className="text-muted-foreground font-normal text-lg">by pakhusnul.id</span></h1>
          <p className="text-muted-foreground mt-1 text-sm">Resources lainnya yang mungkin berguna untukmu</p>
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-4 py-6">
        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-4 sm:gap-6">
            {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-64 rounded-xl" />)}
          </div>
        ) : activeItems.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">Belum ada resource tersedia.</div>
        ) : (
          <>
            <div className="flex flex-col sm:flex-row gap-3 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Cari resource..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>
            
            {activeItems.length === 0 ? (
              <div className="text-center py-10 text-muted-foreground">Tidak ada resource yang sesuai dengan pencarian Anda.</div>
            ) : (
              <>
                <p className="text-sm text-muted-foreground mb-6">{activeItems.length} resource tersedia</p>
                <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-4 sm:gap-6">
              {activeItems.map(item => {
                const tier = item.access_tier ?? 'public';
                const hasAccess = canAccessTier(tier, !!user, profile?.tier, isApproved);
                return (
                  <div key={item.id} className="portfolio-theme font-manrope flex flex-col h-full group bg-transparent">
                    <div className="relative w-full aspect-video bg-portfolio-surface/20 rounded-xl overflow-hidden mb-5 shrink-0 border border-portfolio-surface/50 transition-colors group-hover:border-portfolio-accent/50 shadow-sm">
                      {item.image_url ? (
                        <img src={item.image_url} alt={item.title} className="w-full h-full object-cover transition-transform duration-700 ease-in-out group-hover:scale-105" loading="lazy" />
                      ) : (
                        <ThumbnailFallback title={item.title} />
                      )}
                      <MembershipBadge tier={tier} className="absolute top-2 left-2 z-10" />
                      {!hasAccess && (
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                          <div className="w-12 h-12 rounded-full bg-amber-500/90 flex items-center justify-center">
                            <Lock className="w-5 h-5 text-white" />
                          </div>
                        </div>
                      )}
                    </div>
                    <div className="flex flex-col flex-1 px-1">
                      <h3 className="font-sora text-sm sm:text-base font-bold text-portfolio-highlight mb-3 line-clamp-2 group-hover:text-portfolio-accent transition-colors leading-tight">{item.title}</h3>
                      {item.description && <p className="text-portfolio-highlight/70 text-sm line-clamp-2">{item.description}</p>}
                      <div className="mt-auto pt-4 border-t border-portfolio-surface/30">
                        <ResourceAccessButton
                          accessTier={tier}
                          isLoggedIn={!!user}
                          memberTier={profile?.tier}
                          isApproved={isApproved}
                          href={hasAccess ? item.url : null}
                          onOpen={() => trackClick('other_resources_page', 'resource_click', item.id, item.title)}
                          lockerSection="other_resources"
                          itemTitle={item.title}
                        />
                      </div>
                    </div>

                  </div>
                );
              })}
                </div>
              </>
            )}
          </>
        )}
      </main>
    </PublicLayout>
  );
};

export default OtherResources;
