import React, { useState } from 'react';
import { Gift, ChevronRight } from 'lucide-react';
import { BentoCard } from './ui/BentoCard';
import { Skeleton } from './ui/skeleton';
import { useFreeResources } from '@/hooks/useFreeResources';

export const CompactResourcesCard = React.memo(() => {
  const { data: resources, isLoading } = useFreeResources();
  const [loadedImages, setLoadedImages] = useState<Record<number, boolean>>({});

  const handleImageLoad = (index: number) => {
    setLoadedImages(prev => ({ ...prev, [index]: true }));
  };

  if (isLoading) {
    return (
      <BentoCard size="half" variant="default">
        <Skeleton className="w-full h-24" />
      </BentoCard>
    );
  }

  const displayResources = resources?.slice(0, 3) || [];

  return (
    <BentoCard size="half" variant="default" className="p-3">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <Gift className="w-4 h-4 text-pink-400/80" />
          <h3 className="text-sm font-medium text-white/90">Free Resources</h3>
        </div>
        <span className="text-[10px] bg-pink-500/20 text-pink-400 px-2 py-0.5 rounded-full">
          {resources?.length || 0} Item
        </span>
      </div>
      
      <div className="space-y-2">
        {displayResources.map((resource, index) => (
          <a 
            key={resource.id}
            href={resource.link}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 p-1.5 rounded-lg bg-white/[0.03] hover:bg-white/[0.06] transition-colors group"
          >
            <div className="relative w-10 h-10 rounded overflow-hidden flex-shrink-0 bg-white/[0.03]">
              {!loadedImages[index] && (
                <Skeleton className="absolute inset-0" />
              )}
              <img 
                src={resource.image_url}
                alt={resource.title}
                className={`w-full h-full object-cover transition-opacity ${
                  loadedImages[index] ? 'opacity-100' : 'opacity-0'
                }`}
                onLoad={() => handleImageLoad(index)}
              />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-white/80 truncate">{resource.title}</p>
            </div>
            <ChevronRight className="w-3 h-3 text-white/30 group-hover:text-white/60 transition-colors flex-shrink-0" />
          </a>
        ))}
      </div>
    </BentoCard>
  );
});

CompactResourcesCard.displayName = 'CompactResourcesCard';

export default CompactResourcesCard;
