
import React, { useState } from 'react';
import { 
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface FreeResource {
  image: string;
  link: string;
}

interface FreeResourcesCarouselProps {
  resources: FreeResource[];
}

export function FreeResourcesCarousel({ resources }: FreeResourcesCarouselProps) {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [selectedUrl, setSelectedUrl] = useState<string>("");

  const handleResourceClick = (link: string, e: React.MouseEvent) => {
    e.preventDefault();
    // Check if it's the Bank Prompt link
    if (link.includes("bankpromptpakhusnulid.netlify.app")) {
      setSelectedUrl(link);
      setIsDrawerOpen(true);
    } else {
      // Open other links in new tab
      window.open(link, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <>
      <div className="relative w-full my-4">
        <Carousel className="w-full max-w-[95%] mx-auto" opts={{ loop: true }}>
          <CarouselContent>
            {resources.map((resource, index) => (
              <CarouselItem key={index} className="basis-full px-2">
                <a 
                  href={resource.link} 
                  onClick={(e) => handleResourceClick(resource.link, e)}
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

      {/* Drawer for embedded iframe */}
      <Drawer open={isDrawerOpen} onOpenChange={setIsDrawerOpen}>
        <DrawerContent className="h-[90vh]">
          <DrawerHeader className="border-b">
            <div className="flex items-center justify-between">
              <DrawerTitle>Bank Prompt</DrawerTitle>
              <DrawerClose asChild>
                <Button variant="ghost" size="icon">
                  <X className="h-4 w-4" />
                </Button>
              </DrawerClose>
            </div>
          </DrawerHeader>
          <div className="flex-1 overflow-hidden">
            <iframe
              src={selectedUrl}
              className="w-full h-full border-0"
              title="Bank Prompt"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            />
          </div>
        </DrawerContent>
      </Drawer>
    </>
  );
}

export default FreeResourcesCarousel;
