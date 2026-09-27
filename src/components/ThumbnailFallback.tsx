import React from 'react';

interface ThumbnailFallbackProps {
  title: string;
  hideTitle?: boolean;
}

const gradients = [
  'from-orange-500 to-amber-700',
  'from-emerald-500 to-teal-700',
  'from-blue-600 to-indigo-800',
  'from-purple-500 to-fuchsia-700',
  'from-rose-500 to-pink-700',
  'from-cyan-500 to-blue-700',
];

export const ThumbnailFallback: React.FC<ThumbnailFallbackProps> = ({ title, hideTitle = false }) => {
  // Generate a consistent gradient index based on title length or character sum
  const charSum = title.split('').reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const gradientClass = gradients[charSum % gradients.length];

  return (
    <div className={`w-full h-full bg-gradient-to-br ${gradientClass} flex flex-col justify-center items-center relative overflow-hidden ${hideTitle ? '' : 'p-4'}`}>
      {/* Background Pattern Overlay (optional, for texture) */}
      <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white to-transparent mix-blend-overlay"></div>
      
      {/* Dot Pattern (similar to adysheva.com/blog) */}
      <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(rgba(255, 255, 255, 0.4) 1px, transparent 1px)', backgroundSize: '16px 16px' }}></div>
      
      {!hideTitle && (
        <h3 className="text-white text-lg md:text-xl font-bold text-center z-10 leading-tight drop-shadow-md">
          {title}
        </h3>
      )}
    </div>
  );
};
