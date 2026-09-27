import React from 'react';
import { FileText, ExternalLink, BookOpen } from 'lucide-react';
import { BentoCard } from './ui/BentoCard';
import { useWorkshopItems, resolveImageUrl } from '@/hooks/useWorkshopItems';
import { useActiveWorkshops } from '@/hooks/useWorkshops';
import { Skeleton } from './ui/skeleton';
import { TrainingItem } from './TrainingItem';
import useEmblaCarousel from 'embla-carousel-react';
import { ThumbnailFallback } from './ThumbnailFallback';

export const CompactWorkshopCard = React.memo(() => {
  const { trainingItems, isLoading: itemsLoading } = useWorkshopItems('training');
  const { data: workshops, isLoading: wsLoading } = useActiveWorkshops();
  const [emblaRef] = useEmblaCarousel({ loop: true, align: 'start' });

  const isLoading = itemsLoading || wsLoading;

  if (isLoading) {
    return (
      <BentoCard size="full" variant="default">
        <Skeleton className="w-full h-48" />
      </BentoCard>
    );
  }

  const hasWorkshops = workshops && workshops.length > 0;
  const hasTrainingItems = trainingItems && trainingItems.length > 0;

  // Jika tidak ada program workshop aktif dan tidak ada materi pelatihan, jangan tampilkan apa-apa
  if (!hasWorkshops && !hasTrainingItems) {
    return null;
  }

  const useCarousel = workshops && workshops.length > 1;

  const WorkshopCard = ({ ws }: { ws: NonNullable<typeof workshops>[number] }) => {
    return (
      <BentoCard size="full" variant="default" className="overflow-hidden group p-0">
        <div className="relative w-full aspect-video overflow-hidden rounded-t-2xl">
          {ws.image_url ? (
            <img
              src={resolveImageUrl(ws.image_url, '')}
              alt={ws.title}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              loading="lazy"
            />
          ) : (
            <ThumbnailFallback title={ws.title} />
          )}
        </div>
        <div className="p-4">
          <div className="flex items-center gap-1.5 mb-1.5">
            <FileText className="w-3.5 h-3.5 text-primary" />
            <span className="text-[10px] text-primary/80 font-semibold uppercase tracking-wider">Workshop</span>
          </div>
          <h3 className="text-base font-bold text-foreground mb-1">{ws.title}</h3>
          {ws.description && <p className="text-sm text-muted-foreground mb-3 leading-relaxed">{ws.description}</p>}
          {ws.link && (
            <a
              href={ws.link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-primary text-primary-foreground text-sm font-semibold rounded-lg hover:bg-primary/90 transition-colors"
            >
              {ws.button_text || 'Selengkapnya'} <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      </BentoCard>
    );
  };

  return (
    <div className="space-y-3">
      {/* Workshop Cards */}
      {hasWorkshops && (
        useCarousel ? (
          <div className="overflow-hidden" ref={emblaRef}>
            <div className="flex gap-3">
              {workshops.map(ws => (
                <div key={ws.id} className="flex-[0_0_85%] min-w-0">
                  <WorkshopCard ws={ws} />
                </div>
              ))}
            </div>
          </div>
        ) : (
          <WorkshopCard ws={workshops[0]} />
        )
      )}

      {/* Training Items List */}
      {hasTrainingItems && (
        <BentoCard size="full" variant="default" className="p-3">
          <div className="flex items-center gap-1.5 mb-2.5">
            <BookOpen className="w-3.5 h-3.5 text-muted-foreground" />
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Materi Pelatihan</span>
          </div>
          <div className="space-y-1.5">
            {trainingItems.map((item) => (
              <TrainingItem
                key={item.id}
                title={item.title}
                icon={<FileText className="w-3.5 h-3.5 text-muted-foreground" />}
                isLocked={item.is_locked}
                url={item.url || '#'}
                password={item.password || ''}
              />
            ))}
          </div>
        </BentoCard>
      )}
    </div>
  );
});

CompactWorkshopCard.displayName = 'CompactWorkshopCard';
export default CompactWorkshopCard;
