
import React from 'react';

import { ThumbnailFallback } from './ThumbnailFallback';

interface AppCardProps {
  imageUrl: string;
  alt: string;
}

export const AppCard = React.memo(({ imageUrl, alt }: AppCardProps) => {
  return (
    <div className="rounded-xl overflow-hidden transition-all duration-200 border border-border bg-card hover:shadow-sm aspect-[4/3]">
      {imageUrl ? (
        <img
          src={imageUrl}
          alt={alt}
          className="w-full h-full object-cover"
          loading="lazy"
          decoding="async"
        />
      ) : (
        <ThumbnailFallback title={alt} />
      )}
    </div>
  );
});

export default AppCard;
