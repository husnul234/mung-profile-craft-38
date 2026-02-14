import React from 'react';
import { ProfileHeader } from '@/components/ProfileHeader';
import { Footer } from '@/components/Footer';
import { useAnalytics, useTimeTracking } from '@/hooks/useAnalytics';
import { useTheme } from '@/hooks/useTheme';
import { BlockRenderer } from '@/components/blocks/BlockRenderer';
import { useContentBlocks } from '@/hooks/useContentBlocks';
import { useLayoutPreferences } from '@/hooks/useLayoutPreferences';
import { Skeleton } from '@/components/ui/skeleton';
import { AnnouncementPopup } from '@/components/AnnouncementPopup';
import { SlotRenderer } from '@/components/blocks/SlotRenderer';
import { ExternalLink } from 'lucide-react';

// Compact card components
import { CompactWorkshopCard } from '@/components/CompactWorkshopCard';
import { CompactTutorialCard } from '@/components/CompactTutorialCard';
import { CompactProductsCard } from '@/components/CompactProductsCard';
import { CompactContactCard } from '@/components/CompactContactCard';
import { CompactResourcesCard } from '@/components/CompactResourcesCard';
import { CtaCard } from '@/components/CtaCard';
import { SesiPrivateCard } from '@/components/SesiPrivateCard';
import { GuruMahirCard } from '@/components/GuruMahirCard';
import { ComingSoonCard } from '@/components/ComingSoonCard';

const Index = () => {
  const { trackView } = useAnalytics();
  useTimeTracking('main_page');
  useTheme();
  
  const { blocks, loading: blocksLoading } = useContentBlocks();
  const { preferences, loading: preferencesLoading } = useLayoutPreferences();

  React.useEffect(() => {
    trackView('main_page');
  }, []);

  const useDynamicBlocks = preferences?.enable_block_system && blocks.length > 0;
  const isLoading = blocksLoading || preferencesLoading;

  return (
    <div className="min-h-screen text-white">
      <AnnouncementPopup />
      
      <div className="max-w-md mx-auto p-3 pt-6 pb-4">
        <div className="rounded-2xl bg-white/[0.02] backdrop-blur-sm p-4 border border-white/[0.05]">
          
          {/* Profile Header */}
          <ProfileHeader 
            name="Husnul Khuluq" 
            title="No-Code & AI Builder | Custom GPT | EduTech & Community Lead" 
            avatarUrl="https://files.catbox.moe/zesag4.jpg" 
          />

          {/* Loading State */}
          {isLoading && (
            <div className="space-y-3">
              <Skeleton className="h-14 rounded-xl" />
              <Skeleton className="h-32 rounded-xl" />
              <Skeleton className="h-32 rounded-xl" />
            </div>
          )}

          {/* Dynamic Blocks or Static Layout */}
          {!isLoading && useDynamicBlocks ? (
            <BlockRenderer editMode={false} />
          ) : !isLoading ? (
            <div className="space-y-3">
              {/* Header Slot */}
              {blocks.length > 0 && preferences?.enable_block_system && (
                <SlotRenderer blocks={blocks} position="header" />
              )}

              {/* CTA Buttons - Side by side */}
              <div className="grid grid-cols-2 gap-2">
                <CtaCard />
                <GuruMahirCard />
              </div>

              {/* Featured Services Header */}
              <div className="flex items-center justify-between pt-1">
                <h2 className="text-sm font-semibold text-white/80">Featured Services</h2>
                <a href="#" className="text-[10px] text-white/40 hover:text-white/60 flex items-center gap-1 transition-colors">
                  View all <ExternalLink className="w-2.5 h-2.5" />
                </a>
              </div>

              {/* Featured Services */}
              <CompactWorkshopCard />
              <SesiPrivateCard />

              {/* Digital Products */}
              <CompactProductsCard />

              {/* Coming Soon */}
              <ComingSoonCard />

              {/* Curated Resources */}
              <CompactResourcesCard />

              {/* Latest Tutorials */}
              <CompactTutorialCard />

              {/* Contact */}
              <CompactContactCard />

              {/* Dynamic Slots */}
              {blocks.length > 0 && preferences?.enable_block_system && (
                <>
                  <SlotRenderer blocks={blocks} position="priority" />
                  <SlotRenderer blocks={blocks} position="tools" />
                  <SlotRenderer blocks={blocks} position="services" />
                  <SlotRenderer blocks={blocks} position="products" />
                  <SlotRenderer blocks={blocks} position="footer" />
                </>
              )}
            </div>
          ) : null}
          
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Index;
