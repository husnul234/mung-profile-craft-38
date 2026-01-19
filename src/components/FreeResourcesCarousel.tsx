import React, { useState } from 'react';
import { 
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface FreeResource {
  image: string;
  link: string;
}

interface FreeResourcesCarouselProps {
  resources: FreeResource[];
}

const ImageWithLoader = React.memo(({ src, alt, index }: { src: string; alt: string; index: number }) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);

  return (
    <div className="relative w-full h-full">
      {/* Loading skeleton */}
      {!isLoaded && !hasError && (
        <div className="absolute inset-0 z-10">
          <Skeleton className="w-full h-full rounded-lg animate-pulse" />
        </div>
      )}
      
      {/* Error state */}
      {hasError && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-muted rounded-lg">
          <span className="text-sm text-muted-foreground">Gambar tidak dapat dimuat</span>
        </div>
      )}
      
      {/* Actual image */}
      <img
        src={src}
        alt={alt}
        className={cn(
          "w-full h-full object-cover transition-opacity duration-500",
          isLoaded ? "opacity-100" : "opacity-0"
        )}
        loading="lazy"
        decoding="async"
        width="640"
        height="360"
        onLoad={() => setIsLoaded(true)}
        onError={() => setHasError(true)}
      />
    </div>
  );
});

ImageWithLoader.displayName = 'ImageWithLoader';

export const FreeResourcesCarousel = React.memo(({ resources }: FreeResourcesCarouselProps) => {
  if (resources.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        Tidak ada resource tersedia
      </div>
    );
  }

  return (
    <div className="relative w-full my-4">
      <Carousel className="w-full max-w-[95%] mx-auto" opts={{ loop: true }}>
        <CarouselContent>
          {resources.map((resource, index) => (
            <CarouselItem key={index} className="basis-full px-2">
              <a 
                href={resource.link}
                target="_blank"
                rel="noopener noreferrer"
                className="block"
              >
                <div className="bg-primary/10 rounded-lg overflow-hidden shadow-md md:shadow-lg hover:shadow-lg md:hover:shadow-xl transition-all duration-300 cursor-pointer">
                  <AspectRatio ratio={16/9} className="w-full">
                    <ImageWithLoader 
                      src={resource.image} 
                      alt={`Free Resource ${index + 1}`}
                      index={index}
                    />
                  </AspectRatio>
                </div>
              </a>
            </CarouselItem>
          ))}
        </CarouselContent>
        {resources.length > 1 && (
          <>
            <CarouselPrevious className="absolute left-0 -translate-x-1/2 bg-background/80 hover:bg-background border-border" />
            <CarouselNext className="absolute right-0 translate-x-1/2 bg-background/80 hover:bg-background border-border" />
          </>
        )}
      </Carousel>
    </div>
  );
});

FreeResourcesCarousel.displayName = 'FreeResourcesCarousel';

export default FreeResourcesCarousel;