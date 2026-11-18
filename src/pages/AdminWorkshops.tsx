import { useState } from 'react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { useWorkshopItems, getGalleryImageUrl, type WorkshopItem } from '@/hooks/useWorkshopItems';
import { useWorkshops, useWorkshopMutations, type Workshop } from '@/hooks/useWorkshops';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Plus,
  Pencil,
  Trash2,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowDown,
  Camera,
  GraduationCap,
  BookOpen,
  Image as ImageIcon,
  ExternalLink,
  Eye,
  Loader2,
  Lock,
  Sparkles,
} from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export default function AdminWorkshops() {
  const queryClient = useQueryClient();
  const { data: trainings } = useWorkshopItems('training');
  const { data: gallery } = useWorkshopItems('gallery');
  const { data: workshops } = useWorkshops();
  const { create: createWorkshop, update: updateWorkshop, remove: removeWorkshop } = useWorkshopMutations();

  // Active tab state
  const [activeTab, setActiveTab] = useState<'gallery' | 'workshops' | 'training'>('gallery');

  // Workshop Program dialog state
  const [wsDialog, setWsDialog] = useState<{ open: boolean; workshop: Partial<Workshop> | null }>({
    open: false,
    workshop: null,
  });
  const [wsFile, setWsFile] = useState<File | null>(null);
  const [wsUploading, setWsUploading] = useState(false);
  const [deleteWs, setDeleteWs] = useState<Workshop | null>(null);

  // Gallery Dialog state
  const [galleryDialog, setGalleryDialog] = useState<{
    open: boolean;
    item: Partial<WorkshopItem> | null;
  }>({ open: false, item: null });
  const [galleryFile, setGalleryFile] = useState<File | null>(null);
  const [galleryPreview, setGalleryPreview] = useState<string | null>(null);
  const [galleryUploading, setGalleryUploading] = useState(false);
  const [deleteGallery, setDeleteGallery] = useState<WorkshopItem | null>(null);

  // Training item dialog state
  const [trainingDialog, setTrainingDialog] = useState<{
    open: boolean;
    item: Partial<WorkshopItem> | null;
  }>({ open: false, item: null });
  const [deleteTraining, setDeleteTraining] = useState<WorkshopItem | null>(null);

  // Helper upload image to Supabase
  const uploadImage = async (file: File): Promise<string> => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
    const filePath = `workshops/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('resource-images')
      .upload(filePath, file);

    if (uploadError) throw uploadError;

    const { data } = supabase.storage
      .from('resource-images')
      .getPublicUrl(filePath);

    return data.publicUrl;
  };

  // ----------------------------------------------------
  // Reorder Mutation (Shared for workshop_items)
  // ----------------------------------------------------
  const reorderItemMutation = useMutation({
    mutationFn: async ({ id, newOrder }: { id: string; newOrder: number }) => {
      const { error } = await supabase
        .from('workshop_items')
        .update({ order_index: newOrder })
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workshop-items'] });
      toast.success('Urutan foto berhasil diubah!');
    },
    onError: (error: any) => toast.error(`Gagal mengubah urutan: ${error.message}`),
  });

  const handleMoveGallery = (index: number, direction: 'prev' | 'next') => {
    if (!gallery) return;
    const targetIndex = direction === 'prev' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= gallery.length) return;

    const currentItem = gallery[index];
    const targetItem = gallery[targetIndex];

    reorderItemMutation.mutate({ id: currentItem.id, newOrder: targetItem.order_index });
    reorderItemMutation.mutate({ id: targetItem.id, newOrder: currentItem.order_index });
  };

  // ----------------------------------------------------
  // Gallery Item Actions
  // ----------------------------------------------------
  const openNewGallery = () => {
    setGalleryFile(null);
    setGalleryPreview(null);
    setGalleryDialog({
      open: true,
      item: {
        title: '',
        image_url: '',
        url: '',
        type: 'gallery',
        order_index: (gallery?.length || 0) + 1,
      },
    });
  };

  const openEditGallery = (item: WorkshopItem) => {
    setGalleryFile(null);
    const resolvedUrl = getGalleryImageUrl(item, '');
    setGalleryPreview(resolvedUrl || null);
    setGalleryDialog({
      open: true,
      item: { ...item },
    });
  };

  const saveGallery = async () => {
    if (!galleryDialog.item) return;
    setGalleryUploading(true);

    try {
      let finalImageUrl = galleryDialog.item.image_url || galleryDialog.item.url || '';

      if (galleryFile) {
        finalImageUrl = await uploadImage(galleryFile);
      }

      if (!finalImageUrl) {
        toast.error('Harap unggah foto atau masukkan URL foto/Google Drive!');
        setGalleryUploading(false);
        return;
      }

      const title = galleryDialog.item.title?.trim() || `Dokumentasi Workshop #${(gallery?.length || 0) + 1}`;

      if (galleryDialog.item.id) {
        // Update
        const { error } = await supabase
          .from('workshop_items')
          .update({
            title,
            image_url: finalImageUrl,
            url: finalImageUrl,
            order_index: galleryDialog.item.order_index ?? 0,
          })
          .eq('id', galleryDialog.item.id);

        if (error) throw error;
        toast.success('Foto dokumentasi berhasil diperbarui!');
      } else {
        // Insert
        const { error } = await supabase.from('workshop_items').insert([
          {
            title,
            image_url: finalImageUrl,
            url: finalImageUrl,
            type: 'gallery',
            order_index: galleryDialog.item.order_index ?? (gallery?.length || 0) + 1,
            is_active: true,
          },
        ]);

        if (error) throw error;
        toast.success('Foto dokumentasi berhasil ditambahkan!');
      }

      queryClient.invalidateQueries({ queryKey: ['workshop-items'] });
      setGalleryDialog({ open: false, item: null });
      setGalleryFile(null);
      setGalleryPreview(null);
    } catch (err: any) {
      toast.error(`Gagal menyimpan foto: ${err.message}`);
    } finally {
      setGalleryUploading(false);
    }
  };

  const deleteGalleryMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('workshop_items').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workshop-items'] });
      toast.success('Foto berhasil dihapus!');
      setDeleteGallery(null);
    },
    onError: (e: any) => toast.error(`Gagal menghapus: ${e.message}`),
  });

  // ----------------------------------------------------
  // Program Workshop Actions
  // ----------------------------------------------------
  const openNewWs = () => {
    setWsFile(null);
    setWsDialog({
      open: true,
      workshop: {
        title: '',
        description: '',
        image_url: '',
        link: '',
        button_text: 'Daftar Sekarang',
        order_index: workshops?.length || 0,
        is_active: true,
      },
    });
  };

  const openEditWs = (w: Workshop) => {
    setWsFile(null);
    setWsDialog({ open: true, workshop: { ...w } });
  };

  const saveWs = async () => {
    if (!wsDialog.workshop?.title?.trim()) {
      toast.error('Judul workshop wajib diisi!');
      return;
    }

    setWsUploading(true);
    try {
      let finalImageUrl = wsDialog.workshop.image_url || '';
      if (wsFile) {
        finalImageUrl = await uploadImage(wsFile);
      }

      const workshopData = {
        ...wsDialog.workshop,
        title: wsDialog.workshop.title.trim(),
        image_url: finalImageUrl,
        button_text: wsDialog.workshop.button_text || 'Daftar Sekarang',
      };

      if (workshopData.id) {
        updateWorkshop.mutate(workshopData as Workshop, {
          onSuccess: () => {
            toast.success('Program workshop berhasil diperbarui!');
            setWsDialog({ open: false, workshop: null });
          },
          onError: (e: any) => toast.error(e.message),
        });
      } else {
        createWorkshop.mutate(workshopData as any, {
          onSuccess: () => {
            toast.success('Program workshop berhasil dibuat!');
            setWsDialog({ open: false, workshop: null });
          },
          onError: (e: any) => toast.error(e.message),
        });
      }
    } catch (err: any) {
      toast.error(`Gagal menyimpan workshop: ${err.message}`);
    } finally {
      setWsUploading(false);
    }
  };

  // ----------------------------------------------------
  // Training Item Actions
  // ----------------------------------------------------
  const saveTraining = async () => {
    if (!trainingDialog.item?.title?.trim()) {
      toast.error('Judul materi wajib diisi!');
      return;
    }

    try {
      const data = {
        title: trainingDialog.item.title.trim(),
        description: trainingDialog.item.description || null,
        url: trainingDialog.item.url || null,
        password: trainingDialog.item.password || null,
        is_locked: Boolean(trainingDialog.item.is_locked),
        type: 'training',
        order_index: trainingDialog.item.order_index ?? 0,
        is_active: true,
      };

      if (trainingDialog.item.id) {
        const { error } = await supabase
          .from('workshop_items')
          .update(data)
          .eq('id', trainingDialog.item.id);
        if (error) throw error;
        toast.success('Materi pelatihan berhasil diperbarui!');
      } else {
        const { error } = await supabase.from('workshop_items').insert([data]);
        if (error) throw error;
        toast.success('Materi pelatihan berhasil ditambahkan!');
      }

      queryClient.invalidateQueries({ queryKey: ['workshop-items'] });
      setTrainingDialog({ open: false, item: null });
    } catch (err: any) {
      toast.error(`Gagal menyimpan materi: ${err.message}`);
    }
  };

  const deleteTrainingMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('workshop_items').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workshop-items'] });
      toast.success('Materi berhasil dihapus!');
      setDeleteTraining(null);
    },
    onError: (e: any) => toast.error(e.message),
  });

  return (
    <AdminLayout title="Workshop & Dokumentasi Kegiatan">
      <div className="space-y-6">
        {/* Header Title */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Camera className="w-6 h-6 text-primary" />
              Workshop & Dokumentasi Kegiatan
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Kelola foto dokumentasi kegiatan workshop, program penawaran workshop, dan materi pendukung.
            </p>
          </div>
        </div>

        {/* Tab Navigation */}
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)} className="w-full">
          <TabsList className="bg-muted/60 p-1 rounded-xl w-full sm:w-auto flex flex-wrap h-auto justify-start gap-1">
            <TabsTrigger value="gallery" className="rounded-lg text-xs sm:text-sm gap-1.5 flex-1 sm:flex-initial">
              <Camera className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span>Galeri ({gallery?.length || 0})</span>
            </TabsTrigger>
            <TabsTrigger value="workshops" className="rounded-lg text-xs sm:text-sm gap-1.5 flex-1 sm:flex-initial">
              <GraduationCap className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span>Workshop ({workshops?.length || 0})</span>
            </TabsTrigger>
            <TabsTrigger value="training" className="rounded-lg text-xs sm:text-sm gap-1.5 flex-1 sm:flex-initial">
              <BookOpen className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span>Materi ({trainings?.length || 0})</span>
            </TabsTrigger>
          </TabsList>

          {/* ======================================================== */}
          {/* TAB 1: GALERI DOKUMENTASI (Photo Grid Visual)            */}
          {/* ======================================================== */}
          <TabsContent value="gallery" className="mt-4 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-card border rounded-2xl p-4">
              <div>
                <h3 className="font-semibold text-sm sm:text-base text-foreground">
                  Foto Dokumentasi Workshop ({gallery?.length || 0} Foto)
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Foto-foto ini ditampilkan sebagai slider visual bukti kegiatan di beranda.
                </p>
              </div>
              <Button onClick={openNewGallery} size="sm" className="gap-1.5 shrink-0 w-full sm:w-auto h-9">
                <Plus className="w-4 h-4" />
                <span>Upload Foto Baru</span>
              </Button>
            </div>

            {/* Photo Grid */}
            {!gallery || gallery.length === 0 ? (
              <Card className="rounded-2xl border-dashed">
                <CardContent className="flex flex-col items-center justify-center py-16 text-center space-y-3">
                  <div className="w-14 h-14 rounded-2xl bg-muted/60 flex items-center justify-center text-muted-foreground/60">
                    <ImageIcon className="w-7 h-7" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground">Belum ada foto dokumentasi</h4>
                    <p className="text-xs text-muted-foreground mt-1 max-w-sm">
                      Upload foto kegiatan workshop Anda untuk ditampilkan di slider beranda.
                    </p>
                  </div>
                  <Button onClick={openNewGallery} className="gap-2 mt-2">
                    <Plus className="w-4 h-4" /> Upload Foto Pertama
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {gallery.map((item, index) => {
                  const resolvedImg = getGalleryImageUrl(item);
                  return (
                    <div
                      key={item.id}
                      className="group bg-card border rounded-2xl overflow-hidden flex flex-col justify-between shadow-xs hover:shadow-md hover:border-primary/40 transition-all"
                    >
                      {/* Thumbnail Container */}
                      <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted/30">
                        <img
                          src={resolvedImg}
                          alt={item.title || 'Foto'}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          loading="lazy"
                        />
                        <div className="absolute top-2 left-2 bg-background/80 backdrop-blur-md px-2 py-0.5 rounded-md text-[10px] font-bold">
                          #{index + 1}
                        </div>
                      </div>

                      {/* Info & Caption */}
                      <div className="p-3 space-y-1.5 flex-1">
                        <h4 className="font-medium text-xs sm:text-sm text-foreground line-clamp-1" title={item.title}>
                          {item.title || `Foto Dokumentasi ${index + 1}`}
                        </h4>
                        <p className="text-[11px] text-muted-foreground font-mono truncate">
                          Order: {item.order_index}
                        </p>
                      </div>

                      {/* Actions Toolbar */}
                      <div className="p-2.5 pt-2 border-t flex items-center justify-between gap-1">
                        <div className="flex items-center gap-0.5">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-muted-foreground"
                            disabled={index === 0 || reorderItemMutation.isPending}
                            onClick={() => handleMoveGallery(index, 'prev')}
                            title="Geser ke Kiri/Sebelumnya"
                          >
                            <ArrowLeft className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-muted-foreground"
                            disabled={index === gallery.length - 1 || reorderItemMutation.isPending}
                            onClick={() => handleMoveGallery(index, 'next')}
                            title="Geser ke Kanan/Selanjutnya"
                          >
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Button>
                        </div>

                        <div className="flex items-center gap-0.5">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-muted-foreground hover:text-foreground"
                            onClick={() => openEditGallery(item)}
                            title="Edit Caption / Ganti Foto"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-muted-foreground hover:text-destructive"
                            onClick={() => setDeleteGallery(item)}
                            title="Hapus Foto"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </TabsContent>

          {/* ======================================================== */}
          {/* TAB 2: PROGRAM WORKSHOP (Penawaran Pelatihan)             */}
          {/* ======================================================== */}
          <TabsContent value="workshops" className="mt-4 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-card border rounded-2xl p-4">
              <div>
                <h3 className="font-semibold text-sm sm:text-base text-foreground">
                  Program Workshop ({workshops?.length || 0})
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Program pelatihan yang sedang dibuka pendaftarannya untuk umum. Jika aktif, akan muncul di bagian Featured Services.
                </p>
              </div>
              <Button onClick={openNewWs} size="sm" className="gap-1.5 shrink-0 w-full sm:w-auto h-9">
                <Plus className="w-4 h-4" />
                <span>Buat Program Workshop</span>
              </Button>
            </div>

            {!workshops || workshops.length === 0 ? (
              <Card className="rounded-2xl border-dashed">
                <CardContent className="flex flex-col items-center justify-center py-16 text-center space-y-3">
                  <div className="w-14 h-14 rounded-2xl bg-muted/60 flex items-center justify-center text-muted-foreground/60">
                    <GraduationCap className="w-7 h-7" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground">Belum ada program workshop</h4>
                    <p className="text-xs text-muted-foreground mt-1 max-w-sm">
                      Buat program workshop jika Anda sedang menyelenggarakan pelatihan berbayar atau gratis.
                    </p>
                  </div>
                  <Button onClick={openNewWs} className="gap-2 mt-2">
                    <Plus className="w-4 h-4" /> Buat Program Pertama
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {workshops.map((w) => (
                  <Card key={w.id} className="rounded-2xl overflow-hidden border flex flex-col justify-between">
                    <div>
                      {w.image_url && (
                        <div className="aspect-video w-full overflow-hidden bg-muted/40 border-b">
                          <img src={w.image_url} alt={w.title} className="w-full h-full object-cover" />
                        </div>
                      )}
                      <div className="p-4 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="font-bold text-base text-foreground">{w.title}</h4>
                          <Badge variant={w.is_active ? 'default' : 'secondary'} className="text-[10px]">
                            {w.is_active ? 'Aktif' : 'Nonaktif'}
                          </Badge>
                        </div>
                        {w.description && (
                          <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                            {w.description}
                          </p>
                        )}
                        {w.link && (
                          <p className="text-xs text-primary font-mono truncate">{w.link}</p>
                        )}
                      </div>
                    </div>

                    <div className="p-3 pt-2 border-t flex items-center justify-between">
                      <span className="text-[11px] text-muted-foreground">
                        Tombol: <strong>{w.button_text || 'Daftar Sekarang'}</strong>
                      </span>
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEditWs(w)}>
                          <Pencil className="w-3.5 h-3.5" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => setDeleteWs(w)}>
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* ======================================================== */}
          {/* TAB 3: MATERI PELATIHAN (Training Items)                  */}
          {/* ======================================================== */}
          <TabsContent value="training" className="mt-4 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-card border rounded-2xl p-4">
              <div>
                <h3 className="font-semibold text-sm sm:text-base text-foreground">
                  Materi Pelatihan ({trainings?.length || 0})
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Link materi, slide, atau modul yang dibagikan khusus peserta workshop.
                </p>
              </div>
              <Button
                onClick={() =>
                  setTrainingDialog({
                    open: true,
                    item: { title: '', description: '', url: '', is_locked: false },
                  })
                }
                className="gap-1.5 shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Materi</span>
              </Button>
            </div>

            {!trainings || trainings.length === 0 ? (
              <Card className="rounded-2xl border-dashed">
                <CardContent className="py-12 text-center text-muted-foreground text-xs sm:text-sm">
                  Belum ada materi pelatihan tersimpan.
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-2">
                {trainings.map((item) => (
                  <div
                    key={item.id}
                    className="bg-card border rounded-xl p-3 sm:p-4 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-semibold text-sm text-foreground">{item.title}</h4>
                        {item.is_locked && (
                          <Badge variant="outline" className="text-[10px] gap-1 text-amber-500">
                            <Lock className="w-3 h-3" /> Terkunci
                          </Badge>
                        )}
                      </div>
                      {item.url && <p className="text-xs text-muted-foreground font-mono truncate">{item.url}</p>}
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => setTrainingDialog({ open: true, item: { ...item } })}
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive"
                        onClick={() => setDeleteTraining(item)}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>

        {/* ======================================================== */}
        {/* DIALOG: Tambah/Edit Foto Galeri                          */}
        {/* ======================================================== */}
        <Dialog
          open={galleryDialog.open}
          onOpenChange={(open) => !open && setGalleryDialog({ open: false, item: null })}
        >
          <DialogContent className="sm:max-w-md rounded-2xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Camera className="w-5 h-5 text-primary" />
                {galleryDialog.item?.id ? 'Edit Foto Dokumentasi' : 'Upload Foto Dokumentasi'}
              </DialogTitle>
              <DialogDescription>
                Unggah foto dokumentasi kegiatan workshop dari perangkat Anda atau masukkan URL gambar/Google Drive.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-2">
              <div className="space-y-1.5">
                <Label htmlFor="photo_title">Judul / Keterangan Foto *</Label>
                <Input
                  id="photo_title"
                  placeholder="Contoh: Workshop AI Guru Mandiri Batch 1"
                  value={galleryDialog.item?.title || ''}
                  onChange={(e) =>
                    setGalleryDialog((p) => ({
                      ...p,
                      item: { ...p.item!, title: e.target.value },
                    }))
                  }
                />
              </div>

              {/* Upload Foto dari Komputer */}
              <div className="space-y-1.5">
                <Label>Pilih File Foto (dari Komputer / HP)</Label>
                <Input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setGalleryFile(file);
                      setGalleryPreview(URL.createObjectURL(file));
                    }
                  }}
                  className="cursor-pointer file:cursor-pointer"
                />
              </div>

              {/* Alternatif: Input URL Gambar / Google Drive */}
              <div className="space-y-1.5">
                <Label htmlFor="photo_url">Atau Masukkan URL Gambar / Google Drive</Label>
                <Input
                  id="photo_url"
                  placeholder="https://drive.google.com/file/d/... atau https://..."
                  value={galleryDialog.item?.image_url || galleryDialog.item?.url || ''}
                  onChange={(e) => {
                    const val = e.target.value;
                    setGalleryDialog((p) => ({
                      ...p,
                      item: { ...p.item!, image_url: val, url: val },
                    }));
                    setGalleryPreview(getGalleryImageUrl({ image_url: val, url: val }, ''));
                  }}
                />
                <p className="text-[11px] text-muted-foreground">
                  Link Google Drive akan otomatis dikonversi menjadi gambar yang dapat dilihat browser.
                </p>
              </div>

              {/* Preview Gambar */}
              {galleryPreview && (
                <div className="space-y-1">
                  <Label className="text-xs">Preview Gambar</Label>
                  <div className="relative aspect-video w-full rounded-xl overflow-hidden border bg-muted/40">
                    <img
                      src={galleryPreview}
                      alt="Preview"
                      className="w-full h-full object-cover"
                      onError={() => {
                        toast.error('Gagal menampilkan preview gambar dari URL yang diberikan.');
                      }}
                    />
                  </div>
                </div>
              )}
            </div>

            <DialogFooter className="gap-2 sm:gap-0">
              <Button
                variant="outline"
                onClick={() => setGalleryDialog({ open: false, item: null })}
                disabled={galleryUploading}
              >
                Batal
              </Button>
              <Button onClick={saveGallery} disabled={galleryUploading} className="gap-2">
                {galleryUploading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Menyimpan...</span>
                  </>
                ) : (
                  <span>Simpan Foto</span>
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* ======================================================== */}
        {/* DIALOG: Tambah/Edit Program Workshop                     */}
        {/* ======================================================== */}
        <Dialog
          open={wsDialog.open}
          onOpenChange={(open) => !open && setWsDialog({ open: false, workshop: null })}
        >
          <DialogContent className="sm:max-w-lg rounded-2xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-primary" />
                {wsDialog.workshop?.id ? 'Edit Program Workshop' : 'Buat Program Workshop Baru'}
              </DialogTitle>
            </DialogHeader>

            <div className="space-y-4 py-2 max-h-[70vh] overflow-y-auto pr-1">
              <div className="space-y-1.5">
                <Label htmlFor="ws_title">Judul Workshop *</Label>
                <Input
                  id="ws_title"
                  placeholder="Contoh: Workshop Offline AI untuk Guru"
                  value={wsDialog.workshop?.title || ''}
                  onChange={(e) =>
                    setWsDialog((p) => ({
                      ...p,
                      workshop: { ...p.workshop!, title: e.target.value },
                    }))
                  }
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="ws_desc">Deskripsi Singkat</Label>
                <Textarea
                  id="ws_desc"
                  rows={3}
                  placeholder="Jelaskan sasaran, manfaat, atau silabus singkat..."
                  value={wsDialog.workshop?.description || ''}
                  onChange={(e) =>
                    setWsDialog((p) => ({
                      ...p,
                      workshop: { ...p.workshop!, description: e.target.value },
                    }))
                  }
                />
              </div>

              {/* Cover Image Workshop */}
              <div className="space-y-1.5">
                <Label>Upload Banner Workshop</Label>
                <Input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setWsFile(file);
                    }
                  }}
                  className="cursor-pointer file:cursor-pointer"
                />
                <Input
                  placeholder="Atau masukkan URL Banner gambar..."
                  value={wsDialog.workshop?.image_url || ''}
                  onChange={(e) =>
                    setWsDialog((p) => ({
                      ...p,
                      workshop: { ...p.workshop!, image_url: e.target.value },
                    }))
                  }
                  className="mt-1"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="ws_link">Link Pendaftaran / Info Detail (URL)</Label>
                <Input
                  id="ws_link"
                  placeholder="https://wa.me/... atau https://..."
                  value={wsDialog.workshop?.link || ''}
                  onChange={(e) =>
                    setWsDialog((p) => ({
                      ...p,
                      workshop: { ...p.workshop!, link: e.target.value },
                    }))
                  }
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="ws_btn">Teks Tombol</Label>
                <Input
                  id="ws_btn"
                  placeholder="Daftar Sekarang"
                  value={wsDialog.workshop?.button_text || ''}
                  onChange={(e) =>
                    setWsDialog((p) => ({
                      ...p,
                      workshop: { ...p.workshop!, button_text: e.target.value },
                    }))
                  }
                />
              </div>

              <div className="flex items-center justify-between pt-2 border-t">
                <div>
                  <Label>Status Publikasi</Label>
                  <p className="text-xs text-muted-foreground">Tampilkan workshop di halaman depan</p>
                </div>
                <Switch
                  checked={wsDialog.workshop?.is_active !== false}
                  onCheckedChange={(val) =>
                    setWsDialog((p) => ({
                      ...p,
                      workshop: { ...p.workshop!, is_active: val },
                    }))
                  }
                />
              </div>
            </div>

            <DialogFooter className="gap-2 sm:gap-0">
              <Button
                variant="outline"
                onClick={() => setWsDialog({ open: false, workshop: null })}
                disabled={wsUploading}
              >
                Batal
              </Button>
              <Button onClick={saveWs} disabled={wsUploading} className="gap-2">
                {wsUploading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Menyimpan...</span>
                  </>
                ) : (
                  <span>Simpan Workshop</span>
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* ======================================================== */}
        {/* DIALOG: Tambah/Edit Materi Pelatihan                     */}
        {/* ======================================================== */}
        <Dialog
          open={trainingDialog.open}
          onOpenChange={(open) => !open && setTrainingDialog({ open: false, item: null })}
        >
          <DialogContent className="sm:max-w-md rounded-2xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-primary" />
                {trainingDialog.item?.id ? 'Edit Materi Pelatihan' : 'Tambah Materi Pelatihan'}
              </DialogTitle>
            </DialogHeader>

            <div className="space-y-4 py-2">
              <div className="space-y-1.5">
                <Label htmlFor="tr_title">Judul Materi *</Label>
                <Input
                  id="tr_title"
                  placeholder="Contoh: Slide Presentasi Modul 1"
                  value={trainingDialog.item?.title || ''}
                  onChange={(e) =>
                    setTrainingDialog((p) => ({
                      ...p,
                      item: { ...p.item!, title: e.target.value },
                    }))
                  }
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="tr_url">Link Download / Dokumen</Label>
                <Input
                  id="tr_url"
                  placeholder="https://drive.google.com/..."
                  value={trainingDialog.item?.url || ''}
                  onChange={(e) =>
                    setTrainingDialog((p) => ({
                      ...p,
                      item: { ...p.item!, url: e.target.value },
                    }))
                  }
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="tr_desc">Keterangan Singkat</Label>
                <Input
                  id="tr_desc"
                  placeholder="Format PDF / PPT..."
                  value={trainingDialog.item?.description || ''}
                  onChange={(e) =>
                    setTrainingDialog((p) => ({
                      ...p,
                      item: { ...p.item!, description: e.target.value },
                    }))
                  }
                />
              </div>

              <div className="flex items-center justify-between pt-2 border-t">
                <div>
                  <Label>Kunci dengan Password</Label>
                  <p className="text-xs text-muted-foreground">Hanya yang memiliki kode yang bisa buka</p>
                </div>
                <Switch
                  checked={Boolean(trainingDialog.item?.is_locked)}
                  onCheckedChange={(val) =>
                    setTrainingDialog((p) => ({
                      ...p,
                      item: { ...p.item!, is_locked: val },
                    }))
                  }
                />
              </div>

              {trainingDialog.item?.is_locked && (
                <div className="space-y-1.5">
                  <Label htmlFor="tr_pass">Password Akses</Label>
                  <Input
                    id="tr_pass"
                    placeholder="Masukkan kata sandi..."
                    value={trainingDialog.item?.password || ''}
                    onChange={(e) =>
                      setTrainingDialog((p) => ({
                        ...p,
                        item: { ...p.item!, password: e.target.value },
                      }))
                    }
                  />
                </div>
              )}
            </div>

            <DialogFooter className="gap-2 sm:gap-0">
              <Button variant="outline" onClick={() => setTrainingDialog({ open: false, item: null })}>
                Batal
              </Button>
              <Button onClick={saveTraining}>Simpan Materi</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* ======================================================== */}
        {/* CONFIRMATION ALERTS                                      */}
        {/* ======================================================== */}
        {/* Delete Gallery Photo */}
        <AlertDialog open={!!deleteGallery} onOpenChange={(o) => !o && setDeleteGallery(null)}>
          <AlertDialogContent className="rounded-2xl">
            <AlertDialogHeader>
              <AlertDialogTitle>Hapus Foto Dokumentasi?</AlertDialogTitle>
              <AlertDialogDescription>
                Foto <strong>"{deleteGallery?.title}"</strong> akan dihapus permanen dari galeri dokumentasi kegiatan.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Batal</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => deleteGallery && deleteGalleryMutation.mutate(deleteGallery.id)}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                Hapus
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Delete Workshop Program */}
        <AlertDialog open={!!deleteWs} onOpenChange={(o) => !o && setDeleteWs(null)}>
          <AlertDialogContent className="rounded-2xl">
            <AlertDialogHeader>
              <AlertDialogTitle>Hapus Program Workshop?</AlertDialogTitle>
              <AlertDialogDescription>
                Program workshop <strong>"{deleteWs?.title}"</strong> akan dihapus permanen.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Batal</AlertDialogCancel>
              <AlertDialogAction
                onClick={() =>
                  deleteWs &&
                  removeWorkshop.mutate(deleteWs.id, {
                    onSuccess: () => {
                      toast.success('Workshop berhasil dihapus!');
                      setDeleteWs(null);
                    },
                  })
                }
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                Hapus
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Delete Training Item */}
        <AlertDialog open={!!deleteTraining} onOpenChange={(o) => !o && setDeleteTraining(null)}>
          <AlertDialogContent className="rounded-2xl">
            <AlertDialogHeader>
              <AlertDialogTitle>Hapus Materi Pelatihan?</AlertDialogTitle>
              <AlertDialogDescription>
                Materi <strong>"{deleteTraining?.title}"</strong> akan dihapus.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Batal</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => deleteTraining && deleteTrainingMutation.mutate(deleteTraining.id)}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                Hapus
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </AdminLayout>
  );
}
