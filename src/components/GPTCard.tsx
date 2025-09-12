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
      className="bg-purple-900/40 rounded-lg p-4 cursor-pointer hover:bg-purple-900/60 transition-all duration-200 border border-purple-300/20"
      onClick={handleClick}
    >
      <div className="flex items-center space-x-3">
        <img 
          src={imageUrl} 
          alt={title}
          className="w-12 h-12 rounded-lg object-cover"
        />
        <div className="flex-1">
          <h4 className="text-white font-medium text-sm">{title}</h4>
          <p className="text-purple-200 text-xs">Custom GPT</p>
        </div>
        <ExternalLink className="w-4 h-4 text-purple-300" />
      </div>
    </div>
  );
}

export default GPTCard;