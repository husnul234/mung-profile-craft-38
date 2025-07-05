
import React, { useEffect, useState } from 'react';
import { 
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { ChevronRight } from 'lucide-react';
import { AspectRatio } from "@/components/ui/aspect-ratio";

interface ProductImage {
  src: string;
  url: string;
}

interface ProductCarouselProps {
  images: string[];
  imageLinks?: Record<string, string>;
  linkUrl: string;
}

export function ProductCarousel({ images, imageLinks = {}, linkUrl }: ProductCarouselProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div className="relative w-full my-6">
      <h3 className="text-xl font-bold text-white mb-4 text-center">Produk Digital Karya Digiproshop</h3>
      
      <Carousel className="w-full max-w-[100%] mx-auto" opts={{ loop: true }}>
        <CarouselContent>
          {images.map((image, index) => (
            <CarouselItem key={index} className="basis-full sm:basis-3/4 md:basis-2/3 px-2">
              <a 
                href={imageLinks[image] || '#'} 
                target="_blank" 
                rel="noopener noreferrer"
                className="block"
              >
                <div className="bg-purple-900/30 rounded-lg overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer">
                  <AspectRatio ratio={4/3} className="w-full">
                    <img
                      src={image}
                      alt={`Product ${index + 1}`}
                      className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                    />
                  </AspectRatio>
                </div>
              </a>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className="absolute left-0 -translate-x-1/2 bg-white/20 hover:bg-white/30" />
        <CarouselNext className="absolute right-0 translate-x-1/2 bg-white/20 hover:bg-white/30" />
      </Carousel>

      <div className="mt-6 flex justify-center">
        <a 
          href={linkUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-primary flex items-center gap-2"
        >
          Produk Lainnya
          <ChevronRight className="w-4 h-4" />
        </a>
      </div>
    </div>
  );
}

export default ProductCarousel;
