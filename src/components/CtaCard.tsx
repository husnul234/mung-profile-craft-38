import React from 'react';
import {
  Play,
  Sparkles,
  Bot,
  Users,
  Video,
  Zap,
  Star,
  Heart,
  MessageCircle,
  ExternalLink,
} from 'lucide-react';
import { useCtaItems } from '@/hooks/useServices';
import { Skeleton } from './ui/skeleton';
import { useAnalytics } from '@/hooks/useAnalytics';

const ICON_MAP: Record<string, React.ElementType> = {
  Sparkles,
  Bot,
  Users,
  Video,
  Zap,
  Star,
  Heart,
  MessageCircle,
  Play,
};

const GRADIENTS = [
  'from-emerald-600/90 to-emerald-500/80 border-emerald-400/20 hover:from-emerald-600 hover:to-emerald-500/90 hover:shadow-emerald-500/20',
  'from-teal-600/90 to-cyan-600/80 border-cyan-400/20 hover:from-teal-600 hover:to-cyan-600/90 hover:shadow-cyan-500/20',
  'from-indigo-600/90 to-violet-600/80 border-violet-400/20 hover:from-indigo-600 hover:to-violet-600/90 hover:shadow-violet-500/20',
  'from-amber-600/90 to-orange-600/80 border-orange-400/20 hover:from-amber-600 hover:to-orange-600/90 hover:shadow-orange-500/20',
];

export const CtaCard = React.memo(() => {
  const { data: ctaItems, isLoading } = useCtaItems();
  const { trackClick } = useAnalytics();

  if (isLoading) {
    return (
      <>
        <Skeleton className="w-full h-18 rounded-2xl" />
        <Skeleton className="w-full h-18 rounded-2xl" />
      </>
    );
  }

  if (!ctaItems || ctaItems.length === 0) {
    return null;
  }

  return (
    <>
      {ctaItems.map((item, index) => {
        const title = item.title;
        const description = item.description || '';
        const link = item.link || '#';
        const IconComponent = (item.icon && ICON_MAP[item.icon]) ? ICON_MAP[item.icon] : Play;
        const gradientClass = GRADIENTS[index % GRADIENTS.length];

        return (
          <a
            key={item.id}
            href={link}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackClick('cta_section', 'cta_click', item.id, title)}
            className={`flex items-center justify-between p-4 rounded-2xl bg-gradient-to-r border text-white shadow-md hover:shadow-lg transition-all duration-200 group ${gradientClass}`}
          >
            <div className="min-w-0 pr-2">
              <h3 className="text-sm font-bold text-white line-clamp-1">{title}</h3>
              {description && <p className="text-xs text-white/80 line-clamp-1 mt-0.5">{description}</p>}
            </div>
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center shrink-0 ml-3 group-hover:bg-white/30 transition-colors">
              <IconComponent className="w-4 h-4 text-white fill-white/80" />
            </div>
          </a>
        );
      })}
    </>
  );
});

CtaCard.displayName = 'CtaCard';
export default CtaCard;
