import React, { useRef, useState } from 'react';
import {
  VideoGalleryConfig,
  VideoGalleryItem,
  SAMPLE_ANYMOTION_ITEMS,
  resolveThumbnail,
} from './types';
import { VideoGallery } from './VideoGallery';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { supabase } from '@/integrations/supabase/client';
import {
  Plus,
  Trash2,
  MoveUp,
  MoveDown,
  Film,
  Sparkles,
  LayoutGrid,
  SlidersHorizontal,
  Info,
  Check,
  Upload,
  Image as ImageIcon,
  Eye,
} from 'lucide-react';
import { toast } from 'sonner';

interface VideoGalleryEditorSectionProps {
  gallery: VideoGalleryConfig | null;
  onChange: (gallery: VideoGalleryConfig | null) => void;
  onInsertShortcode?: () => void;
  isShortcodePresent?: boolean;
  isInsideModal?: boolean;
  onCloseModal?: () => void;
}

export const VideoGalleryEditorSection: React.FC<VideoGalleryEditorSectionProps> = ({
  gallery,
  onChange,
  onInsertShortcode,
  isShortcodePresent,
  isInsideModal,
  onCloseModal,
}) => {
  const isEnabled = !!gallery && Array.isArray(gallery.items);
  const [showPreview, setShowPreview] = useState(false);
  const [uploadingItemId, setUploadingItemId] = useState<string | null>(null);
  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  // Toggle aktif/nonaktif
  const handleToggle = (enabled: boolean) => {
    if (enabled) {
      // Aktifkan dengan template contoh awal
      onChange({
        title: 'Contoh Video Hasil AI',
        description: 'Daftar format video pendek yang dapat dibuat dengan alur AI di modul ini',
        layout: 'grid',
        aspectRatio: '9:16',
        items: SAMPLE_ANYMOTION_ITEMS.slice(0, 4).map((it) => ({
          ...it,
          id: crypto.randomUUID(),
        })),
      });
      toast.success('Galeri video diaktifkan pada materi ini');
    } else {
      onChange(null);
      toast.info('Galeri video dinonaktifkan dari materi ini');
    }
  };

  // Muat Preset Anymotion Lengkap
  const handleLoadSample = () => {
    if (!gallery) return;
    onChange({
      ...gallery,
      items: SAMPLE_ANYMOTION_ITEMS.map((it) => ({
        ...it,
        id: crypto.randomUUID(),
      })),
    });
    toast.success('Template contoh galeri Anymotion berhasil dimuat!');
  };

  // Tambah item
  const handleAddItem = () => {
    if (!gallery) return;
    const newItem: VideoGalleryItem = {
      id: crypto.randomUUID(),
      title: `Video Baru ${(gallery.items?.length || 0) + 1}`,
      subtitle: 'AI Short Video',
      category: 'Semua',
      video_url: '',
      thumbnail_url: '',
    };
    onChange({
      ...gallery,
      items: [...gallery.items, newItem],
    });
  };

  // Update item field
  const handleUpdateItem = (id: string, field: keyof VideoGalleryItem, value: string) => {
    if (!gallery) return;
    onChange({
      ...gallery,
      items: gallery.items.map((it) => (it.id === id ? { ...it, [field]: value } : it)),
    });
  };

  // Hapus item
  const handleRemoveItem = (id: string) => {
    if (!gallery) return;
    const remaining = gallery.items.filter((it) => it.id !== id);
    if (remaining.length === 0) {
      onChange(null);
    } else {
      onChange({
        ...gallery,
        items: remaining,
      });
    }
  };

  // Geser posisi
  const handleMoveItem = (index: number, direction: 'up' | 'down') => {
    if (!gallery) return;
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= gallery.items.length) return;
    const newItems = [...gallery.items];
    const temp = newItems[index];
    newItems[index] = newItems[targetIndex];
    newItems[targetIndex] = temp;
    onChange({
      ...gallery,
      items: newItems,
    });
  };

  // Upload cover gambar custom
  const handleUploadItemThumbnail = async (itemId: string, file: File) => {
    if (!gallery) return;
    if (!file.type.startsWith('image/')) {
      toast.error('File harus berupa gambar (JPG, PNG, WebP)');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Ukuran gambar maksimal 5MB');
      return;
    }

    setUploadingItemId(itemId);
    try {
      const ext = file.name.split('.').pop() || 'jpg';
      const filePath = `gallery-covers/${crypto.randomUUID()}.${ext}`;
      const { error } = await supabase.storage.from('lms-media').upload(filePath, file);
      if (error) throw error;
      const { data: { publicUrl } } = supabase.storage.from('lms-media').getPublicUrl(filePath);
      handleUpdateItem(itemId, 'thumbnail_url', publicUrl);
      toast.success('Cover gambar berhasil diupload!');
    } catch (err: any) {
      toast.error(err.message || 'Gagal upload cover');
    } finally {
      setUploadingItemId(null);
    }
  };

  return (
    <div className={`rounded-2xl border border-primary/30 bg-primary/5 p-4 sm:p-5 space-y-4 ${isInsideModal ? 'mt-0' : 'mt-6'}`}>
      {/* Header & Toggle Switch */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-primary/15 pb-4">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <Film className="w-5 h-5 text-primary" />
            <h4 className="font-bold text-sm sm:text-base text-foreground">
              Galeri / Carousel Video Vertikal 9:16 (Ala Anymotion)
            </h4>
          </div>
          <p className="text-xs text-muted-foreground">
            Sajikan cuplikan video pendek vertikal interaktif lengkap dengan filter kategori &amp; pemutar lightbox.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <Label htmlFor="gallery-toggle" className="text-xs font-semibold cursor-pointer">
            {isEnabled ? 'Aktif' : 'Nonaktif'}
          </Label>
          <Switch
            id="gallery-toggle"
            checked={isEnabled}
            onCheckedChange={handleToggle}
          />
        </div>
      </div>

      {isEnabled && gallery && (
        <div className="space-y-5 animate-in fade-in duration-200">
          {/* Status Penempatan / Shortcode Info */}
          {isShortcodePresent ? (
            <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-foreground">
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                <div>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400">Tag [video-gallery] Terdeteksi: </span>
                  Galeri video ini akan otomatis tampil di posisi tag <code className="px-1.5 py-0.5 rounded bg-emerald-500/15 font-mono font-bold text-emerald-700 dark:text-emerald-300">[video-gallery]</code> di dalam artikel Anda.
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-xl bg-background/80 border border-primary/20 text-xs text-muted-foreground">
              <div className="flex items-start gap-2.5">
                <Info className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-foreground">Posisi Tampilan: </span>
                  Saat ini galeri video akan tampil otomatis di <strong>bagian bawah artikel materi</strong>.
                  Jika ingin menaruhnya di tengah teks pada posisi kursor, cukup sisipkan tag <code className="px-1.5 py-0.5 rounded bg-primary/10 text-primary font-mono font-bold">[video-gallery]</code>.
                </div>
              </div>
              {onInsertShortcode && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-7 text-xs gap-1 border-primary/40 text-primary hover:bg-primary/10 shrink-0 font-bold self-start sm:self-auto"
                  onClick={onInsertShortcode}
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Sisipkan Tag [video-gallery]</span>
                </Button>
              )}
            </div>
          )}

          {/* Konfigurasi Judul, Deskripsi & Layout */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 p-3.5 rounded-xl bg-background/60 border border-border">
            <div>
              <Label className="text-xs font-semibold">Judul Galeri (Opsional)</Label>
              <Input
                value={gallery.title || ''}
                onChange={(e) => onChange({ ...gallery, title: e.target.value })}
                placeholder="Contoh: Contoh Video Hasil AI"
                className="h-8 text-xs mt-1"
              />
            </div>

            <div>
              <Label className="text-xs font-semibold">Deskripsi (Opsional)</Label>
              <Input
                value={gallery.description || ''}
                onChange={(e) => onChange({ ...gallery, description: e.target.value })}
                placeholder="Contoh: Dibuat menggunakan Claude & CapCut"
                className="h-8 text-xs mt-1"
              />
            </div>

            <div>
              <Label className="text-xs font-semibold">Mode Tampilan</Label>
              <RadioGroup
                value={gallery.layout || 'grid'}
                onValueChange={(v) => onChange({ ...gallery, layout: v as 'grid' | 'carousel' })}
                className="grid grid-cols-2 gap-1.5 mt-1"
              >
                <label
                  htmlFor="sec-grid"
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border cursor-pointer text-xs transition-colors ${
                    gallery.layout === 'grid'
                      ? 'border-primary bg-primary/10 font-bold text-foreground'
                      : 'border-border bg-card hover:bg-muted/50 text-muted-foreground'
                  }`}
                >
                  <RadioGroupItem value="grid" id="sec-grid" />
                  <LayoutGrid className="w-3.5 h-3.5 text-primary shrink-0" />
                  <span>Grid Kolom</span>
                </label>

                <label
                  htmlFor="sec-carousel"
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border cursor-pointer text-xs transition-colors ${
                    gallery.layout === 'carousel'
                      ? 'border-primary bg-primary/10 font-bold text-foreground'
                      : 'border-border bg-card hover:bg-muted/50 text-muted-foreground'
                  }`}
                >
                  <RadioGroupItem value="carousel" id="sec-carousel" />
                  <SlidersHorizontal className="w-3.5 h-3.5 text-primary shrink-0" />
                  <span>Carousel</span>
                </label>
              </RadioGroup>
            </div>
          </div>

          {/* Action Bar: Tambah Video, Muat Template, Hapus Galeri */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-primary/15 pb-2">
            <span className="text-xs font-bold text-foreground">
              Daftar Video ({gallery.items.length})
            </span>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant={showPreview ? 'default' : 'outline'}
                size="sm"
                className={`h-7 text-xs gap-1 ${showPreview ? 'bg-primary font-bold' : 'border-primary/30'}`}
                onClick={() => setShowPreview(!showPreview)}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>{showPreview ? 'Tutup Preview' : 'Preview Galeri'}</span>
              </Button>

              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-7 text-xs gap-1 border-primary/30"
                onClick={handleLoadSample}
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>Muat Contoh Anymotion</span>
              </Button>

              <Button
                type="button"
                size="sm"
                className="h-7 text-xs gap-1 font-bold"
                onClick={handleAddItem}
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Video</span>
              </Button>

              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-7 text-xs gap-1 text-destructive hover:bg-destructive/10"
                onClick={() => handleToggle(false)}
                title="Hapus dan matikan galeri video dari materi ini"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Hapus Galeri</span>
              </Button>
            </div>
          </div>

          {/* Inline Live Preview Box */}
          {showPreview && (
            <div className="p-4 rounded-2xl border border-primary/30 bg-background/95 space-y-3 animate-in fade-in duration-200 shadow-sm">
              <div className="flex items-center justify-between pb-2 border-b border-border/70">
                <span className="text-xs font-bold text-foreground flex items-center gap-1.5">
                  <Eye className="w-4 h-4 text-primary" />
                  <span>Preview Tampilan Galeri Siswa:</span>
                </span>
                <Badge variant="outline" className="text-[10px] bg-primary/10 text-primary border-primary/20">
                  {gallery.items.length} Video Terpasang
                </Badge>
              </div>
              <VideoGallery config={gallery} />
            </div>
          )}

          {/* Video Items List */}
          <div className="space-y-3">
            {gallery.items.map((item, idx) => {
              const thumb = resolveThumbnail(item);
              return (
                <div
                  key={item.id}
                  className="p-3 rounded-xl border border-border/80 bg-background flex flex-col sm:flex-row items-start sm:items-center gap-3 shadow-xs hover:border-primary/40 transition-colors"
                >
                  {/* Thumbnail / Poster Preview */}
                  <div className="w-14 h-20 rounded-lg overflow-hidden bg-slate-900 border shrink-0 relative flex items-center justify-center">
                    {thumb ? (
                      <img src={thumb} alt={item.title} className="w-full h-full object-cover" />
                    ) : (
                      <Film className="w-5 h-5 text-muted-foreground opacity-40" />
                    )}
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                      <span className="text-[9px] font-bold text-white bg-black/70 px-1 rounded">#{idx + 1}</span>
                    </div>
                  </div>

                  {/* Form Inputs */}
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
                      <Label className="text-[11px] text-muted-foreground">Sub-keterangan / Tag</Label>
                      <Input
                        value={item.subtitle || ''}
                        onChange={(e) => handleUpdateItem(item.id, 'subtitle', e.target.value)}
                        placeholder="Misal: Claude · Basic & Pro"
                        className="h-7 text-xs mt-0.5"
                      />
                    </div>

                    {/* Cover Thumbnail input & upload button */}
                    <div className="sm:col-span-2">
                      <div className="flex items-center justify-between">
                        <Label className="text-[11px] text-muted-foreground">
                          Cover Poster (Otomatis dari YouTube jika kosong, atau isi URL / upload)
                        </Label>
                      </div>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <Input
                          value={item.thumbnail_url || ''}
                          onChange={(e) => handleUpdateItem(item.id, 'thumbnail_url', e.target.value)}
                          placeholder="https://... cover image URL (opsional)"
                          className="h-7 text-xs flex-1"
                        />
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          ref={(el) => (fileInputRefs.current[item.id] = el)}
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) handleUploadItemThumbnail(item.id, file);
                            e.target.value = '';
                          }}
                        />
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="h-7 text-xs px-2 gap-1 shrink-0"
                          disabled={uploadingItemId === item.id}
                          onClick={() => fileInputRefs.current[item.id]?.click()}
                          title="Upload gambar cover dari perangkat"
                        >
                          <Upload className="w-3 h-3" />
                          <span>{uploadingItemId === item.id ? 'Mengunggah...' : 'Upload'}</span>
                        </Button>
                      </div>
                    </div>
                  </div>

                  {/* Up, Down, Delete buttons */}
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
                      disabled={idx === gallery.items.length - 1}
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
                      title="Hapus Video Ini"
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Modal Footer jika dipanggil di dalam dialog */}
          {isInsideModal && onCloseModal && (
            <div className="pt-4 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="text-xs text-muted-foreground">
                Total <strong>{gallery.items.length} video</strong> terdaftar dalam galeri materi ini.
              </div>
              <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                {onInsertShortcode && !isShortcodePresent && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-8 text-xs gap-1.5"
                    onClick={onInsertShortcode}
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Sisipkan [video-gallery]</span>
                  </Button>
                )}
                <Button
                  type="button"
                  size="sm"
                  className="h-8 text-xs font-bold gap-1.5 bg-primary"
                  onClick={onCloseModal}
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Selesai &amp; Tutup</span>
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
