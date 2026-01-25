import React from 'react';
import { FileText, Briefcase, Send, GraduationCap, Computer, Gamepad2, Layers, Palette, LayoutPanelTop, Edit, BookOpen, Gift } from 'lucide-react';
import { ProfileHeader } from '@/components/ProfileHeader';
import { ExpandableSection } from '@/components/ExpandableSection';
import { TrainingItem } from '@/components/TrainingItem';
import { Footer } from '@/components/Footer';
import { Clock } from '@/components/Clock';
import { FreeResourcesCarousel } from '@/components/FreeResourcesCarousel';
import { useToast } from '@/hooks/use-toast';
import ToolsSection from '@/components/ToolsSection';
import { WorkshopSection } from '@/components/WorkshopSection';
import { useAnalytics, useTimeTracking } from '@/hooks/useAnalytics';
import { useTheme } from '@/hooks/useTheme';
import { BlockRenderer } from '@/components/blocks/BlockRenderer';
import { useContentBlocks } from '@/hooks/useContentBlocks';
import { useLayoutPreferences } from '@/hooks/useLayoutPreferences';
import { Skeleton } from '@/components/ui/skeleton';
import { AnnouncementPopup } from '@/components/AnnouncementPopup';
import { SlotRenderer } from '@/components/blocks/SlotRenderer';

const Index = () => {
  const { toast } = useToast();
  const { trackView } = useAnalytics();
  useTimeTracking('main_page');
  useTheme(); // Load theme
  
  // Dynamic block system hooks
  const { blocks, loading: blocksLoading } = useContentBlocks();
  const { preferences, loading: preferencesLoading } = useLayoutPreferences();

  React.useEffect(() => {
    trackView('main_page');
  }, []);


  // Free resources data - updated images
  const freeResources = [
    {
      image: "https://files.catbox.moe/gnyqnr.jpg",
      link: "https://newsitem.my.canva.site/aplikasi-by-pakhusnul-id"
    },
    {
      image: "https://files.catbox.moe/snh4hl.jpg", 
      link: "https://bankpromptpakhusnulid.netlify.app/"
    },
    {
      image: "/free-resources/customgpt-gems.png",
      link: "https://newsitem.my.canva.site/customgpt-gems-manager"
    },
    {
      image: "/free-resources/tutorial.png",
      link: "https://newsitem.my.canva.site/video-tutorial-manager"
    }
  ];

  // Workshop gallery data
  const workshopGallery = [
    { image: "/workshop-images/slide-1.jpeg", link: "#" },
    { image: "/workshop-images/slide-2.jpeg", link: "#" },
    { image: "/workshop-images/slide-3.jpg", link: "#" },
    { image: "/workshop-images/slide-4.jpg", link: "#" },
    { image: "/workshop-images/slide-5.jpg", link: "#" },
    { image: "/workshop-images/slide-6.jpg", link: "#" },
    { image: "/workshop-images/slide-7.jpg", link: "#" },
    { image: "/workshop-images/slide-8.jfif", link: "#" }
  ];

  const handleEcourseClick = () => {
    toast({
      title: "Oops! E-course-nya masih disiapkan. Belum bisa diakses sekarang ya. Stay tuned!",
      duration: 5000,
    });
  };

  const handleSendMessage = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const nameInput = form.elements.namedItem("name") as HTMLInputElement;
    const messageInput = form.elements.namedItem("message") as HTMLTextAreaElement;
    if (nameInput && messageInput) {
      const name = nameInput.value.trim();
      const message = messageInput.value.trim();
      if (name && message) {
        // Encode the message for WhatsApp
        const encodedMessage = encodeURIComponent(`Name: ${name}\nMessage: ${message}`);
        window.open(`https://wa.me/6288228511309?text=${encodedMessage}`, '_blank');
      }
    }
  };

  // Check if we should use dynamic blocks or static content
  const useDynamicBlocks = preferences?.enable_block_system && blocks.length > 0;
  const isLoading = blocksLoading || preferencesLoading;

  return <div className="min-h-screen text-white">
      {/* Announcement Popup */}
      <AnnouncementPopup />
      
      <div className="max-w-md mx-auto p-3 pt-6 pb-4">
        <div className="rounded-2xl bg-white/[0.02] backdrop-blur-sm p-4 border border-white/[0.05]">
          
          {/* Profile Header */}
          <ProfileHeader name="Husnul Khuluq" title="No-Code & AI Builder | Custom GPT | EduTech & Community Lead" avatarUrl="https://files.catbox.moe/zesag4.jpg" />
          
          {/* Clock Component - Compact */}
          <div className="mb-3">
            <Clock />
          </div>

          {/* Loading State */}
          {isLoading && (
            <div className="bento-grid">
              <Skeleton className="h-24 w-full rounded-xl bento-full" />
              <Skeleton className="h-20 w-full rounded-xl bento-half" />
              <Skeleton className="h-20 w-full rounded-xl bento-half" />
            </div>
          )}

          {/* Dynamic Blocks or Static Content */}
          {!isLoading && useDynamicBlocks ? (
            <div className="bento-grid">
              <BlockRenderer editMode={false} />
            </div>
          ) : !isLoading ? (
            <>
              {/* HEADER SLOT */}
              {blocks.length > 0 && preferences?.enable_block_system && (
                <div className="mb-3">
                  <SlotRenderer blocks={blocks} position="header" />
                </div>
              )}

              {/* BENTO GRID LAYOUT */}
              <div className="bento-grid">
                
                {/* Priority Slot */}
                {blocks.length > 0 && preferences?.enable_block_system && (
                  <div className="bento-full">
                    <SlotRenderer blocks={blocks} position="priority" />
                  </div>
                )}
                
                {/* Workshop Section - Full Width */}
                <div className="bento-full">
                  <WorkshopSection workshopGallery={workshopGallery} />
                </div>
                
                {/* Vibe Coding CTA - Full Width Featured */}
                <a 
                  href="https://digiproshop.myscalev.com/infovibecodingforteacher" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="bento-full bg-gradient-to-r from-cyan-500/20 to-purple-500/20 rounded-xl p-4 border border-cyan-400/20 hover:border-cyan-400/40 transition-all duration-200 group"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-base font-semibold text-white mb-1">Vibe Coding for Teacher</h3>
                      <p className="text-white/60 text-xs">Belajar membuat aplikasi tanpa koding</p>
                    </div>
                    <span className="bg-white/10 text-white text-xs px-3 py-1.5 rounded-lg font-medium group-hover:bg-white/20 transition-colors">
                      Mulai →
                    </span>
                  </div>
                </a>

                {/* After Priority Slot */}
                {blocks.length > 0 && preferences?.enable_block_system && (
                  <div className="bento-full">
                    <SlotRenderer blocks={blocks} position="after_priority" />
                  </div>
                )}

                {/* Tools Slot */}
                {blocks.length > 0 && preferences?.enable_block_system && (
                  <div className="bento-full">
                    <SlotRenderer blocks={blocks} position="tools" />
                  </div>
                )}
                
                {/* Tools Section Header */}
                <div className="bento-full flex items-center gap-2 pt-2">
                  <Layers className="w-4 h-4 text-white/50" />
                  <h2 className="text-sm font-medium text-white/70">Tools & Resources</h2>
                </div>
                
                {/* Tools Section - Full Width */}
                <div className="bento-full">
                  <ToolsSection />
                </div>
                
                {/* Free Resources - Full Width */}
                <div className="bento-full bg-white/[0.03] rounded-xl border border-white/[0.06] p-3">
                  <div className="flex items-center gap-2 mb-2">
                    <Gift className="w-4 h-4 text-white/50" />
                    <h3 className="text-sm font-medium text-white/70">Free Resources</h3>
                  </div>
                  <FreeResourcesCarousel resources={freeResources} />
                </div>

                {/* Services Slot */}
                {blocks.length > 0 && preferences?.enable_block_system && (
                  <div className="bento-full">
                    <SlotRenderer blocks={blocks} position="services" />
                  </div>
                )}
            
                {/* SERVICES SECTION Header */}
                <div className="bento-full flex items-center gap-2 pt-2">
                  <GraduationCap className="w-4 h-4 text-white/50" />
                  <h2 className="text-sm font-medium text-white/70">Layanan Kami</h2>
                </div>
                
                {/* Private AI Session - Half Width */}
                <a 
                  href="https://digiproshop.myscalev.com/sesi-one-on-one-duplicated"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bento-half bg-purple-500/10 rounded-xl p-3 border border-purple-400/20 hover:border-purple-400/40 transition-all duration-200"
                >
                  <GraduationCap className="w-5 h-5 text-purple-400/80 mb-2" />
                  <h3 className="text-sm font-medium text-white mb-1">Sesi Private AI</h3>
                  <p className="text-xs text-white/50">One-on-one session</p>
                </a>

                {/* WhatsApp Group - Half Width */}
                <a 
                  href="https://chat.whatsapp.com/Gd1kYkjGXrXG3tWVSoJU8W"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bento-half bg-green-500/10 rounded-xl p-3 border border-green-400/20 hover:border-green-400/40 transition-all duration-200"
                >
                  <Send className="w-5 h-5 text-green-400/80 mb-2" />
                  <h3 className="text-sm font-medium text-white mb-1">Guru Mahir AI</h3>
                  <p className="text-xs text-white/50">Gabung Group WA</p>
                </a>

                {/* Products Slot */}
                {blocks.length > 0 && preferences?.enable_block_system && (
                  <div className="bento-full">
                    <SlotRenderer blocks={blocks} position="products" />
                  </div>
                )}

                {/* Contact Slot */}
                {blocks.length > 0 && preferences?.enable_block_system && (
                  <div className="bento-full">
                    <SlotRenderer blocks={blocks} position="contact" />
                  </div>
                )}
                
                {/* CONTACT SECTION */}
                <div className="bento-full pt-2">
                  <ExpandableSection title="Kirim Pesan" icon={<Send className="w-4 h-4" />}>
                    <form onSubmit={handleSendMessage} className="space-y-2">
                      <input type="text" name="name" placeholder="Nama" className="w-full p-2.5 rounded-lg bg-white/[0.03] border border-white/[0.08] text-white text-sm outline-none focus:border-white/20 placeholder:text-white/30 transition-colors" required />
                      <textarea name="message" placeholder="Pesan" rows={3} className="w-full p-2.5 rounded-lg bg-white/[0.03] border border-white/[0.08] text-white text-sm outline-none focus:border-white/20 placeholder:text-white/30 transition-colors" required></textarea>
                      <button type="submit" className="w-full bg-white/10 text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-white/20 transition-all duration-200 border border-white/10">
                        Kirim
                      </button>
                    </form>
                  </ExpandableSection>
                </div>

                {/* Footer Slot */}
                {blocks.length > 0 && preferences?.enable_block_system && (
                  <div className="bento-full">
                    <SlotRenderer blocks={blocks} position="footer" />
                  </div>
                )}

                {/* Middle Slot */}
                {blocks.length > 0 && preferences?.enable_block_system && (
                  <div className="bento-full">
                    <SlotRenderer blocks={blocks} position="middle" />
                  </div>
                )}
              </div>
            </>
          ) : null}
          
        </div>
      </div>

      {/* Footer */}
      <Footer />
    </div>;
};

export default Index;
