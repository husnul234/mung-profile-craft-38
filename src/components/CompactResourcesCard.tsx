import React from 'react';
import { Link } from 'react-router-dom';
import { Gift, ChevronRight } from 'lucide-react';
import { BentoCard } from './ui/BentoCard';
import { Skeleton } from './ui/skeleton';
import { useFreeResources } from '@/hooks/useFreeResources';
import { useAnalytics } from '@/hooks/useAnalytics';

export const CompactResourcesCard = React.memo(() => {
  const { data: resources, isLoading } = useFreeResources();
  const { trackClick } = useAnalytics();

  if (isLoading) {
    return (
      <BentoCard size="full" variant="default">
        <Skeleton className="w-full h-40" />
      </BentoCard>
    );
  }

  if (!resources || resources.length === 0) return null;

  const isInternal = (link: string) => link.startsWith('/');

  return (
    <BentoCard size="full" variant="default">
      <h3 className="text-sm font-bold text-foreground mb-3">Curated Resources</h3>
      <div className="space-y-1">
        {resources.slice(0, 6).map((item) => {
          const inner = (
            <>
              <div className="w-9 h-9 rounded-xl bg-emerald-400/10 flex items-center justify-center flex-shrink-0">
                <Gift className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-foreground/90 truncate group-hover:text-foreground transition-colors">{item.title}</p>
              </div>
              <ChevronRight className="w-4 h-4 text-muted-foreground/30 group-hover:text-muted-foreground/60 flex-shrink-0 transition-colors" />
            </>
          );

          const className = "flex items-center gap-3 p-2.5 rounded-xl hover:bg-muted/50 transition-all duration-200 group";
          const handleResourceClick = () => trackClick('resources_section', 'resource_click', item.id, item.title);

          return isInternal(item.link) ? (
            <Link key={item.id} to={item.link} onClick={handleResourceClick} className={className}>
              {inner}
            </Link>
          ) : (
            <a key={item.id} href={item.link} target="_blank" rel="noopener noreferrer" onClick={handleResourceClick} className={className}>
              {inner}
            </a>
          );
        })}
      </div>
    </BentoCard>
  );
});

CompactResourcesCard.displayName = 'CompactResourcesCard';
export default CompactResourcesCard;
