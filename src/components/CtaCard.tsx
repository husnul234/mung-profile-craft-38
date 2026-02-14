import React from 'react';
import { Play } from 'lucide-react';
import { useCtaItems } from '@/hooks/useServices';
import { Skeleton } from './ui/skeleton';

export const CtaCard = React.memo(() => {
  const { data: ctaItems, isLoading } = useCtaItems();
  const ctaItem = ctaItems[0];

  if (isLoading) {
    return <Skeleton className="w-full h-14 rounded-xl" />;
  }

  const title = ctaItem?.title || 'Vibe Coding for Teacher';
  const description = ctaItem?.description || 'Build web & apps without coding';
  const link = ctaItem?.link || 'https://youtu.be/y-w56sNAjsc?si=RRUcJbCa3WKfAKTf';

  return (
    <a
      href={link}
      target="_blank"
      rel="noopener noreferrer"
      className="col-span-1 flex items-center gap-3 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 hover:bg-emerald-500/15 transition-all duration-200 group"
    >
      <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
        <Play className="w-4 h-4 text-emerald-400 fill-emerald-400" />
      </div>
      <div className="min-w-0">
        <h3 className="text-sm font-semibold text-white truncate">{title}</h3>
        <p className="text-[10px] text-white/50 truncate">{description}</p>
      </div>
    </a>
  );
});

CtaCard.displayName = 'CtaCard';
export default CtaCard;
