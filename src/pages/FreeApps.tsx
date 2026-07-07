import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ExternalLink, AppWindow, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useFreeApps } from '@/hooks/useFreeApps';
import { useAnalytics } from '@/hooks/useAnalytics';
import { useMemberAuth } from '@/hooks/useMemberAuth';
import { canAccessTier, ACCESS_TIER_BADGE_CLASS, ACCESS_TIER_LABELS } from '@/lib/promptAccess';
import { LockedActionButton } from '@/components/TierGate';

const FreeApps = () => {
  const { data: apps, isLoading } = useFreeApps();
  const { trackView, trackClick } = useAnalytics();
  const { user, profile } = useMemberAuth();
  const isApproved = !!profile?.is_approved;
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => { trackView('free_apps_page'); }, [trackView]);

  const activeApps = apps?.filter(a => a.is_active) ?? [];

  return (
    <div className="min-h-screen bg-background">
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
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
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {activeApps.map(app => {
                const tier = app.access_tier ?? 'public';
                const hasAccess = canAccessTier(tier, !!user, profile?.tier, isApproved);
                return (
                <div
                  key={app.id}
                  className="rounded-xl border bg-card overflow-hidden flex flex-col group hover:shadow-lg transition-shadow"
                >
                  <div className="relative w-full aspect-video bg-muted overflow-hidden">
                    {app.image_url ? (
                      <img src={app.image_url} alt={app.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" loading="lazy" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <AppWindow className="w-12 h-12 text-muted-foreground/40" />
                      </div>
                    )}
                    <span className={`absolute top-2 right-2 text-[11px] px-2 py-0.5 rounded-full font-semibold ${
                      app.pricing_type === 'paid' ? 'bg-amber-500 text-white' : 'bg-emerald-500 text-white'
                    }`}>
                      {app.pricing_type === 'paid'
                        ? (app.price ? `Rp ${app.price.toLocaleString('id-ID')}` : 'PAID')
                        : 'FREE'}
                    </span>
                    <Badge variant="outline" className={`absolute top-2 left-2 gap-1 text-[10px] ${ACCESS_TIER_BADGE_CLASS[tier]}`}>
                      {tier !== 'public' && <Lock className="w-3 h-3" />}
                      {ACCESS_TIER_LABELS[tier]}
                    </Badge>
                  </div>

                  <div className="p-4 flex flex-col flex-1 gap-2">
                    <h3 className="font-semibold text-foreground line-clamp-2">{app.title}</h3>
                    {app.description && (
                      <div>
                        <p className={`text-sm text-muted-foreground ${expandedId === app.id ? '' : 'line-clamp-2'}`}>{app.description}</p>
                        <button onClick={() => setExpandedId(expandedId === app.id ? null : app.id)} className="text-xs text-primary hover:underline mt-1">
                          {expandedId === app.id ? 'Lebih sedikit' : 'Selengkapnya'}
                        </button>
                      </div>
                    )}
                    <div className="flex items-center gap-2 mt-auto pt-3">
                      <a href={app.url} target="_blank" rel="noopener noreferrer"
                        onClick={() => trackClick('free_apps_page', 'app_preview', app.id, app.title)}
                        className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-md border border-border hover:bg-muted transition-colors">
                        <ExternalLink className="w-3.5 h-3.5" /> Preview
                      </a>
                      {app.access_url && (
                        hasAccess ? (
                          <a href={app.access_url} target="_blank" rel="noopener noreferrer"
                            onClick={() => trackClick('free_apps_page', 'app_access', app.id, app.title)}
                            className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-md bg-primary text-primary-foreground hover:bg-primary/90 transition-colors">
                            Dapatkan Akses
                          </a>
                        ) : (
                          <div className="flex-1">
                            <LockedActionButton accessTier={tier} isLoggedIn={!!user} isApproved={isApproved} />
                          </div>
                        )
                      )}
                    </div>
                  </div>
                </div>
                );
              })}
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default FreeApps;
