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
      <BentoCard size="full" variant="default">
        <div className="flex items-center gap-2 mb-3">
          <Gift className="w-4 h-4 text-pink-400/80" />
          <h3 className="text-sm font-medium text-white/90">Free Resources</h3>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-10 rounded-lg" />
          ))}
        </div>
      </BentoCard>
    );
  }

  const displayResources = resources?.slice(0, 4) || [];

  return (
    <BentoCard size="full" variant="default">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Gift className="w-4 h-4 text-pink-400/80" />
          <h3 className="text-sm font-medium text-white/90">Free Resources</h3>
        </div>
        <span className="text-[10px] text-white/40">{resources?.length || 0} Item</span>
      </div>
      
      {/* 2x2 Grid with horizontal layout items */}
      <div className="grid grid-cols-2 gap-2">
        {displayResources.map((resource, index) => (
          <a
            key={resource.id || index}
            href={resource.link}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 p-2 rounded-lg bg-white/[0.03] hover:bg-white/[0.06] transition-colors group"
          >
            {/* Thumbnail - Left */}
            <div className="relative w-10 h-10 rounded-md overflow-hidden flex-shrink-0 bg-white/[0.05]">
              {!loadedImages[index] && (
                <Skeleton className="absolute inset-0" />
              )}
              <img
                src={resource.image_url}
                alt={resource.title}
                className={`w-full h-full object-cover transition-opacity duration-300 ${
                  loadedImages[index] ? 'opacity-100' : 'opacity-0'
                }`}
                onLoad={() => handleImageLoad(index)}
                loading="lazy"
              />
            </div>
            
            {/* Title - Right */}
            <div className="flex-1 min-w-0">
              <p className="text-[11px] text-white/80 truncate group-hover:text-white transition-colors">
                {resource.title}
              </p>
            </div>
            
            <ChevronRight className="w-3 h-3 text-white/30 group-hover:text-white/50 transition-colors flex-shrink-0" />
          </a>
        ))}
      </div>
    </BentoCard>
  );
});

CompactResourcesCard.displayName = 'CompactResourcesCard';

export default CompactResourcesCard;
