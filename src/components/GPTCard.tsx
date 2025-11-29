import React from 'react';
import { ExternalLink } from 'lucide-react';

interface GPTCardProps {
  title: string;
  imageUrl: string;
  gptUrl: string;
}

export function GPTCard({ title, imageUrl, gptUrl }: GPTCardProps) {
  const handleClick = () => {
    window.open(gptUrl, '_blank');
  };

  return (
    <div 
      className="bg-card/60 backdrop-blur-sm rounded-lg p-4 cursor-pointer hover:bg-card/80 transition-all duration-200 border border-border/40 hover:border-border/60"
      onClick={handleClick}
    >
      <div className="flex items-center space-x-3">
        <img 
          src={imageUrl} 
          alt={title}
          className="w-12 h-12 rounded-lg object-cover"
        />
        <div className="flex-1">
          <h4 className="text-foreground font-medium text-sm">{title}</h4>
          <p className="text-muted-foreground text-xs">Custom GPT</p>
        </div>
        <ExternalLink className="w-4 h-4 text-muted-foreground" />
      </div>
    </div>
  );
}

export default GPTCard;