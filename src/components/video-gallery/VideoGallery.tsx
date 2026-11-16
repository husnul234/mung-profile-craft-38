import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  VideoGalleryConfig,
  VideoGalleryItem,
  resolveThumbnail,
  extractYouTubeId,
  isDirectVideoUrl,
} from './types';
import {
  Play,
  X,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Film,
  Sparkles,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

interface VideoGalleryProps {
  config: VideoGalleryConfig;
  className?: string;
}

export const VideoGallery: React.FC<VideoGalleryProps> = ({ config, className = '' }) => {
  const {
    title,
    description,
    layout = 'grid',
    aspectRatio = '9:16',
    items = [],
  } = config;

  // Active Category Filter
  const [selectedCategory, setSelectedCategory] = useState<string>('Semua');

  // Lightbox Modal State
  const [activeVideoIndex, setActiveVideoIndex] = useState<number | null>(null);

  // Carousel ref
  const carouselRef = useRef<HTMLDivElement>(null);

  // Calculate Categories & Counts
  const categoriesWithCounts = useMemo(() => {
    const counts: Record<string, number> = { Semua: items.length };
    items.forEach((item) => {
      const cat = item.category?.trim() || 'Lainnya';
      counts[cat] = (counts[cat] || 0) + 1;
    });

    const list = Object.keys(counts).map((cat) => ({
      name: cat,
      count: counts[cat],
    }));

    // 'Semua' always first
    return list.sort((a, b) => {
      if (a.name === 'Semua') return -1;
      if (b.name === 'Semua') return 1;
      return b.count - a.count;
    });
  }, [items]);

  // Filtered Items
  const filteredItems = useMemo(() => {
    if (selectedCategory === 'Semua') return items;
    return items.filter((item) => {
      const cat = item.category?.trim() || 'Lainnya';
      return cat.toLowerCase() === selectedCategory.toLowerCase();
    });
  }, [items, selectedCategory]);

  // Lightbox Navigation
  const activeVideo = activeVideoIndex !== null ? filteredItems[activeVideoIndex] : null;

  const handleNextVideo = () => {
    if (activeVideoIndex === null) return;
    setActiveVideoIndex((prev) => ((prev! + 1) % filteredItems.length));
  };

  const handlePrevVideo = () => {
    if (activeVideoIndex === null) return;
    setActiveVideoIndex((prev) => ((prev! - 1 + filteredItems.length) % filteredItems.length));
  };

  // Keyboard shortcut listener for Lightbox
  useEffect(() => {
    if (activeVideoIndex === null) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveVideoIndex(null);
      if (e.key === 'ArrowRight') handleNextVideo();
      if (e.key === 'ArrowLeft') handlePrevVideo();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeVideoIndex, filteredItems.length]);

  // Carousel scroll helpers
  const scrollCarousel = (direction: 'left' | 'right') => {
    if (!carouselRef.current) return;
    const scrollAmount = direction === 'left' ? -320 : 320;
    carouselRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
  };

  if (!items || items.length === 0) {
    return null;
  }

  const isVertical = aspectRatio === '9:16';

  return (
    <div className={`not-prose my-8 space-y-5 rounded-3xl border border-border/70 bg-card/60 p-4 sm:p-6 shadow-sm backdrop-blur-xs ${className}`}>
      {/* Header Info (Jika ada title/deskripsi) */}
      {(title || description) && (
        <div className="space-y-1 text-center sm:text-left">
          {title && (
            <div className="flex items-center justify-center sm:justify-start gap-2">
              <Film className="w-5 h-5 text-primary" />
              <h3 className="text-lg sm:text-xl font-bold tracking-tight text-foreground">{title}</h3>
            </div>
          )}
          {description && (
            <p className="text-xs sm:text-sm text-muted-foreground">{description}</p>
          )}
        </div>
      )}

      {/* Category Pills (Hanya tampil jika ada lebih dari 1 kategori selain 'Semua') */}
      {categoriesWithCounts.length > 2 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {categoriesWithCounts.map((cat) => {
            const isActive = selectedCategory.toLowerCase() === cat.name.toLowerCase();
            return (
              <button
                key={cat.name}
                type="button"
                onClick={() => setSelectedCategory(cat.name)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all duration-200 cursor-pointer ${
                  isActive
                    ? 'bg-foreground text-background shadow-md scale-102 ring-2 ring-primary/40'
                    : 'bg-muted/70 hover:bg-muted text-muted-foreground hover:text-foreground border border-border/50'
                }`}
              >
                <span>{cat.name}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                    isActive ? 'bg-background/20 text-background' : 'bg-background/80 text-foreground'
                  }`}
                >
                  {cat.count}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* LAYOUT 1: GRID MODE (Anymotion Style) */}
      {layout === 'grid' && (
        <div
          className={`grid gap-4 sm:gap-5 ${
            isVertical
              ? 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-5'
              : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
          }`}
        >
          {filteredItems.map((item, index) => {
            const thumb = resolveThumbnail(item);
            return (
              <div
                key={item.id || index}
                onClick={() => setActiveVideoIndex(index)}
                className="group cursor-pointer flex flex-col space-y-2"
              >
                {/* Video Card */}
                <div
                  className={`relative w-full rounded-2xl overflow-hidden bg-slate-900 border border-border/70 group-hover:border-primary/80 group-hover:shadow-xl transition-all duration-300 group-hover:-translate-y-1 ${
                    isVertical ? 'aspect-[9/16]' : 'aspect-video'
                  }`}
                >
                  {/* Thumbnail / Poster Image */}
                  {thumb ? (
                    <img
                      src={thumb}
                      alt={item.title}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-muted-foreground p-3 text-center">
                      <Film className="w-8 h-8 opacity-40 mb-1" />
                      <span className="text-[10px] font-medium opacity-60">Pratinjau Video</span>
                    </div>
                  )}

                  {/* Gradient Vignette Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/30 pointer-events-none transition-opacity duration-300 group-hover:opacity-90" />

                  {/* Category Pill Tag (Top Left) */}
                  {item.category && (
                    <div className="absolute top-2.5 left-2.5 z-10">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-semibold bg-black/60 text-white/95 backdrop-blur-md border border-white/15 shadow-xs">
                        <Sparkles className="w-2.5 h-2.5 text-amber-400" />
                        {item.category}
                      </span>
                    </div>
                  )}

                  {/* Center Play Button (Anymotion style) */}
                  <div className="absolute inset-0 flex items-center justify-center z-10">
                    <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-black/60 backdrop-blur-md border border-white/30 text-white flex items-center justify-center transition-all duration-300 group-hover:scale-115 group-hover:bg-primary group-hover:text-primary-foreground group-hover:border-primary shadow-lg">
                      <Play className="w-5 h-5 ml-0.5 fill-current" />
                    </div>
                  </div>

                  {/* Duration badge if exists */}
                  {item.duration && (
                    <div className="absolute bottom-2.5 right-2.5 z-10">
                      <span className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-black/70 text-white/90">
                        {item.duration}
                      </span>
                    </div>
                  )}
                </div>

                {/* Card Bottom Meta (Title & Subtitle below card - Anymotion style) */}
                <div className="px-0.5 space-y-0.5">
                  <h4 className="font-semibold text-xs sm:text-sm text-foreground leading-tight line-clamp-1 group-hover:text-primary transition-colors">
                    {item.title}
                  </h4>
                  {item.subtitle && (
                    <p className="text-[11px] text-muted-foreground line-clamp-1 leading-normal">
                      {item.subtitle}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* LAYOUT 2: CAROUSEL SLIDER (Horizontal Swipe) */}
      {layout === 'carousel' && (
        <div className="relative group/carousel">
          {/* Scroll Navigation Buttons */}
          <button
            type="button"
            onClick={() => scrollCarousel('left')}
            className="absolute -left-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-background/90 border border-border shadow-md flex items-center justify-center text-foreground hover:bg-muted transition-all opacity-0 group-hover/carousel:opacity-100 disabled:opacity-0"
            title="Geser Kiri"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => scrollCarousel('right')}
            className="absolute -right-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-background/90 border border-border shadow-md flex items-center justify-center text-foreground hover:bg-muted transition-all opacity-0 group-hover/carousel:opacity-100 disabled:opacity-0"
            title="Geser Kanan"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          {/* Carousel Scroll Container */}
          <div
            ref={carouselRef}
            className="flex gap-4 overflow-x-auto pb-3 pt-1 scroll-smooth snap-x snap-mandatory scrollbar-none"
          >
            {filteredItems.map((item, index) => {
              const thumb = resolveThumbnail(item);
              return (
                <div
                  key={item.id || index}
                  onClick={() => setActiveVideoIndex(index)}
                  className={`snap-start shrink-0 group cursor-pointer flex flex-col space-y-2 ${
                    isVertical ? 'w-[160px] sm:w-[190px]' : 'w-[260px] sm:w-[320px]'
                  }`}
                >
                  {/* Video Card */}
                  <div
                    className={`relative w-full rounded-2xl overflow-hidden bg-slate-900 border border-border/70 group-hover:border-primary/80 group-hover:shadow-xl transition-all duration-300 group-hover:-translate-y-1 ${
                      isVertical ? 'aspect-[9/16]' : 'aspect-video'
                    }`}
                  >
                    {thumb ? (
                      <img
                        src={thumb}
                        alt={item.title}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-muted-foreground p-3 text-center">
                        <Film className="w-8 h-8 opacity-40 mb-1" />
                        <span className="text-[10px] font-medium opacity-60">Pratinjau Video</span>
                      </div>
                    )}

                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/30 pointer-events-none transition-opacity duration-300 group-hover:opacity-90" />

                    {item.category && (
                      <div className="absolute top-2.5 left-2.5 z-10">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-semibold bg-black/60 text-white/95 backdrop-blur-md border border-white/15">
                          <Sparkles className="w-2.5 h-2.5 text-amber-400" />
                          {item.category}
                        </span>
                      </div>
                    )}

                    <div className="absolute inset-0 flex items-center justify-center z-10">
                      <div className="w-11 h-11 rounded-full bg-black/60 backdrop-blur-md border border-white/30 text-white flex items-center justify-center transition-all duration-300 group-hover:scale-115 group-hover:bg-primary group-hover:text-primary-foreground group-hover:border-primary shadow-lg">
                        <Play className="w-5 h-5 ml-0.5 fill-current" />
                      </div>
                    </div>
                  </div>

                  <div className="px-0.5 space-y-0.5">
                    <h4 className="font-semibold text-xs sm:text-sm text-foreground leading-tight line-clamp-1 group-hover:text-primary transition-colors">
                      {item.title}
                    </h4>
                    {item.subtitle && (
                      <p className="text-[11px] text-muted-foreground line-clamp-1 leading-normal">
                        {item.subtitle}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* LIGHTBOX MODAL VIDEO PLAYER (Anymotion TikTok/Reels Player) */}
      {activeVideo && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/90 backdrop-blur-md animate-in fade-in duration-200"
          onClick={() => setActiveVideoIndex(null)}
        >
          {/* Lightbox Dialog Container */}
          <div
            className={`relative flex flex-col items-center justify-center w-full max-h-[92vh] ${
              isVertical ? 'max-w-md' : 'max-w-4xl'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Bar with Title, Subtitle, & Close Button */}
            <div className="w-full flex items-center justify-between gap-3 mb-2 px-1 text-white">
              <div className="space-y-0.5 min-w-0">
                <div className="flex items-center gap-2">
                  <h4 className="font-bold text-sm sm:text-base truncate text-white">{activeVideo.title}</h4>
                  {activeVideo.category && (
                    <Badge variant="outline" className="border-white/30 text-white/90 text-[10px] shrink-0">
                      {activeVideo.category}
                    </Badge>
                  )}
                </div>
                {activeVideo.subtitle && (
                  <p className="text-xs text-white/70 truncate">{activeVideo.subtitle}</p>
                )}
              </div>

              <button
                type="button"
                onClick={() => setActiveVideoIndex(null)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors shrink-0"
                title="Tutup (Esc)"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Video Player Frame */}
            <div
              className={`relative w-full rounded-2xl overflow-hidden bg-black shadow-2xl border border-white/15 flex items-center justify-center ${
                isVertical ? 'aspect-[9/16] max-h-[78vh]' : 'aspect-video'
              }`}
            >
              {isDirectVideoUrl(activeVideo.video_url) ? (
                <video
                  src={activeVideo.video_url}
                  controls
                  autoPlay
                  playsInline
                  className="w-full h-full object-contain"
                />
              ) : extractYouTubeId(activeVideo.video_url) ? (
                <iframe
                  src={`https://www.youtube.com/embed/${extractYouTubeId(activeVideo.video_url)}?autoplay=1&rel=0&modestbranding=1&playsinline=1`}
                  title={activeVideo.title}
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <iframe
                  src={activeVideo.video_url}
                  title={activeVideo.title}
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              )}
            </div>

            {/* Previous & Next Navigation Controls below or floating */}
            {filteredItems.length > 1 && (
              <div className="flex items-center justify-between w-full mt-3 px-2 text-white">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handlePrevVideo}
                  className="text-white hover:bg-white/20 gap-1 text-xs"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Sebelumnya</span>
                </Button>

                <span className="text-xs text-white/60 font-mono">
                  {activeVideoIndex! + 1} / {filteredItems.length}
                </span>

                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleNextVideo}
                  className="text-white hover:bg-white/20 gap-1 text-xs"
                >
                  <span>Berikutnya</span>
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
