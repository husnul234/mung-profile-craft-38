import React from 'react';
import { Gift, ExternalLink } from 'lucide-react';
import { BentoCard } from './ui/BentoCard';
import { Skeleton } from './ui/skeleton';

interface FreeResource {
  image: string;
  link: string;
}

interface CompactResourcesCardProps {
  resources: FreeResource[];
}

export const CompactResourcesCard = React.memo(({ resources }: CompactResourcesCardProps) => {
  const [loadedImages, setLoadedImages] = React.useState<Record<number, boolean>>({});

  const handleImageLoad = (index: number) => {
    setLoadedImages(prev => ({ ...prev, [index]: true }));
  };

  // Show first 4 resources in a 2x2 grid
  const displayResources = resources.slice(0, 4);

  return (
    <BentoCard size="half" variant="default">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5">
          <Gift className="w-3.5 h-3.5 text-emerald-400/80" />
          <h3 className="text-xs font-medium text-white/90">Free Resources</h3>
        </div>
        <a 
          href={resources[0]?.link || '#'} 
          target="_blank" 
          rel="noopener noreferrer"
          className="text-[9px] text-white/40 hover:text-white/60 flex items-center gap-0.5"
        >
          <ExternalLink className="w-2 h-2" />
        </a>
      </div>
      
      <div className="grid grid-cols-2 gap-1">
        {displayResources.map((resource, index) => (
          <a
            key={index}
            href={resource.link}
            target="_blank"
            rel="noopener noreferrer"
            className="group block"
          >
            <div className="aspect-[16/10] rounded-md overflow-hidden bg-white/[0.03] relative">
              {!loadedImages[index] && (
                <Skeleton className="absolute inset-0 rounded-md" />
              )}
              <img 
                src={resource.image} 
                alt={`Resource ${index + 1}`}
                className={`w-full h-full object-cover transition-all duration-200 group-hover:scale-105 ${
                  loadedImages[index] ? 'opacity-70 group-hover:opacity-100' : 'opacity-0'
                }`}
                loading="lazy"
                onLoad={() => handleImageLoad(index)}
              />
            </div>
          </a>
        ))}
      </div>
    </BentoCard>
  );
});

CompactResourcesCard.displayName = 'CompactResourcesCard';

export default CompactResourcesCard;
