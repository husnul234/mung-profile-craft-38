import React from 'react';
import { Bot, Users, ExternalLink, MessageCircle } from 'lucide-react';
import { BentoCard } from './ui/BentoCard';

export const ServiceCards = React.memo(() => {
  return (
    <>
      {/* Private AI Session Card */}
      <BentoCard 
        size="half" 
        variant="gradient"
        as="a"
        href="https://lynk.id/pakhusnul/vPyL7oE"
      >
        <div className="flex items-center gap-2 mb-1">
          <Bot className="w-4 h-4 text-purple-400" />
          <h3 className="text-sm font-medium text-white/90">Private AI Session</h3>
        </div>
        <p className="text-[10px] text-white/50 mb-2">Belajar AI 1-on-1 via Zoom</p>
        <div className="flex items-center gap-1 text-purple-400/80">
          <span className="text-xs font-medium">Daftar</span>
          <ExternalLink className="w-3 h-3" />
        </div>
      </BentoCard>

      {/* WA Group Card */}
      <BentoCard 
        size="half" 
        variant="accent"
        as="a"
        href="https://chat.whatsapp.com/LxZPAOuJtOaGqXqJSa0ywV"
      >
        <div className="flex items-center gap-2 mb-1">
          <Users className="w-4 h-4 text-green-400" />
          <h3 className="text-sm font-medium text-white/90">Grup Komunitas</h3>
        </div>
        <p className="text-[10px] text-white/50 mb-2">Gabung WA Group AI Enthusiast</p>
        <div className="flex items-center gap-1 text-green-400/80">
          <MessageCircle className="w-3 h-3" />
          <span className="text-xs font-medium">Join Grup</span>
        </div>
      </BentoCard>
    </>
  );
});

ServiceCards.displayName = 'ServiceCards';

export default ServiceCards;
