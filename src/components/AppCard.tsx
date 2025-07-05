
import React from 'react';

interface AppCardProps {
  imageUrl: string;
  alt: string;
}

export function AppCard({ imageUrl, alt }: AppCardProps) {
  return (
    <div className="app-card">
      <img
        src={imageUrl}
        alt={alt}
        className="w-full h-auto"
      />
    </div>
  );
}

export default AppCard;
