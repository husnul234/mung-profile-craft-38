
import React from 'react';
import { 
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { AspectRatio } from "@/components/ui/aspect-ratio";

interface FreeResource {
  image: string;
  link: string;
}

interface FreeResourcesCarouselProps {
  resources: FreeResource[];
}

export function FreeResourcesCarousel({ resources }: FreeResourcesCarouselProps) {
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
                <div className="bg-purple-900/30 rounded-lg overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer">
                  <AspectRatio ratio={16/9} className="w-full">
                    <img
                      src={resource.image}
                      alt={`Free Resource ${index + 1}`}
                      className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                    />
                  </AspectRatio>
                </div>
              </a>
            </CarouselItem>
          ))}
        </CarouselContent>
        {resources.length > 1 && (
          <>
            <CarouselPrevious className="absolute left-0 -translate-x-1/2 bg-white/20 hover:bg-white/30" />
            <CarouselNext className="absolute right-0 translate-x-1/2 bg-white/20 hover:bg-white/30" />
          </>
        )}
      </Carousel>
    </div>
  );
}

export default FreeResourcesCarousel;
