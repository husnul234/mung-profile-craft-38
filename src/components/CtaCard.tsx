import React from 'react';
import { Play } from 'lucide-react';
import { useCtaItems } from '@/hooks/useServices';
import { Skeleton } from './ui/skeleton';
import { useAnalytics } from '@/hooks/useAnalytics';

export const CtaCard = React.memo(() => {
  const { data: ctaItems, isLoading } = useCtaItems();
  const { trackClick } = useAnalytics();
  const ctaItem = ctaItems[0];

  if (isLoading) {
    return <Skeleton className="w-full h-16 rounded-2xl" />;
  }

  const title = ctaItem?.title || 'Vibe Coding for Teacher';
  const description = ctaItem?.description || 'Build web & apps without coding';
  const link = ctaItem?.link || 'https://youtu.be/y-w56sNAjsc?si=RRUcJbCa3WKfAKTf';

  return (
    <a
      href={link}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => trackClick('cta_section', 'cta_click', undefined, title)}
      className="flex items-center justify-between p-4 rounded-2xl bg-gradient-to-r from-emerald-600/90 to-emerald-500/80 border border-emerald-400/20 hover:from-emerald-600 hover:to-emerald-500/90 hover:shadow-lg hover:shadow-emerald-500/20 transition-[background-color,border-color,box-shadow] duration-200 group"
    >
      <div className="min-w-0">
        <h3 className="text-sm font-bold text-white">{title}</h3>
        <p className="text-xs text-white/70">{description}</p>
      </div>
      <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0 ml-3 group-hover:bg-white/30 transition-colors">
        <Play className="w-4 h-4 text-white fill-white" />
      </div>
    </a>
  );
});

CtaCard.displayName = 'CtaCard';
export default CtaCard;
