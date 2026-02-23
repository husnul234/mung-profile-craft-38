import React from 'react';
import { Link } from 'react-router-dom';
import { Play, PlayCircle, ChevronRight } from 'lucide-react';
import { BentoCard } from './ui/BentoCard';
import { useTutorials } from '@/hooks/useTutorials';
import { Skeleton } from './ui/skeleton';
import { useAnalytics } from '@/hooks/useAnalytics';

export const CompactTutorialCard = React.memo(() => {
  const { data: tutorials, isLoading } = useTutorials();
  const { trackClick } = useAnalytics();

  if (isLoading) {
    return (
      <BentoCard size="full" variant="default">
        <Skeleton className="h-4 w-32 mb-3" />
        <Skeleton className="h-12 w-full mb-1" />
        <Skeleton className="h-12 w-full" />
      </BentoCard>
    );
  }

  if (!tutorials || tutorials.length === 0) return null;

  return (
    <BentoCard size="full" variant="default">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <PlayCircle className="w-4 h-4 text-red-400" />
          <h3 className="text-sm font-bold text-foreground">Latest Tutorials</h3>
        </div>
        <Link to="/tutorials" className="flex items-center gap-1 text-[10px] text-muted-foreground hover:text-foreground transition-colors font-medium">
          Lihat Semua <ChevronRight className="w-3 h-3" />
        </Link>
      </div>
      
      <div className="space-y-1">
        {tutorials.map((item) => (
          <a
            key={item.id}
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackClick('tutorials_section', 'tutorial_click', item.id, item.title)}
            className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-muted/50 transition-all duration-200 group"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-red-500/20 to-orange-500/10 flex items-center justify-center flex-shrink-0">
              <Play className="w-3.5 h-3.5 text-red-400 fill-red-400" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-foreground/90 truncate group-hover:text-foreground transition-colors">{item.title}</p>
              <p className="text-[10px] text-muted-foreground">{item.duration || '—'} • {item.platform || 'YouTube'}</p>
            </div>
          </a>
        ))}
      </div>
    </BentoCard>
  );
});

CompactTutorialCard.displayName = 'CompactTutorialCard';
export default CompactTutorialCard;
