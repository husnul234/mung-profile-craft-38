import React from 'react';
import { Play, PlayCircle } from 'lucide-react';
import { BentoCard } from './ui/BentoCard';

interface TutorialItem {
  title: string;
  thumbnail?: string;
  url: string;
  duration?: string;
  platform?: string;
}

interface CompactTutorialCardProps {
  items?: TutorialItem[];
}

const defaultItems: TutorialItem[] = [
  { 
    title: "Custom GPT Setup Guide", 
    thumbnail: "/free-resources/tutorial.png",
    url: "https://www.youtube.com/@miztergood4473",
    duration: "10 min",
    platform: "YouTube",
  },
  { 
    title: "Gemini Game Gen", 
    thumbnail: "/free-resources/customgpt-gems.png",
    url: "https://www.youtube.com/@miztergood4473",
    duration: "15 min",
    platform: "YouTube",
  },
];

export const CompactTutorialCard = React.memo(({ items = defaultItems }: CompactTutorialCardProps) => {
  return (
    <BentoCard size="full" variant="default">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <PlayCircle className="w-4 h-4 text-red-400/80" />
          <h3 className="text-sm font-semibold text-white/90">Latest Tutorials</h3>
        </div>
        <span className="px-2 py-0.5 rounded-full bg-white/[0.05] text-[10px] text-white/50">{items.length} Videos</span>
      </div>
      
      {/* List view */}
      <div className="space-y-1">
        {items.map((item, index) => (
          <a
            key={index}
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/[0.04] transition-colors group"
          >
            <div className="w-8 h-8 rounded-lg bg-red-500/10 flex items-center justify-center flex-shrink-0">
              <Play className="w-3.5 h-3.5 text-red-400 fill-red-400" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-white/80 truncate group-hover:text-white transition-colors">{item.title}</p>
              <p className="text-[10px] text-white/30">{item.duration || '—'} • {item.platform || 'YouTube'}</p>
            </div>
          </a>
        ))}
      </div>
    </BentoCard>
  );
});

CompactTutorialCard.displayName = 'CompactTutorialCard';
export default CompactTutorialCard;
