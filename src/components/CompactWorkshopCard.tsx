import React from 'react';
import { FileText, ExternalLink, Lock, Check } from 'lucide-react';
import { BentoCard } from './ui/BentoCard';

interface WorkshopItem {
  title: string;
  url?: string;
  isLocked?: boolean;
}

interface CompactWorkshopCardProps {
  items?: WorkshopItem[];
}

const defaultItems: WorkshopItem[] = [
  { 
    title: "Workshop Optimalisasi AI", 
    url: "https://drive.google.com/drive/folders/16RxT5G6qCRZ-bYdz0YqU_9V0AiokgJr6", 
    isLocked: false 
  },
  { 
    title: "Tutorial Vibe Coding", 
    url: "#", 
    isLocked: true 
  },
  { 
    title: "Bikin Web & App with AI", 
    url: "#", 
    isLocked: true 
  },
];

export const CompactWorkshopCard = React.memo(({ items = defaultItems }: CompactWorkshopCardProps) => {
  const handleItemClick = (item: WorkshopItem) => {
    if (!item.isLocked && item.url && item.url !== "#") {
      window.open(item.url, '_blank');
    }
  };

  return (
    <BentoCard size="half" variant="default">
      <div className="flex items-center gap-2 mb-2">
        <FileText className="w-4 h-4 text-cyan-400/80" />
        <h3 className="text-sm font-medium text-white/90">Workshop</h3>
      </div>
      
      <div className="space-y-1.5">
        {items.slice(0, 3).map((item, index) => (
          <div 
            key={index}
            onClick={() => handleItemClick(item)}
            className={`flex items-center justify-between p-2 rounded-lg text-xs transition-colors ${
              item.isLocked 
                ? 'bg-white/[0.02] text-white/40 cursor-not-allowed' 
                : 'bg-white/[0.03] text-white/70 hover:bg-white/[0.06] cursor-pointer'
            }`}
          >
            <span className="truncate flex-1">{item.title}</span>
            {item.isLocked ? (
              <Lock className="w-3 h-3 text-white/30 flex-shrink-0 ml-2" />
            ) : (
              <ExternalLink className="w-3 h-3 text-cyan-400/60 flex-shrink-0 ml-2" />
            )}
          </div>
        ))}
      </div>
    </BentoCard>
  );
});

CompactWorkshopCard.displayName = 'CompactWorkshopCard';

export default CompactWorkshopCard;
