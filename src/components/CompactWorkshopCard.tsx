import React from 'react';
import { FileText, ExternalLink } from 'lucide-react';
import { BentoCard } from './ui/BentoCard';
import { useWorkshopItems } from '@/hooks/useWorkshopItems';
import { Skeleton } from './ui/skeleton';

export const CompactWorkshopCard = React.memo(() => {
  const { trainingItems, isLoading } = useWorkshopItems();
  const featuredItem = trainingItems?.find(item => !item.is_locked && item.image_url);
  const itemCount = trainingItems?.length || 0;

  if (isLoading) {
    return (
      <BentoCard size="full" variant="default">
        <Skeleton className="w-full h-32" />
      </BentoCard>
    );
  }

  const handleClick = () => {
    if (featuredItem?.url && !featuredItem.is_locked) {
      window.open(featuredItem.url, '_blank');
    }
  };

  const thumbnailUrl = featuredItem?.image_url || '/workshop-images/slide-1.jpeg';

  return (
    <BentoCard size="full" variant="default" className="overflow-hidden cursor-pointer group p-0" onClick={handleClick}>
      <div className="flex gap-3 p-3">
        {/* Thumbnail */}
        <div className="relative w-28 h-20 rounded-lg overflow-hidden flex-shrink-0">
          <img 
            src={thumbnailUrl} 
            alt="Workshop AI"
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            loading="lazy"
          />
          <div className="absolute top-1.5 left-1.5 px-1.5 py-0.5 bg-cyan-500/90 rounded text-[8px] font-bold text-white">
            {itemCount} Materi
          </div>
        </div>
        
        {/* Content */}
        <div className="flex-1 flex flex-col justify-between py-0.5">
          <div>
            <div className="flex items-center gap-1.5 mb-1">
              <FileText className="w-3.5 h-3.5 text-cyan-400" />
              <span className="text-[10px] text-cyan-400/80 font-medium">Workshop</span>
            </div>
            <h3 className="text-sm font-semibold text-white/90 leading-tight">Workshop AI Implementation</h3>
            <p className="text-[10px] text-white/40 mt-0.5 line-clamp-2">Hands-on workshop for teams looking to integrate AI into their daily workflow.</p>
          </div>
          <div className="flex items-center gap-1 text-cyan-400/70 mt-1">
            <span className="text-[10px] font-medium">Learn more</span>
            <ExternalLink className="w-3 h-3" />
          </div>
        </div>
      </div>
    </BentoCard>
  );
});

CompactWorkshopCard.displayName = 'CompactWorkshopCard';
export default CompactWorkshopCard;
