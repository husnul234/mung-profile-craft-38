import React from 'react';
import { Tables } from '@/integrations/supabase/types';
import { AspectRatio } from '@/components/ui/aspect-ratio';
import { Image as ImageIcon } from 'lucide-react';

type ContentBlock = Tables<'content_blocks'>;

interface ImageGalleryBlockProps {
  block: ContentBlock;
  layoutStyle?: string;
}

export const ImageGalleryBlock = React.memo(({ block, layoutStyle = 'default' }: ImageGalleryBlockProps) => {
  const content = block.content as { images?: Array<{ url: string; caption?: string; link?: string }> };

  if (!content.images || content.images.length === 0) {
    return (
      <div className="bg-muted/50 rounded-lg p-6 border border-border">
        <div className="flex items-center gap-2 text-muted-foreground">
          <ImageIcon className="w-5 h-5" />
          <p>No images in gallery</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
        <ImageIcon className="w-6 h-6" />
        {block.title}
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {content.images.map((img, index) => (
          <div key={index} className="group">
            {img.link ? (
              <a href={img.link} target="_blank" rel="noopener noreferrer">
                <AspectRatio ratio={16 / 9} className="overflow-hidden rounded-lg">
                  <img
                    src={img.url}
                    alt={img.caption || `Image ${index + 1}`}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    loading="lazy"
                    decoding="async"
                    width="640"
                    height="360"
                  />
                </AspectRatio>
                {img.caption && (
                  <p className="mt-2 text-sm text-muted-foreground text-center">{img.caption}</p>
                )}
              </a>
            ) : (
              <>
                <AspectRatio ratio={16 / 9} className="overflow-hidden rounded-lg">
                  <img
                    src={img.url}
                    alt={img.caption || `Image ${index + 1}`}
                    className="w-full h-full object-cover"
                    loading="lazy"
                    decoding="async"
                    width="640"
                    height="360"
                  />
                </AspectRatio>
                {img.caption && (
                  <p className="mt-2 text-sm text-muted-foreground text-center">{img.caption}</p>
                )}
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
});
