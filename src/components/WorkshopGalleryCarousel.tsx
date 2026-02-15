import React, { useState } from 'react';
import { Camera } from 'lucide-react';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import { AspectRatio } from '@/components/ui/aspect-ratio';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { useWorkshopItems } from '@/hooks/useWorkshopItems';

const GalleryImage = React.memo(({ src, alt }: { src: string; alt: string }) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);

  return (
    <div className="relative w-full h-full">
      {!isLoaded && !hasError && (
        <Skeleton className="absolute inset-0 w-full h-full rounded-lg animate-pulse" />
      )}
      {hasError && (
        <div className="absolute inset-0 flex items-center justify-center bg-muted rounded-lg">
          <span className="text-xs text-muted-foreground">Gagal memuat</span>
        </div>
      )}
      <img
        src={src}
        alt={alt}
        className={cn(
          "w-full h-full object-cover rounded-lg transition-opacity duration-500",
          isLoaded ? "opacity-100" : "opacity-0"
        )}
        loading="lazy"
        decoding="async"
        onLoad={() => setIsLoaded(true)}
        onError={() => setHasError(true)}
      />
    </div>
  );
});

GalleryImage.displayName = 'GalleryImage';

export const WorkshopGalleryCarousel = React.memo(() => {
  const { galleryItems, isLoading } = useWorkshopItems('gallery');

  if (isLoading) {
    return <Skeleton className="w-full h-32 rounded-lg" />;
  }

  if (galleryItems.length === 0) return null;

  return (
    <div className="pt-3">
      <div className="flex items-center gap-1.5 mb-2.5 px-1">
        <Camera className="w-3.5 h-3.5 text-muted-foreground" />
        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          Dokumentasi Workshop
        </span>
      </div>

      <Carousel className="w-full" opts={{ loop: true, align: 'start' }}>
        <CarouselContent className="!-ml-0 !gap-2" style={{ marginLeft: 0, gap: '8px' }}>
          {galleryItems.map((item, index) => (
            <CarouselItem
              key={item.id}
              className="basis-[85%] !pl-0 !pr-0"
            >
              <div className="overflow-hidden rounded-xl shadow-sm border border-border/50">
                <AspectRatio ratio={16 / 9}>
                  <GalleryImage
                    src={item.image_url || '/workshop-images/slide-1.jpeg'}
                    alt={item.title || `Dokumentasi ${index + 1}`}
                  />
                </AspectRatio>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        {galleryItems.length > 1 && (
          <>
            <CarouselPrevious className="absolute left-1 -translate-x-0 bg-background/80 hover:bg-background border-border h-7 w-7" />
            <CarouselNext className="absolute right-1 translate-x-0 bg-background/80 hover:bg-background border-border h-7 w-7" />
          </>
        )}
      </Carousel>
    </div>
  );
});

WorkshopGalleryCarousel.displayName = 'WorkshopGalleryCarousel';
export default WorkshopGalleryCarousel;
