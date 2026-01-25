import React from 'react';
import { GraduationCap, Send, Sparkles } from 'lucide-react';
import { ProfileHeader } from '@/components/ProfileHeader';
import { Footer } from '@/components/Footer';
import { Clock } from '@/components/Clock';
import { useAnalytics, useTimeTracking } from '@/hooks/useAnalytics';
import { useTheme } from '@/hooks/useTheme';
import { BlockRenderer } from '@/components/blocks/BlockRenderer';
import { useContentBlocks } from '@/hooks/useContentBlocks';
import { useLayoutPreferences } from '@/hooks/useLayoutPreferences';
import { Skeleton } from '@/components/ui/skeleton';
import { AnnouncementPopup } from '@/components/AnnouncementPopup';
import { SlotRenderer } from '@/components/blocks/SlotRenderer';

// Compact card components
import { CompactWorkshopCard } from '@/components/CompactWorkshopCard';
import { CompactTutorialCard } from '@/components/CompactTutorialCard';
import { CompactToolsCard } from '@/components/CompactToolsCard';
import { CompactProductsCard } from '@/components/CompactProductsCard';
import { CompactContactCard } from '@/components/CompactContactCard';
import { CompactResourcesCard } from '@/components/CompactResourcesCard';
import { CtaCard } from '@/components/CtaCard';
import { BentoCard } from '@/components/ui/BentoCard';

// Tools data for PM and KBC cards
const pmTools = [
  { type: 'gpt' as const, title: 'Silabus Crafter AI', imageUrl: '/gpt-images/silabus-crafter.png', gptUrl: 'https://chatgpt.com/g/g-681d904c0d6c8191a1e0a81f6e6d0fd5-silabus-crafter-ai' },
  { type: 'gpt' as const, title: 'PPM-KBC Generator', imageUrl: '/gpt-images/ppm-kbc-generator.png', gptUrl: 'https://chatgpt.com/g/g-681f2f40decc8191895b6d7a9ba2bce7-ppm-kbc-generator' },
  { type: 'gpt' as const, title: 'LKPD Crafter AI', imageUrl: '/gpt-images/lkpd-crafter.png', gptUrl: 'https://chatgpt.com/g/g-681fd43d9e8c8191a46a3a91a4a3e00f-lkpd-crafter-ai' },
  { type: 'gpt' as const, title: 'KKTP Creator', imageUrl: '/gpt-images/kktp-creator.png', gptUrl: 'https://chatgpt.com/g/g-68215e8bbdf081918e4eb9d61fd2f3da-kktp-creator' },
];

const kbcTools = [
  { type: 'gpt' as const, title: 'Kisi Builder AI', imageUrl: '/gpt-images/kisi-builder.png', gptUrl: 'https://chatgpt.com/g/g-68216e71dffc819193f0ab4fea41e155-kisi-builder-ai' },
  { type: 'gpt' as const, title: 'Asesmen Sumatif', imageUrl: '/gpt-images/asesmen-sumatif.png', gptUrl: 'https://chatgpt.com/g/g-6821a90c57a08191a56e28ceefafb10b-asesmen-sumatif-kbc-generator' },
  { type: 'gpt' as const, title: 'Drill Soal AI', imageUrl: '/gpt-images/drill-soal.png', gptUrl: 'https://chatgpt.com/g/g-6824e4da41108191a9c3d79dd0fe12fa-drill-soal-ai' },
  { type: 'gpt' as const, title: 'MPI CODE AI', imageUrl: '/gpt-images/mpi-code.png', gptUrl: 'https://chatgpt.com/g/g-682b0c8f5b6c8191bd9d42b5c09f99ae-mpi-code-ai' },
];

// Free resources data
const freeResources = [
  { image: "https://files.catbox.moe/gnyqnr.jpg", link: "https://newsitem.my.canva.site/aplikasi-by-pakhusnul-id" },
  { image: "https://files.catbox.moe/snh4hl.jpg", link: "https://bankpromptpakhusnulid.netlify.app/" },
  { image: "/free-resources/customgpt-gems.png", link: "https://newsitem.my.canva.site/customgpt-gems-manager" },
  { image: "/free-resources/tutorial.png", link: "https://newsitem.my.canva.site/video-tutorial-manager" }
];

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
          
          {/* Clock */}
          <div className="mb-3">
            <Clock />
          </div>

          {/* Loading State */}
          {isLoading && (
            <div className="grid grid-cols-2 gap-3">
              <Skeleton className="h-24 rounded-xl col-span-2" />
              <Skeleton className="h-28 rounded-xl" />
              <Skeleton className="h-28 rounded-xl" />
            </div>
          )}

          {/* Dynamic Blocks or Static Bento Grid */}
          {!isLoading && useDynamicBlocks ? (
            <BlockRenderer editMode={false} />
          ) : !isLoading ? (
            <>
              {/* Header Slot */}
              {blocks.length > 0 && preferences?.enable_block_system && (
                <div className="mb-3">
                  <SlotRenderer blocks={blocks} position="header" />
                </div>
              )}

              {/* BENTO GRID - Priority-based layout */}
              <div className="grid grid-cols-2 gap-3">
                
                {/* Priority 1 & 5: Workshop + Tutorial */}
                <CompactWorkshopCard />
                <CompactTutorialCard />
                
                {/* Priority 2: Vibe Coding CTA (Full Width) */}
                <CtaCard />
                
                {/* Priority 3 & 8: Sesi Private + Guru Mahir AI */}
                <BentoCard 
                  size="half" 
                  variant="featured"
                  as="a"
                  href="https://digiproshop.myscalev.com/sesi-one-on-one-duplicated"
                  className="relative overflow-hidden"
                >
                  <div className="absolute top-1.5 right-1.5 px-1.5 py-0.5 bg-amber-500/90 rounded text-[8px] font-bold text-black">
                    HOT
                  </div>
                  <GraduationCap className="w-5 h-5 text-violet-300 mb-1.5" />
                  <h3 className="text-sm font-semibold text-white mb-0.5">Sesi Private AI</h3>
                  <p className="text-[10px] text-white/60">Belajar 1-on-1 dengan mentor</p>
                  <div className="flex items-center gap-1 mt-1.5">
                    <Sparkles className="w-3 h-3 text-amber-400" />
                    <span className="text-[9px] text-amber-400/80">Paling Diminati</span>
                  </div>
                </BentoCard>
                
                <BentoCard 
                  size="half" 
                  variant="accent"
                  as="a"
                  href="https://chat.whatsapp.com/Gd1kYkjGXrXG3tWVSoJU8W"
                >
                  <Send className="w-5 h-5 text-green-400 mb-1" />
                  <h3 className="text-sm font-medium text-white mb-0.5">Guru Mahir AI</h3>
                  <p className="text-[10px] text-white/50">Gabung Group WA</p>
                </BentoCard>
                
                {/* Priority 4: Digital Products (Full Width Carousel) */}
                <CompactProductsCard />
                
                {/* Priority 7: Tools PM + Tools KBC */}
                <CompactToolsCard 
                  title="Tools PM" 
                  category="pm"
                  tools={pmTools}
                />
                <CompactToolsCard 
                  title="Tools KBC" 
                  category="kbc"
                  tools={kbcTools}
                />
                
                {/* Priority 6: Free Resources (Half) + Contact (Half) */}
                <CompactResourcesCard resources={freeResources} />
                <CompactContactCard />

                {/* Dynamic Slots */}
                {blocks.length > 0 && preferences?.enable_block_system && (
                  <>
                    <div className="col-span-2"><SlotRenderer blocks={blocks} position="priority" /></div>
                    <div className="col-span-2"><SlotRenderer blocks={blocks} position="tools" /></div>
                    <div className="col-span-2"><SlotRenderer blocks={blocks} position="services" /></div>
                    <div className="col-span-2"><SlotRenderer blocks={blocks} position="products" /></div>
                    <div className="col-span-2"><SlotRenderer blocks={blocks} position="footer" /></div>
                  </>
                )}
              </div>
            </>
          ) : null}
          
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Index;
