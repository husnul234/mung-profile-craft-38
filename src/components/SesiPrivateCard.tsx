import React from 'react';
import { GraduationCap, ExternalLink, Sparkles } from 'lucide-react';
import { BentoCard } from './ui/BentoCard';
import { useServiceItems } from '@/hooks/useServices';
import { Skeleton } from './ui/skeleton';

export const SesiPrivateCard = React.memo(() => {
  const { data: serviceItems, isLoading } = useServiceItems();
  
  // Get the first service item (Private AI Session)
  const serviceItem = serviceItems[0];

  if (isLoading) {
    return (
      <BentoCard size="half" variant="featured">
        <Skeleton className="w-full h-28" />
      </BentoCard>
    );
  }

  const title = serviceItem?.title || 'Sesi Private AI';
  const description = serviceItem?.description || 'Belajar 1-on-1 dengan mentor';
  const link = serviceItem?.link || 'https://digiproshop.myscalev.com/sesi-one-on-one-duplicated';
  const thumbnailUrl = serviceItem?.image_url || '/workshop-images/slide-2.jpeg';

  return (
    <BentoCard 
      size="half" 
      variant="featured"
      as="a"
      href={link}
      className="overflow-hidden p-0"
    >
      {/* Thumbnail Area - Top */}
      <div className="relative aspect-[16/10] w-full overflow-hidden">
        <img 
          src={thumbnailUrl} 
          alt={title}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute top-2 right-2 px-2 py-0.5 bg-amber-500/90 rounded text-[9px] font-bold text-black">
          HOT
        </div>
      </div>
      
      {/* Text Area - Bottom */}
      <div className="p-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <GraduationCap className="w-4 h-4 text-violet-300" />
            <h3 className="text-sm font-medium text-white/90">{title}</h3>
          </div>
          <ExternalLink className="w-3 h-3 text-white/50" />
        </div>
        <p className="text-[10px] text-white/50 mt-1">{description}</p>
        <div className="flex items-center gap-1 mt-1.5">
          <Sparkles className="w-3 h-3 text-amber-400" />
          <span className="text-[9px] text-amber-400/80">Paling Diminati</span>
        </div>
      </div>
    </BentoCard>
  );
});

SesiPrivateCard.displayName = 'SesiPrivateCard';

export default SesiPrivateCard;
