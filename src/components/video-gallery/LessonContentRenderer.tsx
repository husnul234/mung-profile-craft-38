import React, { useMemo } from 'react';
import { sanitizeHtml } from '@/lib/sanitizeHtml';
import { VideoGallery } from './VideoGallery';
import { VideoGalleryConfig } from './types';

interface LessonContentRendererProps {
  content: string | null | undefined;
  className?: string;
}

interface ContentSegment {
  type: 'html' | 'gallery';
  html?: string;
  galleryConfig?: VideoGalleryConfig;
}

/**
 * LessonContentRenderer
 * Merender konten artikel materi yang bisa memuat teks HTML kaya sekaligus
 * menyisipkan komponen interaktif Galeri/Carousel Video (Anymotion style) secara seamless.
 */
export const LessonContentRenderer: React.FC<LessonContentRendererProps> = ({
  content,
  className = '',
}) => {
  const segments = useMemo<ContentSegment[]>(() => {
    if (!content) return [];

    // Jika tidak ada gallery block, kembalikan segmen HTML biasa
    if (!content.includes('data-video-gallery')) {
      return [{ type: 'html', html: content }];
    }

    const result: ContentSegment[] = [];

    // Regex untuk menemukan blok video-gallery-block dan menangkap attribute data-video-gallery
    const galleryBlockRegex = /<div[^>]*class="[^"]*video-gallery-block[^"]*"[^>]*data-video-gallery="([^"]+)"[^>]*>[\s\S]*?<\/div>/gi;

    let lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = galleryBlockRegex.exec(content)) !== null) {
      const matchIndex = match.index;
      const matchFullText = match[0];
      const rawGalleryData = match[1];

      // Ambil teks HTML sebelum blok galeri
      if (matchIndex > lastIndex) {
        const textBefore = content.substring(lastIndex, matchIndex);
        if (textBefore.trim()) {
          result.push({ type: 'html', html: textBefore });
        }
      }

      // Parse JSON config galeri
      try {
        // Mendukung encoded URI maupun raw escaped JSON
        let decodedJson = rawGalleryData;
        if (rawGalleryData.startsWith('%7B') || rawGalleryData.startsWith('%257B')) {
          decodedJson = decodeURIComponent(rawGalleryData);
        } else {
          // Unescape HTML entities jika tersanitasi (&quot;, &amp;, dll)
          decodedJson = rawGalleryData
            .replace(/&quot;/g, '"')
            .replace(/&amp;/g, '&')
            .replace(/&#39;/g, "'")
            .replace(/&lt;/g, '<')
            .replace(/&gt;/g, '>');
        }

        const config: VideoGalleryConfig = JSON.parse(decodedJson);
        if (config && Array.isArray(config.items) && config.items.length > 0) {
          result.push({ type: 'gallery', galleryConfig: config });
        } else {
          // Fallback jika json kosong
          result.push({ type: 'html', html: matchFullText });
        }
      } catch (err) {
        console.error('Gagal mem-parse data video gallery:', err);
        // Fallback ke html asli jika gagal parse
        result.push({ type: 'html', html: matchFullText });
      }

      lastIndex = matchIndex + matchFullText.length;
    }

    // Ambil sisa teks setelah blok galeri terakhir
    if (lastIndex < content.length) {
      const remainingText = content.substring(lastIndex);
      if (remainingText.trim()) {
        result.push({ type: 'html', html: remainingText });
      }
    }

    return result;
  }, [content]);

  if (!content) return null;

  return (
    <div className="space-y-4">
      {segments.map((segment, idx) => {
        if (segment.type === 'gallery' && segment.galleryConfig) {
          return (
            <VideoGallery
              key={`gallery-${idx}`}
              config={segment.galleryConfig}
            />
          );
        }

        return (
          <div
            key={`html-${idx}`}
            className={className}
            dangerouslySetInnerHTML={{ __html: sanitizeHtml(segment.html) }}
          />
        );
      })}
    </div>
  );
};
