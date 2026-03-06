import React from 'react';
import { FileText, ExternalLink, BookOpen } from 'lucide-react';
import { BentoCard } from './ui/BentoCard';
import { useWorkshopItems } from '@/hooks/useWorkshopItems';
import { useActiveWorkshops } from '@/hooks/useWorkshops';
import { Skeleton } from './ui/skeleton';
import { TrainingItem } from './TrainingItem';
import { WorkshopGalleryCarousel } from './WorkshopGalleryCarousel';
import useEmblaCarousel from 'embla-carousel-react';

export const CompactWorkshopCard = React.memo(() => {
  const { trainingItems, galleryItems, isLoading: itemsLoading } = useWorkshopItems();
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
  const useCarousel = workshops && workshops.length > 1;

  const WorkshopCard = ({ ws }: { ws: typeof workshops extends (infer T)[] | undefined ? T : never }) => {
    const image = ws.image_url || galleryItems?.[0]?.image_url || trainingItems?.[0]?.image_url || '/workshop-images/slide-1.jpeg';
    return (
      <BentoCard size="full" variant="default" className="overflow-hidden group p-0">
        <div className="relative w-full aspect-video overflow-hidden rounded-t-2xl">
          <img src={image} alt={ws.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" loading="lazy" />
        </div>
        <div className="p-4">
          <div className="flex items-center gap-1.5 mb-1.5">
            <FileText className="w-3.5 h-3.5 text-primary" />
            <span className="text-[10px] text-primary/80 font-semibold uppercase tracking-wider">Workshop</span>
          </div>
          <h3 className="text-base font-bold text-foreground mb-1">{ws.title}</h3>
          {ws.description && <p className="text-sm text-muted-foreground mb-3 leading-relaxed">{ws.description}</p>}
          {ws.link && (
            <a href={ws.link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 px-4 py-2 bg-primary text-primary-foreground text-sm font-semibold rounded-lg hover:bg-primary/90 transition-colors">
              {ws.button_text || 'Selengkapnya'} <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      </BentoCard>
    );
  };

  // Fallback for no workshops in the new table — show nothing for the header card
  const FallbackCard = () => {
    const featuredImage = galleryItems?.[0]?.image_url || trainingItems?.[0]?.image_url || '/workshop-images/slide-1.jpeg';
    const itemCount = trainingItems?.length || 0;
    return (
      <BentoCard size="full" variant="default" className="overflow-hidden group p-0">
        <div className="relative w-full aspect-video overflow-hidden rounded-t-2xl">
          <img src={featuredImage} alt="Workshop AI" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" loading="lazy" />
          {itemCount > 0 && (
            <div className="absolute top-3 right-3 px-2 py-1 bg-primary/90 rounded-lg text-[10px] font-bold text-primary-foreground">{itemCount} Materi</div>
          )}
        </div>
        <div className="p-4">
          <div className="flex items-center gap-1.5 mb-1.5">
            <FileText className="w-3.5 h-3.5 text-primary" />
            <span className="text-[10px] text-primary/80 font-semibold uppercase tracking-wider">Workshop</span>
          </div>
          <h3 className="text-base font-bold text-foreground mb-1">Workshop Offline Optimalisasi AI untuk Pembelajaran</h3>
          <p className="text-sm text-muted-foreground mb-3 leading-relaxed">Pelatihan hands-on bagi guru untuk mengintegrasikan AI ke dalam aktivitas belajar-mengajar sehari-hari.</p>
        </div>
      </BentoCard>
    );
  };

  return (
    <div className="space-y-3">
      {/* Workshop Header Cards */}
      {hasWorkshops ? (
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
      ) : (
        <FallbackCard />
      )}

      {/* Training Items List */}
      {trainingItems.length > 0 && (
        <BentoCard size="full" variant="default" className="p-3">
          <div className="flex items-center gap-1.5 mb-2.5">
            <BookOpen className="w-3.5 h-3.5 text-muted-foreground" />
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Materi Pelatihan</span>
          </div>
          <div className="space-y-1.5">
            {trainingItems.map((item) => (
              <TrainingItem key={item.id} title={item.title} icon={<FileText className="w-3.5 h-3.5 text-muted-foreground" />} isLocked={item.is_locked} url={item.url || '#'} password={item.password || ''} />
            ))}
          </div>
        </BentoCard>
      )}

      {/* Gallery Carousel */}
      {galleryItems.length > 0 && (
        <BentoCard size="full" variant="default" className="p-3">
          <WorkshopGalleryCarousel />
        </BentoCard>
      )}
    </div>
  );
});

CompactWorkshopCard.displayName = 'CompactWorkshopCard';
export default CompactWorkshopCard;
