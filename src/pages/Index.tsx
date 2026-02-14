import React from 'react';
import { ProfileHeader } from '@/components/ProfileHeader';
import { Footer } from '@/components/Footer';
import { useAnalytics, useTimeTracking } from '@/hooks/useAnalytics';
import { useTheme } from '@/hooks/useTheme';
import { ExternalLink } from 'lucide-react';

import { CompactWorkshopCard } from '@/components/CompactWorkshopCard';
import { CompactTutorialCard } from '@/components/CompactTutorialCard';
import { CompactProductsCard } from '@/components/CompactProductsCard';
import { CompactContactCard } from '@/components/CompactContactCard';
import { CompactResourcesCard } from '@/components/CompactResourcesCard';
import { CtaCard } from '@/components/CtaCard';
import { SesiPrivateCard } from '@/components/SesiPrivateCard';
import { GuruMahirCard } from '@/components/GuruMahirCard';
import { ComingSoonCard } from '@/components/ComingSoonCard';
import { AnnouncementPopup } from '@/components/AnnouncementPopup';

const Index = () => {
  const { trackView } = useAnalytics();
  useTimeTracking('main_page');
  useTheme();

  React.useEffect(() => {
    trackView('main_page');
  }, []);

  return (
    <div className="min-h-screen text-foreground">
      <AnnouncementPopup />
      
      <div className="max-w-md mx-auto p-3 pt-6 pb-4">
        <div className="rounded-2xl bg-card/50 backdrop-blur-sm p-4 border border-border/50">
          
          <ProfileHeader 
            name="Husnul Khuluq" 
            title="No-Code & AI Builder | Custom GPT | EduTech & Community Lead" 
            avatarUrl="https://files.catbox.moe/zesag4.jpg" 
          />

          <div className="space-y-4">
            {/* CTA Buttons */}
            <div className="space-y-3">
              <CtaCard />
              <GuruMahirCard />
            </div>

            {/* Featured Services Header */}
            <div className="flex items-center justify-between pt-1">
              <h2 className="text-sm font-bold text-foreground/80">Featured Services</h2>
              <a href="#" className="text-[10px] text-slate-500 hover:text-slate-300 flex items-center gap-1 transition-colors">
                View all <ExternalLink className="w-2.5 h-2.5" />
              </a>
            </div>

            <CompactWorkshopCard />
            <SesiPrivateCard />
            <CompactProductsCard />
            <ComingSoonCard />
            <CompactResourcesCard />
            <CompactTutorialCard />
            <CompactContactCard />
          </div>
          
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Index;
