import React from 'react';
import { ExternalLink, Sparkles, Star } from 'lucide-react';
import { BentoCard } from './ui/BentoCard';
import { useServiceItems } from '@/hooks/useServices';
import { Skeleton } from './ui/skeleton';
import { useAnalytics } from '@/hooks/useAnalytics';

import { ThumbnailFallback } from './ThumbnailFallback';

export const SesiPrivateCard = React.memo(() => {
  const { data: serviceItems, isLoading } = useServiceItems();
  const { trackClick } = useAnalytics();
  const serviceItem = serviceItems[0];

  if (isLoading) {
    return (
      <BentoCard size="full" variant="default">
        <Skeleton className="w-full h-48" />
      </BentoCard>
    );
  }

  const title = serviceItem?.title || 'Private AI Session';
  const description = serviceItem?.description || '1-on-1 Personalized AI coaching via Zoom. Tailored to your specific needs.';
  const link = serviceItem?.link || 'https://digiproshop.myscalev.com/sesi-one-on-one-duplicated';
  const thumbnailUrl = serviceItem?.image_url;

  return (
      <BentoCard 
        size="full" 
        variant="default"
        as="a"
        href={link}
        onClick={() => trackClick('private_session', 'book_click', undefined, title)}
        className="overflow-hidden p-0 group"
    >
      <div className="relative w-full aspect-video overflow-hidden rounded-t-2xl">
        {thumbnailUrl ? (
          <img 
            src={thumbnailUrl} 
            alt={title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <ThumbnailFallback title={title} />
        )}
        <div className="absolute top-3 right-3 px-2 py-0.5 rounded-lg bg-red-500/90 text-[10px] font-bold text-white">
          HOT
        </div>
      </div>
      
      <div className="p-4">
        <h3 className="text-base font-bold text-foreground mb-1.5">{title}</h3>
        <div className="flex items-center gap-1.5 mb-2">
          <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
          <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
          <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
          <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
          <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
        </div>
        <p className="text-sm text-muted-foreground mb-3 leading-relaxed">{description}</p>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-[11px] text-amber-400/80 font-medium">Paling Diminati</span>
          </div>
          <div className="flex items-center gap-1.5 text-emerald-400">
            <span className="text-xs font-medium">Book Now</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </div>
        </div>
      </div>
    </BentoCard>
  );
});

SesiPrivateCard.displayName = 'SesiPrivateCard';
export default SesiPrivateCard;
