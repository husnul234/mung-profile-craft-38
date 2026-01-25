import React from 'react';
import { Sparkles, Play } from 'lucide-react';
import { BentoCard } from './ui/BentoCard';
import { useCtaItems } from '@/hooks/useServices';
import { Skeleton } from './ui/skeleton';

export const CtaCard = React.memo(() => {
  const { data: ctaItems, isLoading } = useCtaItems();
  const ctaItem = ctaItems[0];

  if (isLoading) {
    return (
      <BentoCard size="full" variant="gradient">
        <Skeleton className="w-full h-16" />
      </BentoCard>
    );
  }

  // Fallback to default if no CTA item in database
  const title = ctaItem?.title || 'Vibe Coding';
  const description = ctaItem?.description || 'Bikin Web & App dengan AI';
  const link = ctaItem?.link || 'https://youtu.be/y-w56sNAjsc?si=RRUcJbCa3WKfAKTf';

  return (
    <BentoCard 
      size="full" 
      variant="gradient"
      as="a"
      href={link}
      className="min-h-[80px]"
    >
      <div className="flex items-center justify-between h-full">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-purple-400" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-white">{title}</h3>
            <p className="text-xs text-white/60">{description}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 bg-white/10 px-3 py-2 rounded-full">
          <Play className="w-3 h-3 text-white/80 fill-white/80" />
          <span className="text-xs text-white/90 font-medium">Tonton</span>
        </div>
      </div>
    </BentoCard>
  );
});

CtaCard.displayName = 'CtaCard';

export default CtaCard;
