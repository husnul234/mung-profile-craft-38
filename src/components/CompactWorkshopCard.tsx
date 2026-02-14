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
        <Skeleton className="w-full h-48" />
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
      {/* Image top */}
      <div className="relative w-full aspect-video overflow-hidden rounded-t-2xl">
        <img 
          src={thumbnailUrl} 
          alt="Workshop AI"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute top-3 right-3 px-2 py-1 bg-cyan-500/90 rounded-lg text-[10px] font-bold text-white">
          {itemCount} Materi
        </div>
      </div>
      
      {/* Content bottom */}
      <div className="p-4">
        <div className="flex items-center gap-1.5 mb-1.5">
          <FileText className="w-3.5 h-3.5 text-cyan-400" />
          <span className="text-[10px] text-cyan-400/80 font-semibold uppercase tracking-wider">Workshop</span>
        </div>
        <h3 className="text-base font-bold text-white mb-1">Workshop AI Implementation</h3>
        <p className="text-sm text-slate-400 mb-3 leading-relaxed">Hands-on workshop for teams looking to integrate AI into their daily workflow.</p>
        <div className="flex items-center gap-1.5 text-emerald-400">
          <span className="text-xs font-medium">Learn more</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </div>
      </div>
    </BentoCard>
  );
});

CompactWorkshopCard.displayName = 'CompactWorkshopCard';
export default CompactWorkshopCard;
