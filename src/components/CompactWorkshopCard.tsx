import React from 'react';
import { FileText, ExternalLink } from 'lucide-react';
import { BentoCard } from './ui/BentoCard';
import { useWorkshopItems } from '@/hooks/useWorkshopItems';
import { Skeleton } from './ui/skeleton';

export const CompactWorkshopCard = React.memo(() => {
  const { trainingItems, isLoading } = useWorkshopItems();
  
  // Get the first active workshop item with image
  const featuredItem = trainingItems?.find(item => !item.is_locked && item.image_url);
  const itemCount = trainingItems?.length || 0;

  if (isLoading) {
    return (
      <BentoCard size="half" variant="default">
        <Skeleton className="w-full h-28" />
      </BentoCard>
    );
  }

  const handleClick = () => {
    if (featuredItem?.url && !featuredItem.is_locked) {
      window.open(featuredItem.url, '_blank');
    }
  };

  // Use featured item's image or fallback
  const thumbnailUrl = featuredItem?.image_url || '/workshop-images/slide-1.jpeg';
  const title = 'Workshop AI';

  return (
    <BentoCard 
      size="half" 
      variant="default"
      className="overflow-hidden cursor-pointer group p-0"
      onClick={handleClick}
    >
      {/* Thumbnail Area - Top */}
      <div className="relative aspect-[16/10] w-full overflow-hidden">
        <img 
          src={thumbnailUrl} 
          alt={title}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute top-2 right-2 px-2 py-0.5 bg-cyan-500/90 rounded text-[9px] font-bold text-white">
          {itemCount} Materi
        </div>
      </div>
      
      {/* Text Area - Bottom */}
      <div className="p-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FileText className="w-4 h-4 text-cyan-400" />
          <h3 className="text-sm font-medium text-white/90">{title}</h3>
        </div>
        <div className="flex items-center gap-1 text-cyan-400/80">
          <span className="text-[10px] font-medium">Lihat</span>
          <ExternalLink className="w-3 h-3" />
        </div>
      </div>
    </BentoCard>
  );
});

CompactWorkshopCard.displayName = 'CompactWorkshopCard';

export default CompactWorkshopCard;
