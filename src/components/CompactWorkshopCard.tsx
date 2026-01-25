import React from 'react';
import { FileText, ExternalLink, Lock, Play } from 'lucide-react';
import { BentoCard } from './ui/BentoCard';
import { useWorkshopItems } from '@/hooks/useWorkshopItems';
import { Skeleton } from './ui/skeleton';

export const CompactWorkshopCard = React.memo(() => {
  const { trainingItems, isLoading } = useWorkshopItems();
  
  // Get the first active workshop item with image
  const featuredItem = trainingItems?.find(item => !item.is_locked && item.image_url);
  const otherItems = trainingItems?.filter(item => item.id !== featuredItem?.id).slice(0, 2) || [];

  if (isLoading) {
    return (
      <BentoCard size="half" variant="default">
        <Skeleton className="w-full h-24" />
      </BentoCard>
    );
  }

  const handleClick = () => {
    if (featuredItem?.url && !featuredItem.is_locked) {
      window.open(featuredItem.url, '_blank');
    }
  };

  // Use featured item's image or fallback
  const backgroundImage = featuredItem?.image_url || '/workshop-images/slide-1.jpeg';
  const title = featuredItem?.title || 'Workshop AI';
  const itemCount = trainingItems?.length || 0;

  return (
    <BentoCard 
      size="half" 
      variant="default"
      className="relative overflow-hidden min-h-[100px] cursor-pointer group"
      onClick={handleClick}
    >
      {/* Background Image */}
      <div 
        className="absolute inset-0 bg-cover bg-center transition-transform duration-300 group-hover:scale-105"
        style={{ backgroundImage: `url(${backgroundImage})` }}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/60 to-black/30" />
      </div>
      
      {/* Content */}
      <div className="relative z-10 flex flex-col h-full">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-8 h-8 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center">
            <FileText className="w-4 h-4 text-cyan-400" />
          </div>
          <span className="text-[10px] bg-cyan-500/20 text-cyan-400 px-2 py-0.5 rounded-full font-medium">
            {itemCount} Materi
          </span>
        </div>
        
        <h3 className="text-sm font-medium text-white/90 line-clamp-2">{title}</h3>
        
        <div className="mt-auto flex items-center justify-between">
          <div className="flex -space-x-1">
            {otherItems.slice(0, 2).map((item, idx) => (
              <div 
                key={item.id} 
                className="w-6 h-6 rounded-full bg-white/10 border border-white/20 flex items-center justify-center"
                title={item.title}
              >
                {item.is_locked ? (
                  <Lock className="w-3 h-3 text-white/40" />
                ) : (
                  <Play className="w-3 h-3 text-white/60" />
                )}
              </div>
            ))}
          </div>
          <div className="flex items-center gap-1 text-cyan-400/80">
            <span className="text-xs font-medium">Lihat</span>
            <ExternalLink className="w-3 h-3" />
          </div>
        </div>
      </div>
    </BentoCard>
  );
});

CompactWorkshopCard.displayName = 'CompactWorkshopCard';

export default CompactWorkshopCard;
