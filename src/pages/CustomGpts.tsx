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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-6">
            {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-64 rounded-xl" />)}
          </div>
        ) : activeItems.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">Belum ada CustomGPT tersedia.</div>
        ) : (
          <>
            <p className="text-sm text-muted-foreground mb-6">{activeItems.length} GPT tersedia</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-6">
              {activeItems.map(item => {
                const tier = item.access_tier ?? 'public';
                const hasAccess = canAccessTier(tier, !!user, profile?.tier, isApproved);
                return (
                  <div key={item.id} className="rounded-xl border bg-card overflow-hidden flex flex-col group hover:shadow-lg transition-shadow">
                    <div className="relative w-full aspect-video bg-muted overflow-hidden">
                      {item.image_url ? (
                        <img src={item.image_url} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" loading="lazy" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center"><Sparkles className="w-12 h-12 text-muted-foreground/40" /></div>
                      )}
                      <MembershipBadge tier={tier} className="absolute top-2 left-2" />
                      {!hasAccess && (
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                          <div className="w-12 h-12 rounded-full bg-amber-500/90 flex items-center justify-center">
                            <Lock className="w-5 h-5 text-white" />
                          </div>
                        </div>
                      )}
                    </div>
                    <div className="p-4 flex flex-col flex-1 gap-2">
                      <h3 className="font-semibold text-foreground line-clamp-2">{item.title}</h3>
                      {item.description && <p className="text-sm text-muted-foreground line-clamp-2">{item.description}</p>}
                      <div className="mt-auto pt-2">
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
