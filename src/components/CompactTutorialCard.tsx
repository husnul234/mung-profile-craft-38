import React from 'react';
import { Play, ExternalLink } from 'lucide-react';
import { BentoCard } from './ui/BentoCard';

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
  return (
    <BentoCard size="half" variant="default">
      <div className="flex items-center gap-2 mb-2">
        <Play className="w-4 h-4 text-red-400/80" />
        <h3 className="text-sm font-medium text-white/90">Tutorial</h3>
      </div>
      
      <div className="grid grid-cols-2 gap-1.5">
        {items.slice(0, 2).map((item, index) => (
          <a
            key={index}
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative aspect-video rounded-lg overflow-hidden bg-white/[0.03]"
          >
            {item.thumbnail ? (
              <img 
                src={item.thumbnail} 
                alt={item.title}
                className="w-full h-full object-cover opacity-70 group-hover:opacity-90 transition-opacity"
                loading="lazy"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <Play className="w-6 h-6 text-white/30" />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            <div className="absolute bottom-1 left-1 right-1">
              <p className="text-[9px] text-white/80 truncate">{item.title}</p>
            </div>
          </a>
        ))}
      </div>
    </BentoCard>
  );
});

CompactTutorialCard.displayName = 'CompactTutorialCard';

export default CompactTutorialCard;
