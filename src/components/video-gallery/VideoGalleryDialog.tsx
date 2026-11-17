import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { VideoGalleryConfig } from './types';
import { VideoGalleryEditorSection } from './VideoGalleryEditorSection';
import { VideoGallery } from './VideoGallery';
import { Film, Eye, Edit3, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';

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
  const [activeTab, setActiveTab] = useState<'edit' | 'preview'>('edit');
  const hasItems = !!gallery && Array.isArray(gallery.items) && gallery.items.length > 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[92vh] overflow-y-auto p-4 sm:p-6">
        <DialogHeader>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pr-6">
            <div>
              <DialogTitle className="flex items-center gap-2 text-base sm:text-lg">
                <Film className="w-5 h-5 text-pink-500" />
                <span>Kelola Galeri &amp; Carousel Video (Ala Anymotion 9:16)</span>
              </DialogTitle>
              <DialogDescription className="text-xs mt-1">
                Atur cuplikan video pendek (YouTube Shorts, Reels, MP4), filter tab kategori, poster cover, serta lihat preview hasilnya.
              </DialogDescription>
            </div>

            {hasItems && (
              <div className="flex items-center gap-1 p-1 bg-muted rounded-xl shrink-0 self-start sm:self-center">
                <button
                  type="button"
                  onClick={() => setActiveTab('edit')}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                    activeTab === 'edit'
                      ? 'bg-background text-foreground shadow-xs'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit Data</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('preview')}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                    activeTab === 'preview'
                      ? 'bg-primary text-primary-foreground shadow-xs'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Live Preview ({gallery.items.length})</span>
                </button>
              </div>
            )}
          </div>
        </DialogHeader>

        {activeTab === 'edit' || !hasItems ? (
          <VideoGalleryEditorSection
            gallery={gallery}
            onChange={onChange}
            onInsertShortcode={onInsertShortcode}
            isShortcodePresent={isShortcodePresent}
            isInsideModal={true}
            onCloseModal={() => onOpenChange(false)}
          />
        ) : (
          <div className="space-y-4 pt-2 animate-in fade-in duration-200">
            <div className="flex items-center justify-between p-3 rounded-xl bg-primary/10 border border-primary/20 text-xs">
              <span className="font-semibold text-primary">
                Preview Langsung: Seperti inilah tampilan galeri yang akan dilihat siswa di halaman materi.
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-7 text-xs"
                onClick={() => setActiveTab('edit')}
              >
                <Edit3 className="w-3 h-3 mr-1" />
                Kembali ke Edit
              </Button>
            </div>

            <VideoGallery config={gallery} />

            <div className="pt-3 border-t flex items-center justify-between gap-3">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setActiveTab('edit')}
                className="h-8 text-xs"
              >
                &larr; Ubah Video / Kategori
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={() => onOpenChange(false)}
                className="h-8 text-xs font-bold gap-1.5"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Selesai &amp; Tutup</span>
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
