import React from 'react';
import {
  ExternalLink,
  Sparkles,
  Bot,
  Users,
  Video,
  Zap,
  Star,
  Heart,
  MessageCircle,
} from 'lucide-react';
import { BentoCard } from './ui/BentoCard';
import { useServiceItems, ServiceItem } from '@/hooks/useServices';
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
};

export const DynamicServiceCards = React.memo(() => {
  const { data: serviceItems, isLoading } = useServiceItems();
  const { trackClick } = useAnalytics();

  if (isLoading) {
    return (
      <div className="space-y-4">
        <BentoCard size="full" variant="default">
          <Skeleton className="w-full h-48 rounded-xl" />
        </BentoCard>
      </div>
    );
  }

  if (!serviceItems || serviceItems.length === 0) {
    return null;
  }

  return (
    <div className="space-y-3.5">
      {serviceItems.map((item) => {
        const title = item.title;
        const description = item.description || '';
        const link = item.link || '#';
        const IconComponent = (item.icon && ICON_MAP[item.icon]) ? ICON_MAP[item.icon] : Sparkles;
        const hasImage = Boolean(item.image_url && item.image_url.trim() !== '');

        // 1. FULL CARD (jika memiliki gambar cover)
        if (hasImage) {
          return (
            <BentoCard
              key={item.id}
              size="full"
              variant="default"
              as="a"
              href={link}
              onClick={() => trackClick('featured_services', 'service_click', item.id, title)}
              className="overflow-hidden p-0 group block cursor-pointer transition-all duration-300 hover:border-primary/50"
            >
              <div className="relative w-full aspect-video overflow-hidden rounded-t-2xl bg-muted/30">
                <img
                  src={item.image_url!}
                  alt={title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute top-3 right-3 px-2.5 py-0.5 rounded-lg bg-red-500/90 text-[10px] font-bold text-white shadow-sm flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  <span>HOT</span>
                </div>
              </div>

              <div className="p-4 space-y-2">
                <div className="flex items-center gap-1.5 text-amber-400">
                  <Star className="w-3.5 h-3.5 fill-amber-400" />
                  <Star className="w-3.5 h-3.5 fill-amber-400" />
                  <Star className="w-3.5 h-3.5 fill-amber-400" />
                  <Star className="w-3.5 h-3.5 fill-amber-400" />
                  <Star className="w-3.5 h-3.5 fill-amber-400" />
                  <span className="text-[11px] text-muted-foreground ml-1">5.0</span>
                </div>

                <h3 className="text-base font-bold text-foreground group-hover:text-primary transition-colors">
                  {title}
                </h3>

                {description && (
                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed line-clamp-2">
                    {description}
                  </p>
                )}

                <div className="pt-2 border-t flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-amber-400">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span className="text-[11px] font-medium">Layanan Unggulan</span>
                  </div>
                  <div className="flex items-center gap-1 text-xs font-semibold text-emerald-500 group-hover:translate-x-0.5 transition-transform">
                    <span>Lihat Layanan</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </div>
                </div>
              </div>
            </BentoCard>
          );
        }

        // 2. MINIMALIST CARD (jika tanpa cover gambar)
        return (
          <BentoCard
            key={item.id}
            size="full"
            variant="default"
            as="a"
            href={link}
            onClick={() => trackClick('featured_services', 'service_click', item.id, title)}
            className="flex items-center justify-between p-4 group cursor-pointer transition-all duration-200 hover:border-primary/40"
          >
            <div className="flex items-center gap-3.5 min-w-0 pr-2">
              <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0 text-primary group-hover:scale-105 transition-transform">
                <IconComponent className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-foreground group-hover:text-primary transition-colors line-clamp-1">
                  {title}
                </h3>
                {description && (
                  <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5 leading-relaxed">
                    {description}
                  </p>
                )}
              </div>
            </div>

            <span className="px-3.5 py-1.5 rounded-xl bg-primary/10 border border-primary/20 text-primary text-xs font-semibold shrink-0 group-hover:bg-primary group-hover:text-primary-foreground transition-all flex items-center gap-1">
              <span>Buka</span>
              <ExternalLink className="w-3 h-3" />
            </span>
          </BentoCard>
        );
      })}
    </div>
  );
});

DynamicServiceCards.displayName = 'DynamicServiceCards';
export default DynamicServiceCards;
