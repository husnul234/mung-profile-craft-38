import { useEffect } from 'react';
import { PublicLayout } from '@/components/public/PublicLayout';
import { Link } from 'react-router-dom';
import { ArrowLeft, ExternalLink, Sparkles, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useCustomGpts } from '@/hooks/useCustomGpts';
import { useAnalytics } from '@/hooks/useAnalytics';
import { useMemberAuth } from '@/hooks/useMemberAuth';
import { canAccessTier } from '@/lib/promptAccess';
import { MembershipBadge, ResourceAccessButton } from '@/components/ResourceAccessButton';


const CustomGpts = () => {
  const { data: items, isLoading } = useCustomGpts();
  const { trackView, trackClick } = useAnalytics();
  const { user, profile } = useMemberAuth();
  const isApproved = !!profile?.is_approved;

  useEffect(() => { trackView('custom_gpts_page'); }, [trackView]);

  const activeItems = items?.filter(a => a.is_active) ?? [];

  return (
    <PublicLayout>
      <header className="border-b bg-card">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <Link to="/"><Button variant="ghost" className="gap-2 mb-3"><ArrowLeft className="w-4 h-4" /> Kembali ke Beranda</Button></Link>
          <h1 className="text-2xl font-bold text-foreground">✨ CustomGPT / Gems <span className="text-muted-foreground font-normal text-lg">by pakhusnul.id</span></h1>
          <p className="text-muted-foreground mt-1 text-sm">Koleksi Custom GPT yang bisa langsung kamu gunakan</p>
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-4 py-6">
        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-4 sm:gap-6">
            {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-64 rounded-xl" />)}
          </div>
        ) : activeItems.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">Belum ada CustomGPT tersedia.</div>
        ) : (
          <>
            <p className="text-sm text-muted-foreground mb-6">{activeItems.length} GPT tersedia</p>
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-4 sm:gap-6">
              {activeItems.map(item => {
                const tier = item.access_tier ?? 'public';
                const hasAccess = canAccessTier(tier, !!user, profile?.tier, isApproved);
                return (
                  <div key={item.id} className="portfolio-theme font-manrope flex flex-col h-full group bg-transparent">
                    <div className="relative w-full aspect-video bg-portfolio-surface/20 rounded-xl overflow-hidden mb-5 shrink-0 border border-portfolio-surface/50 transition-colors group-hover:border-portfolio-accent/50 shadow-sm">
                      {item.image_url ? (
                        <img src={item.image_url} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" loading="lazy" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Sparkles className="w-10 h-10 text-portfolio-accent opacity-30" />
                        </div>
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
                      <h3 className="font-sora text-sm sm:text-base font-bold text-portfolio-highlight mb-3 line-clamp-2 group-hover:text-portfolio-accent transition-colors leading-tight">
                        {item.title}
                      </h3>
                      {item.description && (
                        <p className="text-portfolio-highlight/70 text-sm mb-5 line-clamp-2 leading-relaxed">
                          {item.description}
                        </p>
                      )}
                      <div className="mt-auto pt-2 border-t border-portfolio-surface/30">
                        <ResourceAccessButton
                          accessTier={tier}
                          isLoggedIn={!!user}
                          memberTier={profile?.tier}
                          isApproved={isApproved}
                          href={hasAccess ? item.url : null}
                          openLabel="Buka GPT"
                          onOpen={() => trackClick('custom_gpts_page', 'gpt_click', item.id, item.title)}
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

export default CustomGpts;
