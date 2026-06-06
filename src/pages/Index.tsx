import React from 'react';
import { ProfileHeader } from '@/components/ProfileHeader';
import { Footer } from '@/components/Footer';
import { useAnalytics, useTimeTracking } from '@/hooks/useAnalytics';
import { useTheme } from '@/hooks/useTheme';
import { ExternalLink, Users, Briefcase, BookOpen, Bot } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAffiliateTracking } from '@/hooks/useAffiliateTracking';

import { CompactWorkshopCard } from '@/components/CompactWorkshopCard';
import { CompactTutorialCard } from '@/components/CompactTutorialCard';
import { CompactProductsCard } from '@/components/CompactProductsCard';
import { CompactContactCard } from '@/components/CompactContactCard';
import { CompactResourcesCard } from '@/components/CompactResourcesCard';
import { CtaCard } from '@/components/CtaCard';
import { SesiPrivateCard } from '@/components/SesiPrivateCard';
import { GuruMahirCard } from '@/components/GuruMahirCard';

import { AnnouncementPopup } from '@/components/AnnouncementPopup';
import { SocialProofNotification } from '@/components/SocialProofNotification';

const Index = () => {
  const navigate = useNavigate();
  const { trackView } = useAnalytics();
  useTimeTracking('main_page');
  useTheme();
  useAffiliateTracking();

  React.useEffect(() => {
    trackView('main_page');
    trackView('cta_section');
    trackView('workshop_section');
    trackView('products_section');
    trackView('resources_section');
    trackView('tutorials_section');
    trackView('contact_section');
  }, []);

  return (
    <div className="min-h-screen text-foreground">
      <AnnouncementPopup />
      <SocialProofNotification context="landing" />
      
      <div className="max-w-md mx-auto p-3 pt-6 pb-4">
        <div className="rounded-2xl bg-card/50 md:backdrop-blur-sm p-4 border border-border/50">
          
          <ProfileHeader 
            name="Husnul Khuluq" 
            title="No-Code & AI Builder | Custom GPT | EduTech & Community Lead" 
            avatarUrl="https://files.catbox.moe/zesag4.jpg" 
          />

          <div className="space-y-4">
            {/* CTA Buttons */}
            <div className="space-y-3">
              <button
                onClick={() => navigate('/portfolio')}
                className="w-full flex items-center gap-3 p-4 rounded-xl bg-gradient-to-br from-amber-500/90 to-orange-500/80 text-white shadow-lg hover:shadow-xl transition-shadow text-left"
              >
                <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                  <Briefcase className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-bold">My Portfolio</p>
                  <p className="text-[11px] text-white/90">50+ karya digital — web, app, AI tools untuk klien & publik</p>
                </div>
                <ExternalLink className="w-4 h-4 text-white/70 shrink-0" />
              </button>
              <CtaCard />
              <GuruMahirCard />
            </div>

            {/* Featured Services Header */}
            <div className="flex items-center justify-between pt-1">
              <h2 className="text-sm font-bold text-foreground/80">Featured Services</h2>
              <a href="#" className="text-[10px] text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors">
                View all <ExternalLink className="w-2.5 h-2.5" />
              </a>
            </div>

            <CompactWorkshopCard />
            <SesiPrivateCard />
            <CompactProductsCard />
            
            <CompactResourcesCard />
            <CompactTutorialCard />

            {/* Bank Prompt + Claude Skills */}
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => navigate('/bank-prompt')}
                className="flex flex-col items-start gap-2 p-3 rounded-xl bg-gradient-to-br from-purple-600/90 to-fuchsia-600/80 text-white shadow-lg hover:shadow-xl transition-shadow text-left"
              >
                <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-bold">Bank Prompt</p>
                  <p className="text-[10px] text-white/90 leading-tight">Koleksi prompt siap pakai</p>
                </div>
              </button>
              <button
                onClick={() => navigate('/claude-skills')}
                className="flex flex-col items-start gap-2 p-3 rounded-xl bg-gradient-to-br from-blue-600/90 to-indigo-600/80 text-white shadow-lg hover:shadow-xl transition-shadow text-left"
              >
                <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center">
                  <Bot className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-bold">Claude Skills</p>
                  <p className="text-[10px] text-white/90 leading-tight">System prompt siap tempel</p>
                </div>
              </button>
            </div>



            {/* Member Area CTA */}
            <button
              onClick={() => navigate('/member/login')}
              className="w-full flex items-center gap-3 p-3 rounded-xl bg-primary/10 border border-primary/20 hover:bg-primary/20 transition-colors text-left"
            >
              <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                <Users className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">Member Area</p>
                <p className="text-xs text-muted-foreground">Akses materi promosi produk digital</p>
              </div>
            </button>

            <CompactContactCard />
          </div>
          
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Index;
