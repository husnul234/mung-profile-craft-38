import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { VideoGalleryConfig } from './types';
import { VideoGalleryEditorSection } from './VideoGalleryEditorSection';
import { Film } from 'lucide-react';

interface VideoGalleryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  gallery: VideoGalleryConfig | null;
  onChange: (gallery: VideoGalleryConfig | null) => void;
  onInsertShortcode?: () => void;
  isShortcodePresent?: boolean;
}

export const VideoGalleryDialog: React.FC<VideoGalleryDialogProps> = ({
  open,
  onOpenChange,
  gallery,
  onChange,
  onInsertShortcode,
  isShortcodePresent,
}) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[92vh] overflow-y-auto p-4 sm:p-6">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base sm:text-lg">
            <Film className="w-5 h-5 text-pink-500" />
            <span>Kelola Galeri &amp; Carousel Video (Ala Anymotion 9:16)</span>
          </DialogTitle>
          <DialogDescription className="text-xs">
            Atur cuplikan video pendek (YouTube Shorts, Reels, MP4), filter tab kategori, poster cover, serta mode tata letak Grid atau Carousel swipeable.
          </DialogDescription>
        </DialogHeader>

        <VideoGalleryEditorSection
          gallery={gallery}
          onChange={onChange}
          onInsertShortcode={onInsertShortcode}
          isShortcodePresent={isShortcodePresent}
          isInsideModal={true}
          onCloseModal={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
};
