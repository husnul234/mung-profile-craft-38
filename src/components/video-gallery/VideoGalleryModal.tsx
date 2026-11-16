import React, { useState, useEffect } from 'react';
import {
  VideoGalleryConfig,
  VideoGalleryItem,
  SAMPLE_ANYMOTION_ITEMS,
  resolveThumbnail,
  extractYouTubeId,
} from './types';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import {
  Plus,
  Trash2,
  MoveUp,
  MoveDown,
  Film,
  Sparkles,
  LayoutGrid,
  SlidersHorizontal,
  Check,
  Eye,
  Settings2,
} from 'lucide-react';
import { VideoGallery } from './VideoGallery';
import { toast } from 'sonner';

interface VideoGalleryModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (htmlBlock: string, config: VideoGalleryConfig) => void;
  initialConfig?: VideoGalleryConfig | null;
}

export const VideoGalleryModal: React.FC<VideoGalleryModalProps> = ({
  open,
  onOpenChange,
  onSave,
  initialConfig,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [layout, setLayout] = useState<'grid' | 'carousel'>('grid');
  const [aspectRatio, setAspectRatio] = useState<'9:16' | '16:9'>('9:16');
  const [items, setItems] = useState<VideoGalleryItem[]>([]);
  const [activeTab, setActiveTab] = useState<'editor' | 'preview'>('editor');

  // Inisialisasi data ketika dialog dibuka
  useEffect(() => {
    if (open) {
      if (initialConfig && initialConfig.items && initialConfig.items.length > 0) {
        setTitle(initialConfig.title || '');
        setDescription(initialConfig.description || '');
        setLayout(initialConfig.layout || 'grid');
        setAspectRatio(initialConfig.aspectRatio || '9:16');
        setItems([...initialConfig.items]);
      } else {
        // Default baru
        setTitle('Contoh Video Hasil AI');
        setDescription('Daftar format video pendek yang dapat dibuat dengan alur AI di modul ini');
        setLayout('grid');
        setAspectRatio('9:16');
        setItems([
          {
            id: crypto.randomUUID(),
            title: 'Map Explainer',
            subtitle: 'Claude · Basic & Pro',
            category: 'Pakai Claude',
            video_url: 'https://www.youtube.com/shorts/dQw4w9WgXcQ',
            thumbnail_url: 'https://images.unsplash.com/photo-1524661135-423995f22d0b?w=600&auto=format&fit=crop&q=80',
          },
          {
            id: crypto.randomUUID(),
            title: 'Editorial Collage',
            subtitle: 'Tanpa Claude · CapCut AI',
            category: 'Tanpa Claude',
            video_url: 'https://www.youtube.com/shorts/dQw4w9WgXcQ',
            thumbnail_url: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=600&auto=format&fit=crop&q=80',
          },
        ]);
      }
      setActiveTab('editor');
    }
  }, [open, initialConfig]);

  // Tambah item baru
  const handleAddItem = () => {
    const newItem: VideoGalleryItem = {
      id: crypto.randomUUID(),
      title: `Video Baru ${items.length + 1}`,
      subtitle: 'AI Short Video',
      category: 'Semua',
      video_url: '',
      thumbnail_url: '',
    };
    setItems([...items, newItem]);
  };

  // Muat Template Preset Anymotion
  const handleLoadSample = () => {
    setItems(
      SAMPLE_ANYMOTION_ITEMS.map((item) => ({
        ...item,
        id: crypto.randomUUID(),
      }))
    );
    toast.success('Template contoh galeri Anymotion berhasil dimuat!');
  };

  // Hapus item
  const handleRemoveItem = (id: string) => {
    setItems(items.filter((item) => item.id !== id));
  };

  // Geser posisi item
  const handleMoveItem = (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= items.length) return;
    const newItems = [...items];
    const temp = newItems[index];
    newItems[index] = newItems[targetIndex];
    newItems[targetIndex] = temp;
    setItems(newItems);
  };

  // Update item field
  const handleUpdateItem = (id: string, field: keyof VideoGalleryItem, value: string) => {
    setItems(
      items.map((item) => {
        if (item.id === id) {
          return { ...item, [field]: value };
        }
        return item;
      })
    );
  };

  // Simpan dan buat blok HTML
  const handleSave = () => {
    if (items.length === 0) {
      toast.error('Tambahkan minimal 1 video ke dalam galeri');
      return;
    }

    const currentConfig: VideoGalleryConfig = {
      title: title.trim() || undefined,
      description: description.trim() || undefined,
      layout,
      aspectRatio,
      items: items.map((it) => ({
        ...it,
        title: it.title.trim() || 'Video Tanpa Judul',
        video_url: it.video_url.trim(),
        category: it.category?.trim() || undefined,
        subtitle: it.subtitle?.trim() || undefined,
        thumbnail_url: it.thumbnail_url?.trim() || undefined,
      })),
    };

    // JSON encoded ke atribut data-video-gallery
    const jsonString = JSON.stringify(currentConfig);
    const escapedJson = encodeURIComponent(jsonString);

    // Placeholder preview visual di dalam editor Tiptap
    const placeholderThumbnails = currentConfig.items
      .slice(0, 4)
      .map((it) => {
        const thumb = resolveThumbnail(it);
        return `<div style="flex: 1; min-width: 80px; max-width: 140px; aspect-ratio: ${aspectRatio === '9:16' ? '9/16' : '16/9'}; background-color: #0f172a; border-radius: 12px; overflow: hidden; position: relative; border: 1px solid rgba(255,255,255,0.15);">
          ${thumb ? `<img src="${thumb}" style="width: 100%; height: 100%; object-fit: cover;" />` : ''}
          <div style="position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; background: rgba(0,0,0,0.4);">
            <div style="width: 28px; height: 28px; border-radius: 50%; background: rgba(255,255,255,0.85); display: flex; align-items: center; justify-content: center; color: #000; font-size: 10px;">▶</div>
          </div>
          <div style="position: absolute; bottom: 0; left: 0; right: 0; padding: 4px; background: linear-gradient(to top, rgba(0,0,0,0.8), transparent); color: #fff; font-size: 10px; font-weight: bold; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${it.title}</div>
        </div>`;
      })
      .join('');

    const htmlBlock = `
<div class="video-gallery-block not-prose my-6 p-4 rounded-2xl border border-primary/40 bg-card/60 shadow-sm" data-video-gallery="${escapedJson}" contenteditable="false">
  <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; border-bottom: 1px dashed rgba(255,255,255,0.15); padding-bottom: 8px;">
    <div style="display: flex; align-items: center; gap: 8px;">
      <span style="display: inline-block; padding: 2px 8px; border-radius: 9999px; background: rgba(59,130,246,0.2); color: #60a5fa; font-size: 11px; font-weight: bold;">🎬 Galeri Video Interaktif (${currentConfig.items.length} Video)</span>
      <span style="font-size: 12px; font-weight: bold; color: inherit;">${currentConfig.title || 'Galeri Video'}</span>
    </div>
    <span style="font-size: 11px; color: #94a3b8;">${layout === 'grid' ? 'Grid Mode' : 'Carousel Mode'} · ${aspectRatio}</span>
  </div>
  <div style="display: flex; gap: 10px; overflow-x: auto; padding: 4px 0;">
    ${placeholderThumbnails}
    ${currentConfig.items.length > 4 ? `<div style="display: flex; align-items: center; justify-content: center; padding: 0 12px; font-size: 11px; color: #94a3b8; font-weight: bold;">+${currentConfig.items.length - 4} lainnya</div>` : ''}
  </div>
</div><p></p>
    `.trim();

    onSave(htmlBlock, currentConfig);
    onOpenChange(false);
    toast.success('Galeri video berhasil disisipkan ke artikel!');
  };

  const previewConfig: VideoGalleryConfig = {
    title: title.trim() || undefined,
    description: description.trim() || undefined,
    layout,
    aspectRatio,
    items,
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] flex flex-col p-0 overflow-hidden rounded-2xl">
        {/* Modal Header */}
        <DialogHeader className="p-5 border-b shrink-0 bg-muted/20">
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-1">
              <DialogTitle className="text-lg font-bold flex items-center gap-2">
                <Film className="w-5 h-5 text-primary" />
                <span>Kelola Galeri &amp; Carousel Video</span>
              </DialogTitle>
              <DialogDescription className="text-xs">
                Buat galeri video vertikal 9:16 (Shorts/Reels) interaktif dengan filter tab seperti di Anymotion.
              </DialogDescription>
            </div>

            {/* Toggle Editor vs Live Preview */}
            <div className="flex items-center gap-1 p-1 bg-muted rounded-xl border border-border shrink-0">
              <Button
                type="button"
                variant={activeTab === 'editor' ? 'default' : 'ghost'}
                size="sm"
                className="h-7 text-xs gap-1 font-medium rounded-lg"
                onClick={() => setActiveTab('editor')}
              >
                <Settings2 className="w-3.5 h-3.5" />
                <span>Pengaturan</span>
              </Button>
              <Button
                type="button"
                variant={activeTab === 'preview' ? 'default' : 'ghost'}
                size="sm"
                className="h-7 text-xs gap-1 font-medium rounded-lg"
                onClick={() => setActiveTab('preview')}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Pratinjau ({items.length})</span>
              </Button>
            </div>
          </div>
        </DialogHeader>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {activeTab === 'preview' ? (
            <div className="space-y-4">
              <div className="p-3 bg-muted/40 rounded-xl border text-xs text-muted-foreground flex items-center gap-2">
                <Eye className="w-4 h-4 text-primary shrink-0" />
                <span>Ini adalah tampilan nyata interaktif yang akan dilihat oleh siswa di dalam materi kursus. Anda dapat mencoba klik kartu untuk menguji pemutar video.</span>
              </div>
              <VideoGallery config={previewConfig} />
            </div>
          ) : (
            <>
              {/* Bagian 1: Pengaturan Tampilan & Layout */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl border bg-muted/10">
                <div className="space-y-2">
                  <Label className="text-xs font-semibold">Judul Galeri (Opsional)</Label>
                  <Input
                    placeholder="Contoh: Contoh Video Hasil AI"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="h-8 text-xs"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-xs font-semibold">Deskripsi Singkat (Opsional)</Label>
                  <Input
                    placeholder="Contoh: Dibuat menggunakan Claude & CapCut AI"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="h-8 text-xs"
                  />
                </div>

                {/* Pilihan Layout: Grid vs Carousel */}
                <div className="space-y-2">
                  <Label className="text-xs font-semibold">Mode Tampilan</Label>
                  <RadioGroup
                    value={layout}
                    onValueChange={(v) => setLayout(v as 'grid' | 'carousel')}
                    className="grid grid-cols-2 gap-2"
                  >
                    <label
                      htmlFor="layout-grid"
                      className={`flex items-center gap-2 p-2.5 rounded-lg border cursor-pointer text-xs transition-colors ${
                        layout === 'grid'
                          ? 'border-primary bg-primary/10 font-bold text-foreground'
                          : 'border-border bg-card hover:bg-muted/50 text-muted-foreground'
                      }`}
                    >
                      <RadioGroupItem value="grid" id="layout-grid" />
                      <LayoutGrid className="w-4 h-4 text-primary shrink-0" />
                      <div>
                        <div>Grid Multi-Kolom</div>
                        <div className="text-[10px] font-normal text-muted-foreground">Ala Anymotion</div>
                      </div>
                    </label>

                    <label
                      htmlFor="layout-carousel"
                      className={`flex items-center gap-2 p-2.5 rounded-lg border cursor-pointer text-xs transition-colors ${
                        layout === 'carousel'
                          ? 'border-primary bg-primary/10 font-bold text-foreground'
                          : 'border-border bg-card hover:bg-muted/50 text-muted-foreground'
                      }`}
                    >
                      <RadioGroupItem value="carousel" id="layout-carousel" />
                      <SlidersHorizontal className="w-4 h-4 text-primary shrink-0" />
                      <div>
                        <div>Carousel Slider</div>
                        <div className="text-[10px] font-normal text-muted-foreground">Swipe Horizontal</div>
                      </div>
                    </label>
                  </RadioGroup>
                </div>

                {/* Pilihan Rasio: 9:16 vs 16:9 */}
                <div className="space-y-2">
                  <Label className="text-xs font-semibold">Rasio Video</Label>
                  <RadioGroup
                    value={aspectRatio}
                    onValueChange={(v) => setAspectRatio(v as '9:16' | '16:9')}
                    className="grid grid-cols-2 gap-2"
                  >
                    <label
                      htmlFor="ratio-9-16"
                      className={`flex items-center gap-2 p-2.5 rounded-lg border cursor-pointer text-xs transition-colors ${
                        aspectRatio === '9:16'
                          ? 'border-primary bg-primary/10 font-bold text-foreground'
                          : 'border-border bg-card hover:bg-muted/50 text-muted-foreground'
                      }`}
                    >
                      <RadioGroupItem value="9:16" id="ratio-9-16" />
                      <div>
                        <div>9:16 Vertikal</div>
                        <div className="text-[10px] font-normal text-muted-foreground">Shorts, Reels, TikTok</div>
                      </div>
                    </label>

                    <label
                      htmlFor="ratio-16-9"
                      className={`flex items-center gap-2 p-2.5 rounded-lg border cursor-pointer text-xs transition-colors ${
                        aspectRatio === '16:9'
                          ? 'border-primary bg-primary/10 font-bold text-foreground'
                          : 'border-border bg-card hover:bg-muted/50 text-muted-foreground'
                      }`}
                    >
                      <RadioGroupItem value="16:9" id="ratio-16-9" />
                      <div>
                        <div>16:9 Horizontal</div>
                        <div className="text-[10px] font-normal text-muted-foreground">YouTube Standar</div>
                      </div>
                    </label>
                  </RadioGroup>
                </div>
              </div>

              {/* Bagian 2: Daftar Item Video */}
              <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b pb-2">
                  <div className="space-y-0.5">
                    <h4 className="text-sm font-bold text-foreground flex items-center gap-1.5">
                      <span>Daftar Video ({items.length})</span>
                    </h4>
                    <p className="text-xs text-muted-foreground">
                      Mendukung link YouTube Shorts, YouTube biasa, file MP4 langsung, atau Google Drive.
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-8 text-xs gap-1"
                      onClick={handleLoadSample}
                    >
                      <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                      <span>Muat Contoh Anymotion</span>
                    </Button>

                    <Button
                      type="button"
                      size="sm"
                      className="h-8 text-xs gap-1"
                      onClick={handleAddItem}
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Tambah Video</span>
                    </Button>
                  </div>
                </div>

                {items.length === 0 ? (
                  <div className="text-center p-8 border-2 border-dashed rounded-xl space-y-3 bg-muted/5">
                    <Film className="w-8 h-8 mx-auto text-muted-foreground opacity-50" />
                    <p className="text-xs text-muted-foreground">Belum ada video dalam galeri ini.</p>
                    <Button type="button" size="sm" onClick={handleLoadSample} className="text-xs">
                      Muat Template Contoh Anymotion
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {items.map((item, idx) => {
                      const thumb = resolveThumbnail(item);
                      return (
                        <div
                          key={item.id}
                          className="p-3.5 rounded-xl border border-border/80 bg-card flex flex-col sm:flex-row items-start sm:items-center gap-3 group hover:border-primary/50 transition-colors shadow-xs"
                        >
                          {/* Item Thumbnail Preview */}
                          <div className="w-14 h-20 rounded-lg overflow-hidden bg-slate-900 border shrink-0 relative flex items-center justify-center">
                            {thumb ? (
                              <img src={thumb} alt={item.title} className="w-full h-full object-cover" />
                            ) : (
                              <Film className="w-5 h-5 text-muted-foreground opacity-40" />
                            )}
                            <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                              <span className="text-[9px] font-bold text-white bg-black/60 px-1 rounded">#{idx + 1}</span>
                            </div>
                          </div>

                          {/* Inputs: Title, Category, Video URL, Thumbnail */}
                          <div className="flex-1 min-w-0 grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full">
                            <div>
                              <Label className="text-[11px] text-muted-foreground">Judul Video</Label>
                              <Input
                                value={item.title}
                                onChange={(e) => handleUpdateItem(item.id, 'title', e.target.value)}
                                placeholder="Misal: Map Explainer"
                                className="h-7 text-xs mt-0.5"
                              />
                            </div>

                            <div>
                              <Label className="text-[11px] text-muted-foreground">Kategori / Filter Tab</Label>
                              <Input
                                value={item.category || ''}
                                onChange={(e) => handleUpdateItem(item.id, 'category', e.target.value)}
                                placeholder="Misal: Pakai Claude / Tanpa Claude"
                                className="h-7 text-xs mt-0.5"
                              />
                            </div>

                            <div>
                              <Label className="text-[11px] text-muted-foreground">URL Video (YouTube Shorts / MP4)</Label>
                              <Input
                                value={item.video_url}
                                onChange={(e) => handleUpdateItem(item.id, 'video_url', e.target.value)}
                                placeholder="https://youtube.com/shorts/..."
                                className="h-7 text-xs mt-0.5"
                              />
                            </div>

                            <div>
                              <Label className="text-[11px] text-muted-foreground">Sub-keterangan / Tag (Opsional)</Label>
                              <Input
                                value={item.subtitle || ''}
                                onChange={(e) => handleUpdateItem(item.id, 'subtitle', e.target.value)}
                                placeholder="Misal: Claude · Basic & Pro"
                                className="h-7 text-xs mt-0.5"
                              />
                            </div>
                          </div>

                          {/* Action Buttons: Up, Down, Delete */}
                          <div className="flex sm:flex-col items-center gap-1 shrink-0 self-end sm:self-center">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6"
                              disabled={idx === 0}
                              onClick={() => handleMoveItem(idx, 'up')}
                              title="Pindah ke atas"
                            >
                              <MoveUp className="w-3 h-3 text-muted-foreground" />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6"
                              disabled={idx === items.length - 1}
                              onClick={() => handleMoveItem(idx, 'down')}
                              title="Pindah ke bawah"
                            >
                              <MoveDown className="w-3 h-3 text-muted-foreground" />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6 text-destructive hover:bg-destructive/10"
                              onClick={() => handleRemoveItem(item.id)}
                              title="Hapus Video"
                            >
                              <Trash2 className="w-3 h-3" />
                            </Button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Modal Footer */}
        <DialogFooter className="p-4 border-t bg-muted/20 flex items-center justify-between gap-3 shrink-0">
          <Button type="button" variant="ghost" size="sm" onClick={() => onOpenChange(false)} className="text-xs">
            Batal
          </Button>

          <Button
            type="button"
            size="sm"
            onClick={handleSave}
            disabled={items.length === 0}
            className="text-xs gap-1.5 font-bold px-4"
          >
            <Check className="w-4 h-4" />
            <span>Simpan &amp; Pasang ke Artikel</span>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
