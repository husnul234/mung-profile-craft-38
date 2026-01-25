import React, { useState } from 'react';
import { Play, ChevronRight } from 'lucide-react';
import { BentoCard } from './ui/BentoCard';
import { Skeleton } from './ui/skeleton';

interface TutorialItem {
  title: string;
  thumbnail?: string;
  url: string;
}

interface CompactTutorialCardProps {
  items?: TutorialItem[];
}

const defaultItems: TutorialItem[] = [
  { 
    title: "Custom GPT Builder", 
    thumbnail: "/free-resources/tutorial.png",
    url: "https://www.youtube.com/@miztergood4473" 
  },
  { 
    title: "Gemini Gems Guide", 
    thumbnail: "/free-resources/customgpt-gems.png",
    url: "https://www.youtube.com/@miztergood4473" 
  },
];

export const CompactTutorialCard = React.memo(({ items = defaultItems }: CompactTutorialCardProps) => {
  const [loadedImages, setLoadedImages] = useState<Record<number, boolean>>({});

  const handleImageLoad = (index: number) => {
    setLoadedImages(prev => ({ ...prev, [index]: true }));
  };

  const displayItems = items.slice(0, 4);

  return (
    <BentoCard size="full" variant="default">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Play className="w-4 h-4 text-red-400/80" />
          <h3 className="text-sm font-medium text-white/90">Tutorial</h3>
        </div>
        <span className="text-[10px] text-white/40">{items.length} Video</span>
      </div>
      
      {/* 2-column Grid with horizontal layout items */}
      <div className="grid grid-cols-2 gap-2">
        {displayItems.map((item, index) => (
          <a
            key={index}
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 p-2 rounded-lg bg-white/[0.03] hover:bg-white/[0.06] transition-colors group"
          >
            {/* Thumbnail - Left */}
            <div className="relative w-10 h-10 rounded-md overflow-hidden flex-shrink-0 bg-white/[0.05]">
              {!loadedImages[index] && (
                <Skeleton className="absolute inset-0" />
              )}
              {item.thumbnail ? (
                <img
                  src={item.thumbnail}
                  alt={item.title}
                  className={`w-full h-full object-cover transition-opacity duration-300 ${
                    loadedImages[index] ? 'opacity-100' : 'opacity-0'
                  }`}
                  onLoad={() => handleImageLoad(index)}
                  loading="lazy"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Play className="w-4 h-4 text-white/30" />
                </div>
              )}
            </div>
            
            {/* Title - Right */}
            <div className="flex-1 min-w-0">
              <p className="text-[11px] text-white/80 truncate group-hover:text-white transition-colors">
                {item.title}
              </p>
            </div>
            
            <ChevronRight className="w-3 h-3 text-white/30 group-hover:text-white/50 transition-colors flex-shrink-0" />
          </a>
        ))}
      </div>
    </BentoCard>
  );
});

CompactTutorialCard.displayName = 'CompactTutorialCard';

export default CompactTutorialCard;
