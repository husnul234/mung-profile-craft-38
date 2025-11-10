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

const Index = () => {
  const { toast } = useToast();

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
      link: "https://docs.google.com/document/d/17YhSmc4It8ENVeuGEo7DdCaJFHM4-gWBQQOy6E38pfk/edit?usp=sharing"
    },
    {
      image: "https://files.catbox.moe/snh4hl.jpg", 
      link: "https://newsitem.my.canva.site/aplikasi-by-pakhusnul-id"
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

  return <div className="min-h-screen text-white">
      {/* Social Proof Notifications */}
      <SocialProofNotification />
      
      <div className="max-w-md mx-auto p-4 pt-8 pb-4">
        <div className="rounded-2xl bg-purple-950/30 backdrop-blur-sm p-6 shadow-lg border border-purple-300/10">
          
          {/* Profile Header */}
          <ProfileHeader name="Husnul Khuluq" title="No-Code & AI Builder | Custom GPT | EduTech & Community Lead" avatarUrl="https://files.catbox.moe/zesag4.jpg" />
          
          {/* Clock Component */}
          <div className="mb-6">
            <Clock />
          </div>
          
          {/* Vibe Coding for Teacher - New neon section */}
          <div className="bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 rounded-lg p-4 mb-3 shadow-lg border border-cyan-300/30 hover:shadow-xl transition-all duration-300 hover:shadow-cyan-400/20">
            <div className="text-center">
              <h3 className="text-xl font-bold text-white mb-2 animate-pulse">Vibe Coding for Teacher</h3>
              <p className="text-cyan-100 text-sm mb-3">Belajar membuat aplikasi pembelajaran tanpa koding</p>
              <a href="https://vibecodingteachers.netlify.app/" target="_blank" rel="noopener noreferrer" className="inline-block bg-white text-purple-700 px-6 py-2 rounded-lg text-sm font-bold hover:bg-cyan-50 transition-colors duration-200 shadow-lg hover:shadow-cyan-300/50">
                Mulai Belajar
              </a>
            </div>
          </div>
          
          {/* Tools Perencanaan Pembelajaran Section */}
          <ToolsSection />
          
          {/* Workshop & Training Section with gradient and animations */}
          <WorkshopSection workshopGallery={workshopGallery} />
          
          {/* Free Resources Section - Separate Section */}
          <div className="bg-purple-900/40 rounded-lg overflow-hidden mb-3 shadow-md p-4">
            <div className="flex items-center gap-2 mb-3">
              <Gift className="w-5 h-5 text-purple-300" />
              <h3 className="text-lg font-semibold text-white">Free Resources</h3>
            </div>
            <FreeResourcesCarousel resources={freeResources} />
          </div>
          
          {/* Sesi Private AI untuk Pembelajaran */}
          <ExpandableSection title="Sesi Private AI untuk Pembelajaran" icon={<GraduationCap className="w-5 h-5" />}>
            <div className="p-4">
              <div className="text-center">
                <p className="text-purple-100 text-sm mb-4">One-on-one session untuk pembelajaran AI yang dipersonalisasi</p>
                <a href="https://digiproshop.myscalev.com/sesi-one-on-one-duplicated" target="_blank" rel="noopener noreferrer" className="inline-block bg-purple-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-purple-700 transition-colors duration-200 shadow-md">
                  Daftar Sekarang
                </a>
              </div>
            </div>
          </ExpandableSection>
          
          {/* Group WhatsApp Button - made smaller to match Free Resources */}
          <ExpandableSection title="Group WA Guru Mahir AI" icon={<Send className="w-5 h-5" />}>
            <div className="p-4">
              <div className="text-center">
                <p className="text-purple-100 text-sm mb-4">Dapatkan info dan tips seputar AI terkini</p>
                <a href="https://chat.whatsapp.com/Gd1kYkjGXrXG3tWVSoJU8W" target="_blank" rel="noopener noreferrer" className="inline-block bg-purple-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-purple-700 transition-colors duration-200 shadow-md">
                  Gabung Sekarang
                </a>
              </div>
            </div>
          </ExpandableSection>
          
          {/* Products Section - Now directly showing the carousel instead of in a dropdown */}
          <div className="bg-purple-900/40 rounded-lg overflow-hidden transition-all duration-300 mb-3 hover:bg-purple-900/50 shadow-md p-4">
            <ProductCarousel images={productImages} imageLinks={imageLinks} linkUrl="https://lynk.id/digiproshop" />
          </div>
          
          {/* Message/Feedback Section */}
          <ExpandableSection title="Kirim Pesan/ Kritik Saran" icon={<Send className="w-5 h-5" />}>
            <form onSubmit={handleSendMessage} className="space-y-3">
              <input type="text" name="name" placeholder="Nama" className="w-full p-2 rounded bg-purple-950/50 border border-purple-300/30 text-white outline-none focus:border-purple-300/70 placeholder:text-white/50" required />
              <textarea name="message" placeholder="Pesan" rows={4} className="w-full p-2 rounded bg-purple-950/50 border border-purple-300/30 text-white outline-none focus:border-purple-300/70 placeholder:text-white/50" required></textarea>
              <button type="submit" className="w-full btn btn-primary">
                Kirim
              </button>
            </form>
          </ExpandableSection>
          
          {/* Footer with Social Links */}
          <Footer />
          
        </div>
      </div>
    </div>;
};

export default Index;
