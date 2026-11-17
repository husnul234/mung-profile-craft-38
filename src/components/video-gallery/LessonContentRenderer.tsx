import React, { useMemo } from 'react';
import { sanitizeHtml } from '@/lib/sanitizeHtml';
import { VideoGallery } from './VideoGallery';
import { VideoGalleryConfig, parseLessonContent } from './types';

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
 * Merender konten artikel materi yang memuat teks HTML kaya sekaligus
 * menyisipkan komponen interaktif Galeri/Carousel Video (Anymotion style) secara mulus.
 */
export const LessonContentRenderer: React.FC<LessonContentRendererProps> = ({
  content,
  className = '',
}) => {
  const segments = useMemo<ContentSegment[]>(() => {
    if (!content) return [];

    // 1. Cek apakah konten menggunakan format terstruktur JSON { html, gallery }
    const { html: parsedHtml, gallery: structuredGallery } = parseLessonContent(content);

    if (structuredGallery && structuredGallery.items && structuredGallery.items.length > 0) {
      // Jika di dalam artikel ada placeholder shortcode [video-gallery], selipkan di posisi tersebut
      const shortcodeRegex = /\[video-gallery\]|&lsqb;video-gallery&rsqb;/i;
      if (parsedHtml && shortcodeRegex.test(parsedHtml)) {
        // Hapus pembungkus paragraph atau spasi jika [video-gallery] berada di satu paragraf tersendiri
        const marker = '___VIDEO_GALLERY_SLOT___';
        const cleanedHtml = parsedHtml
          .replace(
            /<p[^>]*>\s*(?:&nbsp;|\s)*(\[video-gallery\]|&lsqb;video-gallery&rsqb;)(?:&nbsp;|\s)*<\/p>/gi,
            marker
          )
          .replace(/\[video-gallery\]|&lsqb;video-gallery&rsqb;/gi, marker);

        const parts = cleanedHtml.split(marker);
        const result: ContentSegment[] = [];
        parts.forEach((part, pIdx) => {
          if (part && part.trim()) {
            result.push({ type: 'html', html: part });
          }
          if (pIdx < parts.length - 1) {
            result.push({ type: 'gallery', galleryConfig: structuredGallery });
          }
        });
        return result;
      }

      // Default: Tampilkan teks artikel di atas, dan galeri video di bawahnya
      const result: ContentSegment[] = [];
      if (parsedHtml && parsedHtml.trim()) {
        result.push({ type: 'html', html: parsedHtml });
      }
      result.push({ type: 'gallery', galleryConfig: structuredGallery });
      return result;
    }

    // 2. Fallback: Cek apakah ada inline tag <div class="video-gallery-block" data-video-gallery="...">
    if (content.includes('data-video-gallery')) {
      const result: ContentSegment[] = [];
      const galleryBlockRegex = /<div[^>]*class="[^"]*video-gallery-block[^"]*"[^>]*data-video-gallery="([^"]+)"[^>]*>[\s\S]*?<\/div>/gi;

      let lastIndex = 0;
      let match: RegExpExecArray | null;

      while ((match = galleryBlockRegex.exec(content)) !== null) {
        const matchIndex = match.index;
        const matchFullText = match[0];
        const rawGalleryData = match[1];

        if (matchIndex > lastIndex) {
          const textBefore = content.substring(lastIndex, matchIndex);
          if (textBefore.trim()) {
            result.push({ type: 'html', html: textBefore });
          }
        }

        try {
          let decodedJson = rawGalleryData;
          if (rawGalleryData.startsWith('%7B') || rawGalleryData.startsWith('%257B')) {
            decodedJson = decodeURIComponent(rawGalleryData);
          } else {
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
            result.push({ type: 'html', html: matchFullText });
          }
        } catch {
          result.push({ type: 'html', html: matchFullText });
        }

        lastIndex = matchIndex + matchFullText.length;
      }

      if (lastIndex < content.length) {
        const remainingText = content.substring(lastIndex);
        if (remainingText.trim()) {
          result.push({ type: 'html', html: remainingText });
        }
      }

      return result;
    }

    // 3. Konten HTML murni tanpa galeri
    return [{ type: 'html', html: content }];
  }, [content]);

  if (!content) return null;

  return (
    <div className="space-y-6">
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
