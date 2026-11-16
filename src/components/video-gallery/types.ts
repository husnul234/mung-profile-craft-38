export interface VideoGalleryItem {
  id: string;
  title: string;
  subtitle?: string; // e.g. "Claude · Basic & Pro"
  category?: string; // e.g. "Pakai Claude", "Tanpa Claude", "Faceless"
  video_url: string; // YouTube Shorts, YouTube, MP4, TikTok, Google Drive
  thumbnail_url?: string; // Cover poster image (opsional)
  duration?: string; // e.g. "0:45"
}

export interface VideoGalleryConfig {
  title?: string;
  description?: string;
  layout: 'grid' | 'carousel'; // 'grid' (Anymotion style) or 'carousel' (Horizontal swipe)
  aspectRatio: '9:16' | '16:9'; // Default '9:16' (Shorts / Reels)
  items: VideoGalleryItem[];
}

/**
 * Ekstraksi YouTube ID dari berbagai format link (Shorts, Watch, Embed, youtu.be)
 */
export function extractYouTubeId(url: string): string | null {
  if (!url) return null;
  const trimmed = url.trim();

  // youtube.com/shorts/VIDEO_ID
  const shortsMatch = trimmed.match(/youtube\.com\/shorts\/([a-zA-Z0-9_-]+)/i);
  if (shortsMatch && shortsMatch[1]) return shortsMatch[1];

  // youtube.com/watch?v=VIDEO_ID
  const watchMatch = trimmed.match(/[?&]v=([a-zA-Z0-9_-]+)/i);
  if (watchMatch && watchMatch[1]) return watchMatch[1];

  // youtu.be/VIDEO_ID
  const shortUrlMatch = trimmed.match(/youtu\.be\/([a-zA-Z0-9_-]+)/i);
  if (shortUrlMatch && shortUrlMatch[1]) return shortUrlMatch[1];

  // youtube.com/embed/VIDEO_ID
  const embedMatch = trimmed.match(/youtube\.com\/embed\/([a-zA-Z0-9_-]+)/i);
  if (embedMatch && embedMatch[1]) return embedMatch[1];

  return null;
}

/**
 * Dapatkan URL Embed YouTube dengan parameter yang ramah Shorts/Reels
 */
export function getYouTubeEmbedUrl(url: string, autoplay = true): string | null {
  const ytId = extractYouTubeId(url);
  if (!ytId) return null;
  return `https://www.youtube.com/embed/${ytId}?autoplay=${autoplay ? 1 : 0}&rel=0&modestbranding=1&playsinline=1`;
}

/**
 * Otomatis dapatkan poster/thumbnail dari YouTube jika user tidak mengunggah cover manual
 */
export function resolveThumbnail(item: VideoGalleryItem): string {
  if (item.thumbnail_url && item.thumbnail_url.trim()) {
    return item.thumbnail_url.trim();
  }
  const ytId = extractYouTubeId(item.video_url);
  if (ytId) {
    return `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`;
  }
  // Default placeholder gradient
  return '';
}

/**
 * Cek apakah URL video merupakan file MP4 langsung atau video stream
 */
export function isDirectVideoUrl(url: string): boolean {
  if (!url) return false;
  return /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(url.trim());
}

/**
 * Template preset bawaan ala Anymotion Facts untuk memudahkan admin langsung mencoba
 */
export const SAMPLE_ANYMOTION_ITEMS: VideoGalleryItem[] = [
  {
    id: 'sample-1',
    title: 'Map Explainer',
    subtitle: 'Claude · Basic & Pro',
    category: 'Pakai Claude',
    video_url: 'https://www.youtube.com/shorts/dQw4w9WgXcQ',
    thumbnail_url: 'https://images.unsplash.com/photo-1524661135-423995f22d0b?w=600&auto=format&fit=crop&q=80',
  },
  {
    id: 'sample-2',
    title: 'History Documentary',
    subtitle: 'Claude · Basic & Pro',
    category: 'Pakai Claude',
    video_url: 'https://www.youtube.com/shorts/dQw4w9WgXcQ',
    thumbnail_url: 'https://images.unsplash.com/photo-1461360370896-922624d12aa1?w=600&auto=format&fit=crop&q=80',
  },
  {
    id: 'sample-3',
    title: 'Editorial Collage',
    subtitle: 'Tanpa Claude · CapCut AI',
    category: 'Tanpa Claude',
    video_url: 'https://www.youtube.com/shorts/dQw4w9WgXcQ',
    thumbnail_url: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=600&auto=format&fit=crop&q=80',
  },
  {
    id: 'sample-4',
    title: 'Retro Timeline',
    subtitle: 'Claude · Basic & Pro',
    category: 'Pakai Claude',
    video_url: 'https://www.youtube.com/shorts/dQw4w9WgXcQ',
    thumbnail_url: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=600&auto=format&fit=crop&q=80',
  },
  {
    id: 'sample-5',
    title: 'HUD Explainer',
    subtitle: 'Tanpa Claude · Prompt Murni',
    category: 'Tanpa Claude',
    video_url: 'https://www.youtube.com/shorts/dQw4w9WgXcQ',
    thumbnail_url: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=600&auto=format&fit=crop&q=80',
  },
  {
    id: 'sample-6',
    title: 'Clay Table 3D',
    subtitle: 'Claude · Dengan Host',
    category: 'Dengan host',
    video_url: 'https://www.youtube.com/shorts/dQw4w9WgXcQ',
    thumbnail_url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&auto=format&fit=crop&q=80',
  },
];

/**
 * Memisahkan teks HTML artikel materi dan konfigurasi galeri video.
 * Aman untuk backwards-compatibility dengan konten lama.
 */
export function parseLessonContent(raw: string | null | undefined): {
  html: string;
  gallery: VideoGalleryConfig | null;
} {
  if (!raw || typeof raw !== 'string') {
    return { html: '', gallery: null };
  }

  const trimmed = raw.trim();
  if (trimmed.startsWith('{"html":') && trimmed.endsWith('}')) {
    try {
      const parsed = JSON.parse(trimmed);
      if (typeof parsed.html === 'string') {
        return {
          html: parsed.html,
          gallery:
            parsed.gallery && Array.isArray(parsed.gallery.items) && parsed.gallery.items.length > 0
              ? parsed.gallery
              : null,
        };
      }
    } catch {
      // Fallback plain html
    }
  }

  return { html: raw, gallery: null };
}

/**
 * Menyimpan teks HTML artikel dan konfigurasi galeri video ke format string lms_lessons.content.
 */
export function serializeLessonContent(
  html: string,
  gallery: VideoGalleryConfig | null
): string {
  const cleanHtml = html || '';
  if (!gallery || !gallery.items || gallery.items.length === 0) {
    return cleanHtml;
  }

  return JSON.stringify({
    html: cleanHtml,
    gallery,
  });
}
