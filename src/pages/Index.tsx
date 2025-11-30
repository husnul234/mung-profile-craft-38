import React from 'react';
import { FileText, Briefcase, Send, GraduationCap, Computer, Gamepad2, Layers, Palette, LayoutPanelTop, Edit, BookOpen, Gift } from 'lucide-react';
import { ProfileHeader } from '@/components/ProfileHeader';
import { ExpandableSection } from '@/components/ExpandableSection';
import { TrainingItem } from '@/components/TrainingItem';
import { Footer } from '@/components/Footer';
import { Clock } from '@/components/Clock';
import { ProductCarousel } from '@/components/ProductCarousel';
import { FreeResourcesCarousel } from '@/components/FreeResourcesCarousel';
import { useToast } from '@/hooks/use-toast';
import { SocialProofNotification } from '@/components/SocialProofNotification';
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

  // Product images - updated with new images
  const productImages = [
    "https://files.catbox.moe/m9468v.jpg", // Keep English text pro
    "/products/product-1.jpg", 
    "/products/product-2.jpg", 
    "/products/product-3.jpg", 
    "/products/product-4.jpg", 
    "https://files.catbox.moe/0g8tl2.jpg", 
    "https://files.catbox.moe/bwxhxq.jpg", 
    "https://files.catbox.moe/1kbwss.jpg",
    "https://files.catbox.moe/eg2z77.png"
  ];

  // Image links mapping - all redirected to digiproshop
  const imageLinks = {
    "https://files.catbox.moe/m9468v.jpg": "https://lynk.id/digiproshop",
    "/products/product-1.jpg": "https://lynk.id/digiproshop",
    "/products/product-2.jpg": "https://lynk.id/digiproshop",
    "/products/product-3.jpg": "https://lynk.id/digiproshop",
    "/products/product-4.jpg": "https://lynk.id/digiproshop",
    "https://files.catbox.moe/0g8tl2.jpg": "https://lynk.id/digiproshop",
    "https://files.catbox.moe/bwxhxq.jpg": "https://lynk.id/digiproshop",
    "https://files.catbox.moe/1kbwss.jpg": "https://lynk.id/digiproshop",
    "https://files.catbox.moe/eg2z77.png": "https://lynk.id/digiproshop"
  };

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
      {/* Social Proof Notifications */}
      <SocialProofNotification />
      
      {/* Announcement Popup */}
      <AnnouncementPopup />
      
      <div className="max-w-md mx-auto p-4 pt-8 pb-4">
        <div className="rounded-2xl bg-purple-950/30 backdrop-blur-sm p-6 shadow-lg border border-purple-300/10">
          
          {/* Profile Header */}
          <ProfileHeader name="Husnul Khuluq" title="No-Code & AI Builder | Custom GPT | EduTech & Community Lead" avatarUrl="https://files.catbox.moe/zesag4.jpg" />
          
          {/* Clock Component */}
          <div className="mb-6">
            <Clock />
          </div>

          {/* Loading State */}
          {isLoading && (
            <div className="space-y-4 mb-6">
              <Skeleton className="h-32 w-full rounded-lg" />
              <Skeleton className="h-32 w-full rounded-lg" />
              <Skeleton className="h-32 w-full rounded-lg" />
            </div>
          )}

          {/* Dynamic Blocks or Static Content */}
          {!isLoading && useDynamicBlocks ? (
            <div className="space-y-6 mb-6">
              <BlockRenderer editMode={false} />
            </div>
          ) : !isLoading ? (
            <>
              {/* HEADER SLOT - After Profile & Clock */}
              {blocks.length > 0 && preferences?.enable_block_system && (
                <div className="mb-6">
                  <SlotRenderer blocks={blocks} position="header" />
                </div>
              )}

              {/* PRIORITY SECTION - Featured Content */}
              <div className="space-y-4 mb-6">
                {/* Priority Slot - Before static priority content */}
                {blocks.length > 0 && preferences?.enable_block_system && (
                  <SlotRenderer blocks={blocks} position="priority" />
                )}
                {/* Workshop & Training Section - Moved to top priority */}
                <WorkshopSection workshopGallery={workshopGallery} />
                
                {/* Vibe Coding for Teacher - Featured with gradient */}
                <div className="bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 rounded-lg p-5 shadow-xl border border-cyan-300/30 hover:shadow-2xl transition-all duration-300 hover:shadow-cyan-400/30 animate-fade-in">
                  <div className="text-center">
                    <h3 className="text-xl font-bold text-white mb-2">Vibe Coding for Teacher</h3>
                    <p className="text-cyan-100 text-sm mb-3">Belajar membuat aplikasi pembelajaran tanpa koding</p>
                    <a href="https://digiproshop.myscalev.com/infovibecodingforteacher" target="_blank" rel="noopener noreferrer" className="inline-block bg-white text-purple-700 px-6 py-2 rounded-lg text-sm font-bold hover:bg-cyan-50 transition-all duration-200 shadow-lg hover:shadow-cyan-300/50 hover:scale-105">
                      Mulai Belajar
                    </a>
                  </div>
                </div>
              </div>

              {/* After Priority Slot */}
              {blocks.length > 0 && preferences?.enable_block_system && (
                <div className="mb-6">
                  <SlotRenderer blocks={blocks} position="after_priority" />
                </div>
              )}

              {/* Visual Divider */}
              <div className="border-t border-purple-300/20 my-6"></div>

              {/* TOOLS & RESOURCES SECTION */}
              <div className="mb-6">
                {/* Tools Slot - Before static tools */}
                {blocks.length > 0 && preferences?.enable_block_system && (
                  <div className="mb-4">
                    <SlotRenderer blocks={blocks} position="tools" />
                  </div>
                )}
                <h2 className="text-xl font-semibold text-purple-100 mb-4 flex items-center gap-2">
                  <Layers className="w-5 h-5" />
                  Tools & Resources
                </h2>
                
                {/* Tools Perencanaan Pembelajaran */}
                <ToolsSection />
                
                {/* Free Resources - Already a separate section */}
              </div>
              
              {/* Free Resources - Integrated into Tools section */}
              <div className="bg-purple-900/30 rounded-lg overflow-hidden mb-3 shadow-md p-4 border border-purple-300/10">
                <div className="flex items-center gap-2 mb-3">
                  <Gift className="w-5 h-5 text-purple-300" />
                  <h3 className="text-lg font-semibold text-white">Free Resources</h3>
                </div>
                <FreeResourcesCarousel resources={freeResources} />
              </div>

              {/* Visual Divider */}
              <div className="border-t border-purple-300/20 my-6"></div>

              {/* Services Slot */}
              {blocks.length > 0 && preferences?.enable_block_system && (
                <div className="mb-6">
                  <SlotRenderer blocks={blocks} position="services" />
                </div>
              )}
          
              {/* SERVICES SECTION - Card Grid */}
              <div className="mb-6">
                <h2 className="text-xl font-semibold text-purple-100 mb-4 flex items-center gap-2">
                  <GraduationCap className="w-5 h-5" />
                  Layanan Kami
                </h2>
                
                <div className="grid gap-4">
                  {/* Private AI Session Card */}
                  <div className="bg-gradient-to-br from-purple-600/90 to-purple-800/90 rounded-lg p-5 shadow-lg border border-purple-400/30 hover:shadow-xl hover:border-purple-400/50 transition-all duration-300 hover:scale-[1.02]">
                    <div className="flex items-start gap-4">
                      <div className="bg-white/20 p-3 rounded-lg">
                        <GraduationCap className="w-6 h-6 text-white" />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-lg font-bold text-white mb-2">Sesi Private AI untuk Pembelajaran</h3>
                        <p className="text-purple-100 text-sm mb-4">One-on-one session untuk pembelajaran AI yang dipersonalisasi</p>
                        <a 
                          href="https://digiproshop.myscalev.com/sesi-one-on-one-duplicated" 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="inline-block bg-white text-purple-700 px-5 py-2 rounded-lg text-sm font-bold hover:bg-purple-50 transition-all duration-200 shadow-md hover:shadow-lg hover:scale-105"
                        >
                          Daftar Sekarang
                        </a>
                      </div>
                    </div>
                  </div>

                  {/* WhatsApp Group Card */}
                  <div className="bg-gradient-to-br from-green-600/90 to-green-800/90 rounded-lg p-5 shadow-lg border border-green-400/30 hover:shadow-xl hover:border-green-400/50 transition-all duration-300 hover:scale-[1.02]">
                    <div className="flex items-start gap-4">
                      <div className="bg-white/20 p-3 rounded-lg">
                        <Send className="w-6 h-6 text-white" />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-lg font-bold text-white mb-2">Group WA Guru Mahir AI</h3>
                        <p className="text-green-100 text-sm mb-4">Dapatkan info dan tips seputar AI terkini</p>
                        <a 
                          href="https://chat.whatsapp.com/Gd1kYkjGXrXG3tWVSoJU8W" 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="inline-block bg-white text-green-700 px-5 py-2 rounded-lg text-sm font-bold hover:bg-green-50 transition-all duration-200 shadow-md hover:shadow-lg hover:scale-105"
                        >
                          Gabung Sekarang
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Visual Divider */}
              <div className="border-t border-purple-300/20 my-6"></div>

              {/* Products Slot */}
              {blocks.length > 0 && preferences?.enable_block_system && (
                <div className="mb-6">
                  <SlotRenderer blocks={blocks} position="products" />
                </div>
              )}
              
              {/* PRODUCTS SECTION */}
              <div className="mb-6">
                <h2 className="text-xl font-semibold text-purple-100 mb-4 flex items-center gap-2">
                  <Briefcase className="w-5 h-5" />
                  DigiProShop - Produk Digital
                </h2>
                <div className="bg-purple-900/30 rounded-lg overflow-hidden shadow-lg border border-purple-300/10 p-4 hover:border-purple-300/20 transition-all duration-300">
                  <ProductCarousel images={productImages} imageLinks={imageLinks} linkUrl="https://lynk.id/digiproshop" />
                </div>
              </div>

              {/* Visual Divider */}
              <div className="border-t border-purple-300/20 my-6"></div>

              {/* Contact Slot */}
              {blocks.length > 0 && preferences?.enable_block_system && (
                <div className="mb-6">
                  <SlotRenderer blocks={blocks} position="contact" />
                </div>
              )}
              
              {/* CONTACT SECTION */}
              <div className="mb-6">
                <h2 className="text-xl font-semibold text-purple-100 mb-4 flex items-center gap-2">
                  <Send className="w-5 h-5" />
                  Hubungi Kami
                </h2>
                <ExpandableSection title="Kirim Pesan / Kritik Saran" icon={<Send className="w-5 h-5" />}>
                  <form onSubmit={handleSendMessage} className="space-y-3">
                    <input type="text" name="name" placeholder="Nama" className="w-full p-3 rounded bg-purple-950/50 border border-purple-300/30 text-white outline-none focus:border-purple-400/70 placeholder:text-white/50 transition-colors" required />
                    <textarea name="message" placeholder="Pesan" rows={4} className="w-full p-3 rounded bg-purple-950/50 border border-purple-300/30 text-white outline-none focus:border-purple-400/70 placeholder:text-white/50 transition-colors" required></textarea>
                    <button type="submit" className="w-full bg-purple-600 text-white px-4 py-3 rounded-lg font-semibold hover:bg-purple-700 transition-all duration-200 shadow-md hover:shadow-lg hover:scale-[1.02]">
                      Kirim
                    </button>
                  </form>
                </ExpandableSection>
              </div>

              {/* Footer Slot - Before footer */}
              {blocks.length > 0 && preferences?.enable_block_system && (
                <div className="mb-6">
                  <SlotRenderer blocks={blocks} position="footer" />
                </div>
              )}

              {/* Middle Slot - Default position for blocks without specific position */}
              {blocks.length > 0 && preferences?.enable_block_system && (
                <div className="mb-6">
                  <SlotRenderer blocks={blocks} position="middle" />
                </div>
              )}
            </>
          ) : null}
          
        </div>
      </div>

      {/* Footer */}
      <Footer />
    </div>;
};

export default Index;
