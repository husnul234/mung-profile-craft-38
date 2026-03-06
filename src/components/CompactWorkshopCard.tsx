import React, { useState, useEffect } from 'react';
import { FileText, ExternalLink, BookOpen } from 'lucide-react';
import { BentoCard } from './ui/BentoCard';
import { useWorkshopItems } from '@/hooks/useWorkshopItems';
import { Skeleton } from './ui/skeleton';
import { TrainingItem } from './TrainingItem';
import { WorkshopGalleryCarousel } from './WorkshopGalleryCarousel';
import { supabase } from '@/integrations/supabase/client';

const DEFAULT_TITLE = 'Workshop Offline Optimalisasi AI untuk Pembelajaran';
const DEFAULT_DESC = 'Pelatihan hands-on bagi guru untuk mengintegrasikan AI ke dalam aktivitas belajar-mengajar sehari-hari.';

export const CompactWorkshopCard = React.memo(() => {
  const { trainingItems, galleryItems, isLoading } = useWorkshopItems();
  const featuredImage = galleryItems?.[0]?.image_url || trainingItems?.[0]?.image_url || '/workshop-images/slide-1.jpeg';
  const itemCount = trainingItems?.length || 0;
  const [workshopHeader, setWorkshopHeader] = useState({ title: DEFAULT_TITLE, description: DEFAULT_DESC, link: '', buttonText: '' });

  useEffect(() => {
    supabase
      .from('layout_preferences')
      .select('preference_value')
      .eq('preference_key', 'workshop_header')
      .single()
      .then(({ data }) => {
        if (data?.preference_value && typeof data.preference_value === 'object') {
          const val = data.preference_value as Record<string, string>;
          setWorkshopHeader({
            title: val.title || DEFAULT_TITLE,
            description: val.description || DEFAULT_DESC,
            link: val.link || '',
            buttonText: val.buttonText || '',
          });
        }
      });
  }, []);

  if (isLoading) {
    return (
      <BentoCard size="full" variant="default">
        <Skeleton className="w-full h-48" />
      </BentoCard>
    );
  }

  return (
    <div className="space-y-3">
      {/* Workshop Header Card */}
      <BentoCard size="full" variant="default" className="overflow-hidden group p-0">
        <div className="relative w-full aspect-video overflow-hidden rounded-t-2xl">
          <img
            src={featuredImage}
            alt="Workshop AI"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
          {itemCount > 0 && (
            <div className="absolute top-3 right-3 px-2 py-1 bg-primary/90 rounded-lg text-[10px] font-bold text-primary-foreground">
              {itemCount} Materi
            </div>
          )}
        </div>

        <div className="p-4">
          <div className="flex items-center gap-1.5 mb-1.5">
            <FileText className="w-3.5 h-3.5 text-primary" />
            <span className="text-[10px] text-primary/80 font-semibold uppercase tracking-wider">Workshop</span>
          </div>
          <h3 className="text-base font-bold text-foreground mb-1">
            {workshopHeader.title}
          </h3>
          <p className="text-sm text-muted-foreground mb-3 leading-relaxed">
            {workshopHeader.description}
          </p>
          {workshopHeader.link && (
            <a
              href={workshopHeader.link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-primary text-primary-foreground text-sm font-semibold rounded-lg hover:bg-primary/90 transition-colors"
            >
              {workshopHeader.buttonText || 'Selengkapnya'}
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      </BentoCard>

      {/* Training Items List */}
      {trainingItems.length > 0 && (
        <BentoCard size="full" variant="default" className="p-3">
          <div className="flex items-center gap-1.5 mb-2.5">
            <BookOpen className="w-3.5 h-3.5 text-muted-foreground" />
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Materi Pelatihan
            </span>
          </div>
          <div className="space-y-1.5">
            {trainingItems.map((item) => (
              <TrainingItem
                key={item.id}
                title={item.title}
                icon={<FileText className="w-3.5 h-3.5 text-muted-foreground" />}
                isLocked={item.is_locked}
                url={item.url || '#'}
                password={item.password || ''}
              />
            ))}
          </div>
        </BentoCard>
      )}

      {/* Gallery Carousel */}
      {galleryItems.length > 0 && (
        <BentoCard size="full" variant="default" className="p-3">
          <WorkshopGalleryCarousel />
        </BentoCard>
      )}
    </div>
  );
});

CompactWorkshopCard.displayName = 'CompactWorkshopCard';
export default CompactWorkshopCard;
