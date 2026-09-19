import React, { useState } from 'react';
import { Camera, Sparkles } from 'lucide-react';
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
import { useWorkshopItems, getGalleryImageUrl } from '@/hooks/useWorkshopItems';

const GalleryImage = React.memo(({ src, alt }: { src: string; alt: string }) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);

  return (
    <div className="relative w-full h-full bg-muted/40">
      {!isLoaded && !hasError && (
        <Skeleton className="absolute inset-0 w-full h-full rounded-xl animate-pulse" />
      )}
      {hasError && (
        <div className="absolute inset-0 flex items-center justify-center bg-muted/60 rounded-xl p-2 text-center">
          <span className="text-xs text-muted-foreground">Gambar tidak dapat dimuat</span>
        </div>
      )}
      <img
        src={src}
        alt={alt}
        className={cn(
          "w-full h-full object-cover rounded-xl transition-all duration-500 group-hover:scale-105",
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
    return <Skeleton className="w-full h-44 rounded-2xl" />;
  }

  if (galleryItems.length === 0) return null;

  return (
    <div className="w-full rounded-2xl border border-border/60 bg-card/60 backdrop-blur-sm p-4 shadow-sm">
      <div className="flex items-center justify-between mb-3 px-0.5">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
            <Camera className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs sm:text-sm font-bold text-foreground">Dokumentasi Kegiatan & Workshop</h3>
            <p className="text-[10px] text-muted-foreground">Rekam jejak pelatihan, workshop, dan seminar</p>
          </div>
        </div>
        <span className="text-[10px] font-medium text-muted-foreground bg-muted/80 px-2 py-0.5 rounded-full">
          {galleryItems.length} Foto
        </span>
      </div>

      <Carousel className="w-full relative" opts={{ loop: true, align: 'start' }}>
        <CarouselContent className="-ml-3">
          {galleryItems.map((item, index) => {
            const imageUrl = getGalleryImageUrl(item);
            return (
              <CarouselItem
                key={item.id}
                className="pl-3 basis-[82%] sm:basis-1/2 lg:basis-1/3"
              >
                <div className="group relative overflow-hidden rounded-xl border border-border/50 bg-background shadow-xs">
                  <AspectRatio ratio={16 / 9}>
                    <GalleryImage
                      src={imageUrl}
                      alt={item.title || `Dokumentasi kegiatan ${index + 1}`}
                    />
                  </AspectRatio>
                  {item.title && (
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-2.5 pt-6 text-white transition-opacity">
                      <p className="text-xs font-semibold line-clamp-1 drop-shadow-xs">{item.title}</p>
                      {item.description && (
                        <p className="text-[10px] text-white/80 line-clamp-1 drop-shadow-xs">{item.description}</p>
                      )}
                    </div>
                  )}
                </div>
              </CarouselItem>
            );
          })}
        </CarouselContent>
        {galleryItems.length > 1 && (
          <>
            <CarouselPrevious className="absolute -left-2 top-1/2 -translate-y-1/2 bg-background/90 hover:bg-background border border-border shadow-md h-8 w-8 z-10" />
            <CarouselNext className="absolute -right-2 top-1/2 -translate-y-1/2 bg-background/90 hover:bg-background border border-border shadow-md h-8 w-8 z-10" />
          </>
        )}
      </Carousel>
    </div>
  );
});

WorkshopGalleryCarousel.displayName = 'WorkshopGalleryCarousel';
export default WorkshopGalleryCarousel;
