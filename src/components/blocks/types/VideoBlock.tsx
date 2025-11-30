import { Tables } from '@/integrations/supabase/types';

type ContentBlock = Tables<'content_blocks'>;

interface VideoBlockProps {
  block: ContentBlock;
}

export function VideoBlock({ block }: VideoBlockProps) {
  const content = block.content as {
    video_url?: string;
    aspect_ratio?: string;
    autoplay?: boolean;
    show_controls?: boolean;
  };

  if (!content.video_url) {
    return null;
  }

  // Extract video ID and platform
  const getVideoEmbed = (url: string) => {
    // YouTube
    if (url.includes('youtube.com') || url.includes('youtu.be')) {
      const videoId = url.includes('youtu.be') 
        ? url.split('youtu.be/')[1]?.split('?')[0]
        : url.split('v=')[1]?.split('&')[0];
      return `https://www.youtube.com/embed/${videoId}?autoplay=${content.autoplay ? 1 : 0}&controls=${content.show_controls ? 1 : 0}`;
    }
    // Vimeo
    if (url.includes('vimeo.com')) {
      const videoId = url.split('vimeo.com/')[1]?.split('?')[0];
      return `https://player.vimeo.com/video/${videoId}?autoplay=${content.autoplay ? 1 : 0}&controls=${content.show_controls ? 1 : 0}`;
    }
    return url;
  };

  const aspectRatio = content.aspect_ratio || '16:9';
  const [width, height] = aspectRatio.split(':').map(Number);
  const paddingBottom = `${(height / width) * 100}%`;

  return (
    <div className="bg-card rounded-lg p-6 shadow-sm border border-border">
      {block.title && (
        <h3 className="text-xl font-semibold text-foreground mb-4">{block.title}</h3>
      )}
      <div className="relative w-full" style={{ paddingBottom }}>
        <iframe
          src={getVideoEmbed(content.video_url)}
          className="absolute top-0 left-0 w-full h-full rounded-lg"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    </div>
  );
}
