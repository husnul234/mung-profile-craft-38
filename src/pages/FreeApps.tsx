import { useEffect, useState } from 'react';
import { PublicLayout } from '@/components/public/PublicLayout';
import { Link } from 'react-router-dom';
import { ArrowLeft, ExternalLink, AppWindow, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useFreeApps } from '@/hooks/useFreeApps';
import { useAnalytics } from '@/hooks/useAnalytics';
import { useMemberAuth } from '@/hooks/useMemberAuth';
import { canAccessTier } from '@/lib/promptAccess';
import { MembershipBadge, ResourceAccessButton } from '@/components/ResourceAccessButton';


const FreeApps = () => {
  const { data: apps, isLoading } = useFreeApps();
  const { trackView, trackClick } = useAnalytics();
  const { user, profile } = useMemberAuth();
  const isApproved = !!profile?.is_approved;
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => { trackView('free_apps_page'); }, [trackView]);

  const activeApps = apps?.filter(a => a.is_active) ?? [];

  return (
    <PublicLayout>
      <header className="border-b bg-card">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <Link to="/">
            <Button variant="ghost" className="gap-2 mb-3">
              <ArrowLeft className="w-4 h-4" /> Kembali ke Beranda
            </Button>
          </Link>
          <h1 className="text-2xl font-bold text-foreground">
             🚀 Apps <span className="text-muted-foreground font-normal text-lg">by pakhusnul.id</span>
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">Koleksi aplikasi yang sudah aku buat — free & paid</p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-64 rounded-xl" />
            ))}
          </div>
        ) : activeApps.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">Belum ada aplikasi tersedia.</div>
        ) : (
          <>
            <p className="text-sm text-muted-foreground mb-6">
              {activeApps.length} aplikasi tersedia
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-4 sm:gap-6">
              {activeApps.map(app => {
                const tier = app.access_tier ?? 'public';
                const hasAccess = canAccessTier(tier, !!user, profile?.tier, isApproved);
                return (
                <div
                  key={app.id}
                  className="portfolio-theme font-manrope flex flex-col h-full group bg-transparent"
                >
                  <div className="relative w-full aspect-video bg-portfolio-surface/20 rounded-xl overflow-hidden mb-5 shrink-0 border border-portfolio-surface/50 transition-colors group-hover:border-portfolio-accent/50 shadow-sm">
                    {app.image_url ? (
                      <img src={app.image_url} alt={app.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" loading="lazy" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <AppWindow className="w-12 h-12 text-muted-foreground/40" />
                      </div>
                    )}
                    {app.pricing_type === 'paid' && (
                      <span className="absolute top-2 right-2 text-[11px] px-2 py-0.5 rounded-full font-semibold bg-amber-500 text-white">
                        {app.price ? `Rp ${app.price.toLocaleString('id-ID')}` : 'BERBAYAR'}
                      </span>
                    )}
                      <MembershipBadge tier={tier} className="absolute top-2 left-2 z-10" />
                  </div>

                  <div className="flex flex-col flex-1 px-1">
                    <h3 className="font-sora text-sm sm:text-base font-bold text-portfolio-highlight mb-3 line-clamp-2 group-hover:text-portfolio-accent transition-colors leading-tight">{app.title}</h3>
                    {app.description && (
                      <div>
                        <p className={`text-portfolio-highlight/70 text-sm mb-5 leading-relaxed ${expandedId === app.id ? '' : 'line-clamp-2'}`}>{app.description}</p>
                        <button onClick={() => setExpandedId(expandedId === app.id ? null : app.id)} className="text-xs text-portfolio-accent hover:underline mt-1 font-semibold tracking-wider uppercase">
                          {expandedId === app.id ? 'Lebih sedikit' : 'Selengkapnya'}
                        </button>
                      </div>
                    )}
                    <div className="flex flex-col gap-3 mt-auto pt-4 border-t border-portfolio-surface/30">
                      {app.url && (
                        <a href={app.url} target="_blank" rel="noopener noreferrer"
                          onClick={() => trackClick('free_apps_page', 'app_preview', app.id, app.title)}
                          className="inline-flex items-center justify-center gap-1.5 text-xs font-bold uppercase tracking-wider px-3 py-2 rounded-md border border-portfolio-surface/50 text-portfolio-highlight hover:bg-portfolio-surface hover:text-portfolio-accent transition-colors">
                          <ExternalLink className="w-3.5 h-3.5" /> Preview / Demo
                        </a>
                      )}
                      <ResourceAccessButton
                        accessTier={tier}
                        isLoggedIn={!!user}
                        memberTier={profile?.tier}
                        isApproved={isApproved}
                        href={hasAccess ? app.access_url : null}
                        openLabel="Buka App"
                        unavailableLabel="Akses belum tersedia"
                        onOpen={() => trackClick('free_apps_page', 'app_access', app.id, app.title)}
                      />
                    </div>
                  </div>

                </div>
                );
              })}
            </div>
          </>
        )}
      </main>
    </PublicLayout>
  );
};

export default FreeApps;
