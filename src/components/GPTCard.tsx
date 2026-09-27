import React from 'react';
import { ExternalLink } from 'lucide-react';

interface GPTCardProps {
  title: string;
  imageUrl: string;
  gptUrl: string;
}

import { ThumbnailFallback } from './ThumbnailFallback';

export const GPTCard = React.memo(({ title, imageUrl, gptUrl }: GPTCardProps) => {
  const handleClick = () => {
    window.open(gptUrl, '_blank');
  };

  return (
    <div 
      className="bg-white/[0.03] rounded-lg p-2.5 cursor-pointer hover:bg-white/[0.06] transition-all duration-200 border border-white/[0.06]"
      onClick={handleClick}
    >
      <div className="flex items-center gap-2">
        {imageUrl ? (
          <img 
            src={imageUrl} 
            alt={title}
            className="w-8 h-8 rounded-lg object-cover"
            loading="lazy"
            decoding="async"
            width="32"
            height="32"
          />
        ) : (
          <div className="w-8 h-8 rounded-lg overflow-hidden shrink-0">
            <ThumbnailFallback title={title} hideTitle />
          </div>
        )}
        <div className="flex-1 min-w-0">
          <h4 className="text-white/90 font-medium text-xs truncate">{title}</h4>
          <p className="text-white/40 text-[10px]">Custom GPT</p>
        </div>
        <ExternalLink className="w-3 h-3 text-white/30 flex-shrink-0" />
      </div>
    </div>
  );
});

export default GPTCard;