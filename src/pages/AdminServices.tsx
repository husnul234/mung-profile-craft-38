import React, { useState, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { toast } from 'sonner';
import { Plus, Pencil, Trash2, ArrowUp, ArrowDown, Image, ExternalLink, Zap, Search, X, Eye, Loader2, Sparkles } from 'lucide-react';
import { ServiceItem } from '@/hooks/useServices';
import { Skeleton } from '@/components/ui/skeleton';

const serviceSchema = z.object({
  title: z.string().min(1, 'Judul wajib diisi'),
  description: z.string().optional(),
  image_url: z.string().optional(),
  link: z.string().url('URL tidak valid').optional().or(z.literal('')),
  icon: z.string().optional(),
  type: z.enum(['cta', 'service', 'jasa']),
  order_index: z.number().default(0),
});

type ServiceFormData = z.infer<typeof serviceSchema>;

const ICON_OPTIONS = [
  { value: 'Sparkles', label: '✨ Sparkles' },
  { value: 'Bot', label: '🤖 Bot' },
  { value: 'Users', label: '👥 Users' },
  { value: 'Video', label: '🎬 Video' },
  { value: 'Zap', label: '⚡ Zap' },
  { value: 'Star', label: '⭐ Star' },
  { value: 'Heart', label: '❤️ Heart' },
  { value: 'MessageCircle', label: '💬 Message' },
];

const AdminServices = () => {
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ServiceItem | null>(null);
  const [deleteItem, setDeleteItem] = useState<ServiceItem | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  // Search state
  const [searchQuery, setSearchQuery] = useState('');

  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm<ServiceFormData>({
    resolver: zodResolver(serviceSchema),
    defaultValues: { type: 'service', order_index: 0 }
  });

  const typeValue = watch('type');

  const { data: services, isLoading } = useQuery({
    queryKey: ['service-items-admin'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('service_items')
        .select('*')
        .order('order_index', { ascending: true });
      if (error) throw error;
      return data as ServiceItem[];
    },
  });

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const uploadImage = async (file: File): Promise<string> => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
    const filePath = `services/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('resource-images')
      .upload(filePath, file);

    if (uploadError) {
      throw uploadError;
    }

    const { data } = supabase.storage
      .from('resource-images')
      .getPublicUrl(filePath);

    return data.publicUrl;
  };

  const createMutation = useMutation({
    mutationFn: async (data: ServiceFormData) => {
      let imageUrl = data.image_url;
      if (imageFile) {
        imageUrl = await uploadImage(imageFile);
      }
      const insertData = {
        title: data.title,
        description: data.description || null,
        image_url: imageUrl || null,
        link: data.link || null,
        icon: data.icon || null,
        type: data.type,
        order_index: data.order_index,
      };
      const { error } = await supabase.from('service_items').insert(insertData);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['service-items-admin'] });
      queryClient.invalidateQueries({ queryKey: ['service-items'] });
      toast.success('Item berhasil ditambahkan');
      resetForm();
    },
    onError: (error: any) => toast.error(`Gagal menambahkan: ${error.message}`),
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: ServiceFormData }) => {
      let imageUrl = data.image_url;
      if (imageFile) {
        imageUrl = await uploadImage(imageFile);
      }
      const updateData = {
        title: data.title,
        description: data.description || null,
        image_url: imageUrl || null,
        link: data.link || null,
        icon: data.icon || null,
        type: data.type,
        order_index: data.order_index,
      };
      const { error } = await supabase.from('service_items').update(updateData).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['service-items-admin'] });
      queryClient.invalidateQueries({ queryKey: ['service-items'] });
      toast.success('Item berhasil diperbarui');
      resetForm();
    },
    onError: (error: any) => toast.error(`Gagal memperbarui: ${error.message}`),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('service_items').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['service-items-admin'] });
      queryClient.invalidateQueries({ queryKey: ['service-items'] });
      toast.success('Item berhasil dihapus');
      setDeleteItem(null);
    },
    onError: (error: any) => toast.error(`Gagal menghapus: ${error.message}`),
  });

  const reorderMutation = useMutation({
    mutationFn: async ({ id, newIndex }: { id: string; newIndex: number }) => {
      const { error } = await supabase.from('service_items').update({ order_index: newIndex }).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['service-items-admin'] });
      queryClient.invalidateQueries({ queryKey: ['service-items'] });
    },
    onError: (error: any) => toast.error(`Gagal mengubah urutan: ${error.message}`),
  });

  const resetForm = () => {
    reset({ type: 'service', order_index: 0 });
    setEditingItem(null);
    setIsDialogOpen(false);
    setImageFile(null);
    setImagePreview(null);
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    setImagePreview(null);
    setValue('image_url', '');
  };

  const handleEdit = (item: ServiceItem) => {
    setEditingItem(item);
    setValue('title', item.title);
    setValue('description', item.description || '');
    setValue('image_url', item.image_url || '');
    setValue('link', item.link || '');
    setValue('icon', item.icon || '');
    setValue('type', item.type);
    setValue('order_index', item.order_index);
    setImagePreview(item.image_url || null);
    setIsDialogOpen(true);
  };

  const handleAdd = (type: 'cta' | 'service' | 'jasa') => {
    resetForm();
    setValue('type', type);
    setIsDialogOpen(true);
  };

  const onSubmit = (data: ServiceFormData) => {
    if (editingItem) {
      updateMutation.mutate({ id: editingItem.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleMoveUp = (item: ServiceItem, items: ServiceItem[], index: number) => {
    if (index === 0) return;
    const prevItem = items[index - 1];
    reorderMutation.mutate({ id: item.id, newIndex: prevItem.order_index });
    reorderMutation.mutate({ id: prevItem.id, newIndex: item.order_index });
  };

  const handleMoveDown = (item: ServiceItem, items: ServiceItem[], index: number) => {
    if (index === items.length - 1) return;
    const nextItem = items[index + 1];
    reorderMutation.mutate({ id: item.id, newIndex: nextItem.order_index });
    reorderMutation.mutate({ id: nextItem.id, newIndex: item.order_index });
  };

  // Filtered by search
  const filterList = (list: ServiceItem[]) => {
    if (!searchQuery.trim()) return list;
    const q = searchQuery.toLowerCase();
    return list.filter(item => {
      const matchTitle = item.title.toLowerCase().includes(q);
      const matchDesc = (item.description || '').toLowerCase().includes(q);
      const matchLink = (item.link || '').toLowerCase().includes(q);
      return matchTitle || matchDesc || matchLink;
    });
  };

  const ctaItems = filterList(services?.filter(s => s.type === 'cta') || []);
  const serviceItems = filterList(services?.filter(s => s.type === 'service') || []);
  const jasaItems = filterList(services?.filter(s => s.type === 'jasa') || []);

  const totalCount = (services?.length || 0);

  const renderItemCard = (item: ServiceItem, items: ServiceItem[], index: number) => (
    <div
      key={item.id}
      className="bg-card border rounded-xl p-4 md:p-5 transition-all hover:border-primary/40 hover:shadow-sm flex flex-col md:flex-row md:items-start justify-between gap-4"
    >
      <div className="flex items-start gap-3.5 flex-1 min-w-0">
        {item.image_url ? (
          <div className="w-14 h-14 md:w-16 md:h-16 rounded-lg overflow-hidden border bg-muted shrink-0">
            <img src={item.image_url} alt={item.title} className="w-full h-full object-cover" />
          </div>
        ) : (
          <div className="w-12 h-12 md:w-14 md:h-14 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0 text-primary">
            <Image className="w-5 h-5 text-primary" />
          </div>
        )}

        <div className="space-y-1.5 flex-1 min-w-0">
          <div className="space-y-0.5">
            <h3 className="font-semibold text-base text-foreground break-words">{item.title}</h3>
            {item.description && (
              <p className="text-xs md:text-sm text-muted-foreground line-clamp-2 leading-relaxed">
                {item.description}
              </p>
            )}
            {item.link && (
              <a
                href={item.link}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-muted-foreground hover:text-primary break-all inline-flex items-center gap-1 transition-colors pt-0.5"
              >
                {item.link} <ExternalLink className="w-3 h-3 shrink-0" />
              </a>
            )}
          </div>

          <div className="flex items-center gap-2 pt-1 flex-wrap">
            <Badge variant="secondary" className="text-[10px] uppercase font-medium">
              {item.type}
            </Badge>
            {item.image_url ? (
              <Badge className="bg-purple-600/90 hover:bg-purple-600 text-white text-[10px] gap-1">
                🖼️ Full Card
              </Badge>
            ) : (
              <Badge variant="outline" className="text-muted-foreground text-[10px] gap-1">
                ⚡ Minimalis
              </Badge>
            )}
            {item.icon && (
              <span className="text-xs text-muted-foreground bg-muted px-1.5 py-0.5 rounded">
                Icon: {item.icon}
              </span>
            )}
            <span className="text-[10px] text-muted-foreground/70 bg-muted/60 px-1.5 py-0.5 rounded">
              Urutan: {item.order_index}
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0 self-end md:self-start pt-2 md:pt-0 border-t md:border-t-0 w-full md:w-auto justify-end">
        <Button
          variant="outline"
          size="icon"
          className="h-8 w-8 shrink-0"
          onClick={() => handleMoveUp(item, items, index)}
          disabled={index === 0 || reorderMutation.isPending}
          title="Geser ke Atas"
        >
          <ArrowUp className="w-3.5 h-3.5" />
        </Button>
        <Button
          variant="outline"
          size="icon"
          className="h-8 w-8 shrink-0"
          onClick={() => handleMoveDown(item, items, index)}
          disabled={index === items.length - 1 || reorderMutation.isPending}
          title="Geser ke Bawah"
        >
          <ArrowDown className="w-3.5 h-3.5" />
        </Button>

        {item.link && (
          <Button
            size="sm"
            variant="outline"
            className="h-8 text-xs gap-1"
            onClick={() => window.open(item.link, '_blank')}
            title="Buka Tautan"
          >
            <Eye className="w-3.5 h-3.5" /> Buka
          </Button>
        )}

        <Button
          size="sm"
          variant="outline"
          className="h-8 text-xs gap-1"
          onClick={() => handleEdit(item)}
          title="Edit Item"
        >
          <Pencil className="w-3.5 h-3.5" /> Edit
        </Button>
        <Button
          size="icon"
          variant="ghost"
          className="h-8 w-8 text-destructive hover:bg-destructive/10"
          onClick={() => setDeleteItem(item)}
          title="Hapus Item"
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );

  if (isLoading) {
    return (
      <AdminLayout title="Services & CTA">
        <div className="space-y-4">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-24 w-full rounded-xl" />)}
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="Services & CTA">
      <div className="space-y-8">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-5">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-amber-500/10 text-amber-500">
                <Zap className="w-5 h-5" />
              </div>
              <h1 className="text-xl md:text-2xl font-bold tracking-tight">Services, CTA & Jasa</h1>
              <Badge variant="secondary" className="font-semibold text-xs px-2.5 py-0.5">
                {totalCount} Total Item
              </Badge>
            </div>
            <p className="text-xs md:text-sm text-muted-foreground">
              Kelola kartu aksi (CTA), paket layanan konsultasi, dan portofolio jasa pembuatan web/solusi.
            </p>
          </div>
        </div>

        {/* Toolbar: Search */}
        <div className="bg-card border rounded-xl p-3.5 md:p-4 shadow-sm space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Cari judul kartu, deskripsi, atau link tujuan..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="pl-9 h-9 text-sm"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          {searchQuery && (
            <div className="flex items-center justify-between pt-1 border-t text-xs text-muted-foreground">
              <span>Menemukan {ctaItems.length + serviceItems.length + jasaItems.length} hasil pencarian</span>
              <Button variant="ghost" size="sm" onClick={() => setSearchQuery('')} className="h-6 px-2 text-xs text-primary gap-1">
                <X className="w-3 h-3" /> Reset
              </Button>
            </div>
          )}
        </div>

        {/* Section 1: CTA Cards */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <h2 className="text-base md:text-lg font-semibold leading-snug">CTA Cards (Vibe Coding, Program Unggulan)</h2>
              <Badge variant="secondary" className="text-xs shrink-0">{ctaItems.length}</Badge>
            </div>
            <Button onClick={() => handleAdd('cta')} size="sm" className="gap-1.5 shadow-sm shrink-0">
              <Plus className="w-4 h-4" /> Tambah CTA
            </Button>
          </div>
          <div className="space-y-3">
            {ctaItems.length === 0 ? (
              <div className="border border-dashed rounded-xl p-6 text-center text-xs text-muted-foreground bg-muted/10">
                Belum ada kartu CTA.
              </div>
            ) : (
              ctaItems.map((item, index) => renderItemCard(item, ctaItems, index))
            )}
          </div>
        </div>

        {/* Section 2: Service Cards */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <h2 className="text-base md:text-lg font-semibold leading-snug">Service Cards (Private AI, Mentoring, dll)</h2>
              <Badge variant="secondary" className="text-xs shrink-0">{serviceItems.length}</Badge>
            </div>
            <Button onClick={() => handleAdd('service')} size="sm" className="gap-1.5 shadow-sm shrink-0">
              <Plus className="w-4 h-4" /> Tambah Service
            </Button>
          </div>
          <div className="space-y-3">
            {serviceItems.length === 0 ? (
              <div className="border border-dashed rounded-xl p-6 text-center text-xs text-muted-foreground bg-muted/10">
                Belum ada kartu layanan.
              </div>
            ) : (
              serviceItems.map((item, index) => renderItemCard(item, serviceItems, index))
            )}
          </div>
        </div>

        {/* Section 3: Jasa Section */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <h2 className="text-base md:text-lg font-semibold leading-snug">Jasa & Solusi Pembuatan (Website, AI Tools, Custom Apps)</h2>
              <Badge variant="secondary" className="text-xs shrink-0">{jasaItems.length}</Badge>
            </div>
            <Button onClick={() => handleAdd('jasa')} size="sm" className="gap-1.5 shadow-sm shrink-0">
              <Plus className="w-4 h-4" /> Tambah Jasa
            </Button>
          </div>
          <div className="space-y-3">
            {jasaItems.length === 0 ? (
              <div className="border border-dashed rounded-xl p-6 text-center text-xs text-muted-foreground bg-muted/10">
                Belum ada jasa terdaftar.
              </div>
            ) : (
              jasaItems.map((item, index) => renderItemCard(item, jasaItems, index))
            )}
          </div>
        </div>
      </div>

      {/* Add / Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingItem ? 'Edit Item' : 'Tambah Item Baru'}</DialogTitle>
            <DialogDescription>
              {editingItem ? 'Perbarui informasi layanan atau CTA.' : 'Lengkapi detail item yang ingin ditampilkan di biopage.'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-2">
            <div>
              <Label htmlFor="title">Judul *</Label>
              <Input id="title" {...register('title')} placeholder="Contoh: Private Mentoring AI 1-on-1" />
              {errors.title && <p className="text-xs text-destructive mt-1">{errors.title.message}</p>}
            </div>

            <div>
              <Label htmlFor="description">Deskripsi Ringkas</Label>
              <Textarea id="description" {...register('description')} placeholder="Deskripsi ringkas layanan..." />
            </div>

            <div>
              <Label htmlFor="link">Link Tujuan / CTA</Label>
              <Input id="link" {...register('link')} placeholder="https://wa.me/... atau https://..." />
              {errors.link && <p className="text-xs text-destructive mt-1">{errors.link.message}</p>}
            </div>

            <div>
              <Label>Gambar Cover / Banner (Opsional)</Label>
              <p className="text-[11px] text-muted-foreground mt-0.5 mb-1.5">
                Jika diisi, item tampil sebagai <strong>Full Card (Banner 16:9)</strong> di Beranda. Jika dikosongkan, item tampil sebagai <strong>Kartu Minimalis</strong>.
              </p>
              <Input type="file" accept="image/*" onChange={handleImageChange} className="mt-1 cursor-pointer file:cursor-pointer" />
              {imagePreview && (
                <div className="mt-2 relative w-full h-36 rounded-lg overflow-hidden border group bg-muted/30">
                  <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    className="absolute top-2 right-2 bg-destructive/90 hover:bg-destructive text-destructive-foreground px-2.5 py-1 rounded-md text-xs font-medium flex items-center gap-1 shadow-sm transition-colors"
                    title="Hapus Cover"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Hapus Cover
                  </button>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="icon">Ikon Pilihan</Label>
                <Select value={watch('icon') || ''} onValueChange={(val) => setValue('icon', val)}>
                  <SelectTrigger><SelectValue placeholder="Pilih Ikon" /></SelectTrigger>
                  <SelectContent>
                    {ICON_OPTIONS.map(opt => (
                      <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="type">Tipe Penempatan</Label>
                <Select value={typeValue} onValueChange={(val: any) => setValue('type', val)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cta">CTA Card</SelectItem>
                    <SelectItem value="service">Service Card</SelectItem>
                    <SelectItem value="jasa">Jasa & Solusi</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" onClick={resetForm}>Batal</Button>
              <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
                {(createMutation.isPending || updateMutation.isPending) ? 'Menyimpan...' : (editingItem ? 'Simpan Perubahan' : 'Tambah Item')}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Safe Delete Confirmation */}
      <AlertDialog open={!!deleteItem} onOpenChange={() => setDeleteItem(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Item?</AlertDialogTitle>
            <AlertDialogDescription>
              Apakah Anda yakin ingin menghapus <strong>"{deleteItem?.title}"</strong>? Tindakan ini tidak dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteItem && deleteMutation.mutate(deleteItem.id)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? 'Menghapus...' : 'Hapus Item'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AdminLayout>
  );
};

export default AdminServices;
