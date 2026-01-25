import React from 'react';
import { Bot, Users, ExternalLink, MessageCircle, Sparkles, Video, Zap, Star, Heart } from 'lucide-react';
import { BentoCard } from './ui/BentoCard';
import { useServiceItems } from '@/hooks/useServices';
import { Skeleton } from './ui/skeleton';

const ICON_MAP: Record<string, React.ElementType> = {
  Bot,
  Users,
  Sparkles,
  Video,
  Zap,
  Star,
  Heart,
  MessageCircle,
};

export const ServiceCards = React.memo(() => {
  const { data: serviceItems, isLoading } = useServiceItems();

  if (isLoading) {
    return (
      <>
        <BentoCard size="half" variant="gradient">
          <Skeleton className="w-full h-24" />
        </BentoCard>
        <BentoCard size="half" variant="accent">
          <Skeleton className="w-full h-24" />
        </BentoCard>
      </>
    );
  }

  // Default items if database is empty
  const defaultItems = [
    {
      id: 'default-1',
      title: 'Private AI Session',
      description: 'Belajar AI 1-on-1 via Zoom',
      link: 'https://lynk.id/pakhusnul/vPyL7oE',
      icon: 'Bot',
      image_url: null,
      type: 'service' as const,
      order_index: 0,
      is_active: true,
      created_at: '',
      updated_at: '',
    },
    {
      id: 'default-2',
      title: 'Grup Komunitas',
      description: 'Gabung WA Group AI Enthusiast',
      link: 'https://chat.whatsapp.com/LxZPAOuJtOaGqXqJSa0ywV',
      icon: 'Users',
      image_url: null,
      type: 'service' as const,
      order_index: 1,
      is_active: true,
      created_at: '',
      updated_at: '',
    },
  ];

  const items = serviceItems.length > 0 ? serviceItems : defaultItems;
  const variants = ['featured', 'accent'] as const;
  const iconColors = ['text-purple-400', 'text-green-400', 'text-cyan-400', 'text-yellow-400'];

  return (
    <>
      {items.slice(0, 2).map((item, index) => {
        const IconComponent = ICON_MAP[item.icon || 'Sparkles'] || Sparkles;
        const variant = variants[index % variants.length];
        const iconColor = iconColors[index % iconColors.length];

        return (
          <BentoCard 
            key={item.id}
            size="half" 
            variant={variant}
            as="a"
            href={item.link || '#'}
            className="relative overflow-hidden min-h-[100px]"
          >
            {/* Background Image */}
            {item.image_url && (
              <div 
                className="absolute inset-0 bg-cover bg-center"
                style={{ backgroundImage: `url(${item.image_url})` }}
              >
                <div className={`absolute inset-0 ${
                  variant === 'featured' 
                    ? 'bg-gradient-to-t from-violet-900/90 via-violet-900/70 to-transparent' 
                    : 'bg-gradient-to-t from-black/80 via-black/60 to-transparent'
                }`} />
              </div>
            )}
            
            {/* Content */}
            <div className="relative z-10 flex flex-col h-full">
              <div className="flex items-center gap-2 mb-2">
                <div className={`w-8 h-8 rounded-full bg-white/10 flex items-center justify-center ${item.image_url ? 'backdrop-blur-sm' : ''}`}>
                  <IconComponent className={`w-4 h-4 ${iconColor}`} />
                </div>
                {index === 0 && (
                  <span className="text-[10px] bg-yellow-500/20 text-yellow-400 px-2 py-0.5 rounded-full font-medium">
                    HOT
                  </span>
                )}
              </div>
              <h3 className="text-sm font-medium text-white/90">{item.title}</h3>
              <p className="text-[10px] text-white/50 mb-2 line-clamp-2">{item.description}</p>
              <div className="mt-auto flex items-center gap-1 text-white/70">
                {index === 0 ? (
                  <>
                    <span className="text-xs font-medium">Daftar</span>
                    <ExternalLink className="w-3 h-3" />
                  </>
                ) : (
                  <>
                    <MessageCircle className="w-3 h-3" />
                    <span className="text-xs font-medium">Join Grup</span>
                  </>
                )}
              </div>
            </div>
          </BentoCard>
        );
      })}
    </>
  );
});

ServiceCards.displayName = 'ServiceCards';

export default ServiceCards;
