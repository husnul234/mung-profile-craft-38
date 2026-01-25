import React from 'react';
import { Sparkles, ExternalLink } from 'lucide-react';
import { BentoCard } from './ui/BentoCard';

export const CtaCard = React.memo(() => {
  return (
    <BentoCard 
      size="full" 
      variant="gradient"
      as="a"
      href="https://youtu.be/y-w56sNAjsc?si=RRUcJbCa3WKfAKTf"
      className="relative overflow-hidden"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-purple-400" />
          <div>
            <h3 className="text-sm font-semibold text-white">Vibe Coding</h3>
            <p className="text-[10px] text-white/60">Bikin Web & App dengan AI</p>
          </div>
        </div>
        <div className="flex items-center gap-1 bg-white/10 px-2.5 py-1 rounded-full">
          <span className="text-xs text-white/80">Tonton</span>
          <ExternalLink className="w-3 h-3 text-white/60" />
        </div>
      </div>
    </BentoCard>
  );
});

CtaCard.displayName = 'CtaCard';

export default CtaCard;
