
import React from 'react';

interface AppCardProps {
  imageUrl: string;
  alt: string;
}

export const AppCard = React.memo(({ imageUrl, alt }: AppCardProps) => {
  return (
    <div className="app-card">
      <img
        src={imageUrl}
        alt={alt}
        className="w-full h-auto"
        loading="lazy"
        decoding="async"
      />
    </div>
  );
});

export default AppCard;
