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

const defaultItems: TutorialItem[] = [
  { 
    title: "Custom GPT Setup Guide", 
    url: "https://www.youtube.com/@miztergood4473",
    duration: "10 min",
    platform: "YouTube",
  },
  { 
    title: "Gemini Game Gen", 
    url: "https://www.youtube.com/@miztergood4473",
    duration: "15 min",
    platform: "YouTube",
  },
];

export const CompactTutorialCard = React.memo(({ items = defaultItems }: { items?: TutorialItem[] }) => {
  return (
    <BentoCard size="full" variant="default">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <PlayCircle className="w-4 h-4 text-red-400" />
          <h3 className="text-sm font-bold text-white">Latest Tutorials</h3>
        </div>
        <span className="px-2 py-0.5 rounded-full bg-red-500/10 border border-red-500/20 text-[10px] text-red-400 font-medium">{items.length} Videos</span>
      </div>
      
      {/* List view */}
      <div className="space-y-1">
        {items.map((item, index) => (
          <a
            key={index}
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-white/[0.04] transition-all duration-200 group"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-red-500/20 to-orange-500/10 flex items-center justify-center flex-shrink-0">
              <Play className="w-3.5 h-3.5 text-red-400 fill-red-400" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-white/90 truncate group-hover:text-white transition-colors">{item.title}</p>
              <p className="text-[10px] text-slate-500">{item.duration || '—'} • {item.platform || 'YouTube'}</p>
            </div>
          </a>
        ))}
      </div>
    </BentoCard>
  );
});

CompactTutorialCard.displayName = 'CompactTutorialCard';
export default CompactTutorialCard;
