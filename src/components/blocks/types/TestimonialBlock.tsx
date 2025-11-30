import { Tables } from '@/integrations/supabase/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent } from '@/components/ui/card';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import { Star } from 'lucide-react';

type ContentBlock = Tables<'content_blocks'>;

interface TestimonialBlockProps {
  block: ContentBlock;
  layoutStyle?: string;
}

export function TestimonialBlock({ block, layoutStyle = 'default' }: TestimonialBlockProps) {
  const content = block.content as {
    testimonials?: Array<{
      name: string;
      role?: string;
      avatar?: string;
      content: string;
      rating?: number;
    }>;
  };

  if (!content.testimonials || content.testimonials.length === 0) {
    return null;
  }

  const items = content.testimonials;

  // Compact layout - horizontal list
  if (layoutStyle === 'compact') {
    return (
      <div className="bg-muted/50 rounded-lg p-4 border border-border">
        {block.title && (
          <h4 className="font-semibold text-foreground mb-3">{block.title}</h4>
        )}
        <div className="flex gap-4 overflow-x-auto pb-2">
          {items.map((item, index) => (
            <div key={index} className="flex-shrink-0 w-64 p-3 bg-card rounded border border-border">
              <p className="text-sm text-muted-foreground italic mb-2">"{item.content}"</p>
              <div className="flex items-center gap-2">
                {item.avatar && (
                  <img src={item.avatar} alt={item.name} className="w-6 h-6 rounded-full" />
                )}
                <div>
                  <p className="text-xs font-semibold text-foreground">{item.name}</p>
                  {item.role && <p className="text-xs text-muted-foreground">{item.role}</p>}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Grid layout
  if (layoutStyle === 'grid') {
    return (
      <div className="space-y-4">
        {block.title && (
          <h3 className="text-xl font-semibold text-foreground">{block.title}</h3>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item, index) => (
            <div key={index} className="bg-card rounded-lg p-4 shadow-sm border border-border">
              <div className="flex items-start gap-3 mb-3">
                {item.avatar && (
                  <img src={item.avatar} alt={item.name} className="w-10 h-10 rounded-full" />
                )}
                <div>
                  <p className="font-semibold text-foreground text-sm">{item.name}</p>
                  {item.role && <p className="text-xs text-muted-foreground">{item.role}</p>}
                </div>
              </div>
              <p className="text-sm text-muted-foreground italic">"{item.content}"</p>
              {item.rating && (
                <div className="flex gap-1 mt-2">
                  {[...Array(item.rating)].map((_, i) => (
                    <Star key={i} className="w-3 h-3 fill-primary text-primary" />
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Large image layout - single large testimonial
  if (layoutStyle === 'large_image') {
    const featured = items[0];
    return (
      <div className="bg-gradient-to-br from-primary/5 to-primary/10 rounded-lg p-8 border border-border">
        {block.title && (
          <h2 className="text-3xl font-bold text-foreground mb-6 text-center">{block.title}</h2>
        )}
        <div className="max-w-3xl mx-auto text-center">
          {featured.avatar && (
            <img src={featured.avatar} alt={featured.name} className="w-20 h-20 rounded-full mx-auto mb-4" />
          )}
          <p className="text-xl text-foreground italic mb-4">"{featured.content}"</p>
          <p className="font-semibold text-foreground">{featured.name}</p>
          {featured.role && <p className="text-muted-foreground">{featured.role}</p>}
          {featured.rating && (
            <div className="flex gap-1 justify-center mt-3">
              {[...Array(featured.rating)].map((_, i) => (
                <Star key={i} className="w-5 h-5 fill-primary text-primary" />
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Default layout - carousel
  return (
    <div className="bg-card rounded-lg p-6 shadow-sm border border-border">
      {block.title && (
        <h3 className="text-xl font-semibold text-foreground mb-6">{block.title}</h3>
      )}
      <Carousel className="w-full">
        <CarouselContent>
          {content.testimonials.map((testimonial, index) => (
            <CarouselItem key={index}>
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-start gap-4 mb-4">
                    <Avatar className="w-12 h-12">
                      <AvatarImage src={testimonial.avatar} alt={testimonial.name} />
                      <AvatarFallback>{testimonial.name[0]}</AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-semibold text-foreground">{testimonial.name}</p>
                      {testimonial.role && (
                        <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                      )}
                      {testimonial.rating && (
                        <div className="flex gap-1 mt-1">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className={`w-4 h-4 ${
                                i < testimonial.rating!
                                  ? 'fill-primary text-primary'
                                  : 'text-muted'
                              }`}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                  <p className="text-muted-foreground italic">"{testimonial.content}"</p>
                </CardContent>
              </Card>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
    </div>
  );
}
