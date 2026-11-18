import React from 'react';
import { Link } from 'react-router-dom';
import { Gift, ChevronRight, Video, BookOpen, Sparkles, AppWindow, Github, FolderOpen, Bot, LucideIcon } from 'lucide-react';
import { BentoCard } from './ui/BentoCard';
import { Skeleton } from './ui/skeleton';
import { useFreeResources } from '@/hooks/useFreeResources';
import { useAnalytics } from '@/hooks/useAnalytics';
import { useSocialLocker } from '@/components/SocialLockerProvider';

const getResourceIcon = (item: { link?: string; title?: string }): LucideIcon => {
  const link = (item.link || '').toLowerCase();
  const title = (item.title || '').toLowerCase();

  if (link.includes('github') || title.includes('github') || title.includes('repo')) {
    return Github;
  }
  if (link.includes('tutorial') || title.includes('tutorial') || title.includes('video')) {
    return Video;
  }
  if (link.includes('prompt') || title.includes('prompt')) {
    return BookOpen;
  }
  if (link.includes('claude') || link.includes('skill') || title.includes('claude') || title.includes('skill')) {
    return Bot;
  }
  if (link.includes('custom-gpt') || link.includes('gem') || title.includes('gpt') || title.includes('gem')) {
    return Sparkles;
  }
  if (link.includes('app') || title.includes('app')) {
    return AppWindow;
  }
  if (link.includes('other') || title.includes('other')) {
    return FolderOpen;
  }
  return Gift;
};

export const CompactResourcesCard = React.memo(() => {
  const { data: resources, isLoading } = useFreeResources();
  const { trackClick } = useAnalytics();
  const { interceptClick } = useSocialLocker();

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
        {resources.map((item) => {
          const Icon = getResourceIcon(item);
          const inner = (
            <>
              <div className="w-9 h-9 rounded-xl bg-emerald-400/10 flex items-center justify-center flex-shrink-0">
                <Icon className="w-4 h-4 text-emerald-400" />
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
            <a
              key={item.id}
              href={item.link}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => {
                interceptClick(e, {
                  url: item.link,
                  title: item.title,
                  section: 'free_resources',
                  onUnlocked: handleResourceClick,
                });
              }}
              className={className}
            >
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
