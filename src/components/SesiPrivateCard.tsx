import React from 'react';
import { GraduationCap, ExternalLink, Sparkles, Star } from 'lucide-react';
import { BentoCard } from './ui/BentoCard';
import { useServiceItems } from '@/hooks/useServices';
import { Skeleton } from './ui/skeleton';

export const SesiPrivateCard = React.memo(() => {
  const { data: serviceItems, isLoading } = useServiceItems();
  const serviceItem = serviceItems[0];

  if (isLoading) {
    return (
      <BentoCard size="full" variant="default">
        <Skeleton className="w-full h-32" />
      </BentoCard>
    );
  }

  const title = serviceItem?.title || 'Private AI Session';
  const description = serviceItem?.description || '1-on-1 Personalized AI coaching via Zoom. Tailored to your specific needs.';
  const link = serviceItem?.link || 'https://digiproshop.myscalev.com/sesi-one-on-one-duplicated';
  const thumbnailUrl = serviceItem?.image_url || '/workshop-images/slide-2.jpeg';

  return (
    <BentoCard 
      size="full" 
      variant="default"
      as="a"
      href={link}
      className="overflow-hidden p-0"
    >
      <div className="flex gap-3 p-3">
        {/* Thumbnail */}
        <div className="relative w-28 h-20 rounded-lg overflow-hidden flex-shrink-0">
          <img 
            src={thumbnailUrl} 
            alt={title}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            loading="lazy"
          />
          <div className="absolute top-1.5 right-1.5 px-1.5 py-0.5 bg-amber-500/90 rounded text-[8px] font-bold text-black">
            HOT
          </div>
        </div>
        
        {/* Content */}
        <div className="flex-1 flex flex-col justify-between py-0.5">
          <div>
            <div className="flex items-center gap-1.5 mb-1">
              <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
              <span className="text-[10px] text-white/40">Top Rated</span>
            </div>
            <h3 className="text-sm font-semibold text-white/90 leading-tight">{title}</h3>
            <p className="text-[10px] text-white/40 mt-0.5 line-clamp-2">{description}</p>
          </div>
          <div className="flex items-center justify-between mt-1">
            <div className="flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-amber-400" />
              <span className="text-[9px] text-amber-400/80">Paling Diminati</span>
            </div>
            <div className="flex items-center gap-1 text-violet-400/70">
              <span className="text-[10px] font-medium">Book Now</span>
              <ExternalLink className="w-3 h-3" />
            </div>
          </div>
        </div>
      </div>
    </BentoCard>
  );
});

SesiPrivateCard.displayName = 'SesiPrivateCard';
export default SesiPrivateCard;
