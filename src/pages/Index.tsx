import React from 'react';
import { ProfileHeader } from '@/components/ProfileHeader';
import { PublicLayout } from '@/components/public/PublicLayout';
import { useAnalytics, useTimeTracking } from '@/hooks/useAnalytics';
import { useTheme } from '@/hooks/useTheme';
import { useProfile } from '@/hooks/useProfile';
import { ExternalLink, Users, Briefcase, BookOpen, Bot, GraduationCap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAffiliateTracking } from '@/hooks/useAffiliateTracking';

import { CompactWorkshopCard } from '@/components/CompactWorkshopCard';
import { WorkshopGalleryCarousel } from '@/components/WorkshopGalleryCarousel';
import { CompactTutorialCard } from '@/components/CompactTutorialCard';
import { CompactProductsCard } from '@/components/CompactProductsCard';
import { CompactContactCard } from '@/components/CompactContactCard';
import { CompactResourcesCard } from '@/components/CompactResourcesCard';
import { CtaCard } from '@/components/CtaCard';
import { DynamicServiceCards } from '@/components/DynamicServiceCards';

import { AnnouncementPopup } from '@/components/AnnouncementPopup';
import { SocialProofNotification } from '@/components/SocialProofNotification';

const Index = () => {
  const navigate = useNavigate();
  const { trackView } = useAnalytics();
  useTimeTracking('main_page');
  useTheme();
  useAffiliateTracking();
  const { data: profile } = useProfile();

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
    <PublicLayout>
      <AnnouncementPopup />
      <SocialProofNotification context="landing" />

      <div className="max-w-md mx-auto p-3 pt-6 pb-4 lg:max-w-6xl lg:px-8 lg:pt-10 lg:pb-10">
        <div className="rounded-2xl bg-card/50 md:backdrop-blur-sm p-4 border border-border/50 lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0">

          <div className="lg:hidden">
            <ProfileHeader
              name={profile?.name || "Husnul Khuluq"}
              title={profile?.title || "No-Code & AI Builder | Custom GPT | EduTech & Community Lead"}
              avatarUrl={profile?.avatar_url || "https://files.catbox.moe/zesag4.jpg"}
            />
          </div>

          <div className="space-y-4">
            {/* CTA Buttons */}
            <div className="space-y-3 lg:grid lg:grid-cols-2 lg:gap-4 lg:space-y-0">
              <button
                onClick={() => navigate('/portfolio')}
                className="w-full flex items-center gap-3 p-4 rounded-xl bg-gradient-to-br from-amber-500/90 to-orange-500/80 text-white shadow-lg hover:shadow-xl transition-shadow text-left lg:col-span-2"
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
              <button
                onClick={() => navigate('/kelas')}
                className="w-full flex items-center gap-3 p-4 rounded-xl bg-gradient-to-br from-blue-600/90 to-indigo-600/80 text-white shadow-lg hover:shadow-xl transition-shadow text-left lg:col-span-2"
              >
                <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-bold">Kelas Online &amp; Bootcamp</p>
                    <span className="bg-white/20 text-[10px] px-2 py-0.5 rounded-full font-semibold">Ada Free Demo</span>
                  </div>
                  <p className="text-[11px] text-white/90">Silabus terstruktur Claude Code, AI No-Code Apps &amp; EduTech praktis</p>
                </div>
                <ExternalLink className="w-4 h-4 text-white/70 shrink-0" />
              </button>
              <CtaCard />
            </div>

            <div className="space-y-4 lg:space-y-0 lg:grid lg:grid-cols-2 lg:gap-5 lg:items-start">
              {/* Left column */}
              <div className="space-y-4">
                {/* Featured Services Header */}
                <div className="flex items-center justify-between pt-1">
                  <h2 className="text-sm font-bold text-foreground/80">Featured Services</h2>
                  <a href="#" className="text-[10px] text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors">
                    View all <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                </div>

                <CompactWorkshopCard />
                <DynamicServiceCards />
                <CompactProductsCard />
              </div>

              {/* Right column */}
              <div className="space-y-4">
                <CompactResourcesCard />
                <CompactTutorialCard />

                {/* Bank Prompt + AI Skills */}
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
                    onClick={() => navigate('/ai-skills')}
                    className="flex flex-col items-start gap-2 p-3 rounded-xl bg-gradient-to-br from-blue-600/90 to-indigo-600/80 text-white shadow-lg hover:shadow-xl transition-shadow text-left"
                  >
                    <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center">
                      <Bot className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-sm font-bold">AI Skills</p>
                      <p className="text-[10px] text-white/90 leading-tight">Prompt & CustomGPT</p>
                    </div>
                  </button>
                </div>

                {/* Member Area CTA (desktop punya tombol di sidebar) */}
                <button
                  onClick={() => navigate('/member/login')}
                  className="w-full flex items-center gap-3 p-3 rounded-xl bg-primary/10 border border-primary/20 hover:bg-primary/20 transition-colors text-left lg:hidden"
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

            {/* Dokumentasi Kegiatan & Workshop (Social Proof) */}
            <div className="pt-2">
              <WorkshopGalleryCarousel />
            </div>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
};


export default Index;
