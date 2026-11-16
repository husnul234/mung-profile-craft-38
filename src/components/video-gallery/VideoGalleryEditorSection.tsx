import React from 'react';
import {
  VideoGalleryConfig,
  VideoGalleryItem,
  SAMPLE_ANYMOTION_ITEMS,
  resolveThumbnail,
} from './types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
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
  Info,
} from 'lucide-react';
import { toast } from 'sonner';

interface VideoGalleryEditorSectionProps {
  gallery: VideoGalleryConfig | null;
  onChange: (gallery: VideoGalleryConfig | null) => void;
}

export const VideoGalleryEditorSection: React.FC<VideoGalleryEditorSectionProps> = ({
  gallery,
  onChange,
}) => {
  const isEnabled = !!gallery && Array.isArray(gallery.items);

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

  return (
    <div className="mt-6 rounded-2xl border border-primary/30 bg-primary/5 p-4 sm:p-5 space-y-4">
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
          {/* Petunjuk Penempatan */}
          <div className="flex items-start gap-2.5 p-3 rounded-xl bg-background/80 border border-primary/20 text-xs text-muted-foreground">
            <Info className="w-4 h-4 text-primary shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-foreground">Posisi Tampilan: </span>
              Secara default, galeri video akan tampil otomatis di <strong>bawah teks artikel</strong> materi.
              Jika Anda ingin menempatkannya di tengah artikel pada posisi tertentu, cukup ketik{' '}
              <code className="px-1.5 py-0.5 rounded bg-primary/10 text-primary font-mono font-bold">[video-gallery]</code>{' '}
              di dalam editor artikel di mana pun Anda inginkan!
            </div>
          </div>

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

            <div className="flex items-center gap-2">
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
        </div>
      )}
    </div>
  );
};
