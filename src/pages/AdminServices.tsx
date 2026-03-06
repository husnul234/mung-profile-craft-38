import React, { useState, useEffect } from 'react';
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { toast } from 'sonner';
import { Plus, Edit, Trash2, ChevronUp, ChevronDown, Image, ExternalLink } from 'lucide-react';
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

  const ctaItems = services?.filter(s => s.type === 'cta') || [];
  const serviceItems = services?.filter(s => s.type === 'service') || [];
  const jasaItems = services?.filter(s => s.type === 'jasa') || [];

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const uploadImage = async (file: File): Promise<string> => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${crypto.randomUUID()}.${fileExt}`;
    const { error } = await supabase.storage
      .from('resource-images')
      .upload(fileName, file);
    if (error) throw error;
    const { data: urlData } = supabase.storage.from('resource-images').getPublicUrl(fileName);
    return urlData.publicUrl;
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
    onError: (error) => toast.error(`Gagal menambahkan: ${error.message}`),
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
    onError: (error) => toast.error(`Gagal memperbarui: ${error.message}`),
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
    onError: (error) => toast.error(`Gagal menghapus: ${error.message}`),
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
  });

  const resetForm = () => {
    reset({ type: 'service', order_index: 0 });
    setEditingItem(null);
    setIsDialogOpen(false);
    setImageFile(null);
    setImagePreview(null);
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

  const renderItemCard = (item: ServiceItem, items: ServiceItem[], index: number) => (
    <div key={item.id} className="flex flex-col md:flex-row md:items-center gap-3 p-4 bg-card border rounded-lg">
      <div className="flex items-center gap-3 flex-1 min-w-0">
        {item.image_url ? (
          <img src={item.image_url} alt={item.title} className="w-16 h-12 object-cover rounded" />
        ) : (
          <div className="w-16 h-12 bg-muted rounded flex items-center justify-center">
            <Image className="w-6 h-6 text-muted-foreground" />
          </div>
        )}
        <div className="min-w-0 flex-1">
          <p className="font-medium truncate">{item.title}</p>
          <p className="text-sm text-muted-foreground truncate">{item.description}</p>
          {item.link && (
            <a href={item.link} target="_blank" rel="noopener noreferrer" className="text-xs text-primary flex items-center gap-1 mt-1">
              <ExternalLink className="w-3 h-3" />
              <span className="truncate">{item.link}</span>
            </a>
          )}
        </div>
      </div>
      <div className="flex items-center gap-2 justify-end">
        <Button variant="ghost" size="icon" onClick={() => handleMoveUp(item, items, index)} disabled={index === 0}>
          <ChevronUp className="w-4 h-4" />
        </Button>
        <Button variant="ghost" size="icon" onClick={() => handleMoveDown(item, items, index)} disabled={index === items.length - 1}>
          <ChevronDown className="w-4 h-4" />
        </Button>
        <Button variant="ghost" size="icon" onClick={() => handleEdit(item)}>
          <Edit className="w-4 h-4" />
        </Button>
        <Button variant="ghost" size="icon" onClick={() => setDeleteItem(item)}>
          <Trash2 className="w-4 h-4 text-destructive" />
        </Button>
      </div>
    </div>
  );

  if (isLoading) {
    return (
      <AdminLayout title="Services & CTA">
        <div className="space-y-4">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-20 w-full" />)}
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="Services & CTA">
      <div className="space-y-8">
        {/* CTA Section */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">CTA Cards (Vibe Coding, dll)</h2>
            <Button onClick={() => handleAdd('cta')} size="sm">
              <Plus className="w-4 h-4 mr-1" /> Tambah CTA
            </Button>
          </div>
          <div className="space-y-3">
            {ctaItems.length === 0 ? (
              <p className="text-muted-foreground text-sm">Belum ada CTA.</p>
            ) : (
              ctaItems.map((item, index) => renderItemCard(item, ctaItems, index))
            )}
          </div>
        </div>

        {/* Service Section */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Service Cards (Private AI, Grup, dll)</h2>
            <Button onClick={() => handleAdd('service')} size="sm">
              <Plus className="w-4 h-4 mr-1" /> Tambah Service
            </Button>
          </div>
          <div className="space-y-3">
            {serviceItems.length === 0 ? (
              <p className="text-muted-foreground text-sm">Belum ada service.</p>
            ) : (
              serviceItems.map((item, index) => renderItemCard(item, serviceItems, index))
            )}
          </div>
        </div>

        {/* Jasa Section */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Jasa & Layanan (Website, Aplikasi, Asisten AI, dll)</h2>
            <Button onClick={() => handleAdd('jasa')} size="sm">
              <Plus className="w-4 h-4 mr-1" /> Tambah Jasa
            </Button>
          </div>
          <div className="space-y-3">
            {jasaItems.length === 0 ? (
              <p className="text-muted-foreground text-sm">Belum ada jasa. Klik tombol di atas untuk menambahkan.</p>
            ) : (
              jasaItems.map((item, index) => renderItemCard(item, jasaItems, index))
            )}
          </div>
        </div>
      </div>

      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={(open) => { if (!open) resetForm(); else setIsDialogOpen(true); }}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingItem ? 'Edit Item' : 'Tambah Item Baru'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <Label htmlFor="title">Judul *</Label>
              <Input id="title" {...register('title')} placeholder="Nama layanan" />
              {errors.title && <p className="text-sm text-destructive mt-1">{errors.title.message}</p>}
            </div>

            <div>
              <Label htmlFor="description">Deskripsi</Label>
              <Textarea id="description" {...register('description')} placeholder="Deskripsi singkat" rows={2} />
            </div>

            <div>
              <Label>Thumbnail</Label>
              <div className="space-y-2">
                {imagePreview && (
                  <img src={imagePreview} alt="Preview" className="w-full h-32 object-cover rounded-lg" />
                )}
                <Input type="file" accept="image/*" onChange={handleImageChange} />
                <p className="text-xs text-muted-foreground">Atau masukkan URL gambar:</p>
                <Input {...register('image_url')} placeholder="https://example.com/image.jpg" />
              </div>
            </div>

            <div>
              <Label htmlFor="link">Link URL</Label>
              <Input id="link" {...register('link')} placeholder="https://..." />
              {errors.link && <p className="text-sm text-destructive mt-1">{errors.link.message}</p>}
            </div>

            <div>
              <Label htmlFor="icon">Icon</Label>
              <Select onValueChange={(val) => setValue('icon', val)} defaultValue={editingItem?.icon || ''}>
                <SelectTrigger>
                  <SelectValue placeholder="Pilih icon" />
                </SelectTrigger>
                <SelectContent>
                  {ICON_OPTIONS.map(opt => (
                    <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Tipe</Label>
            <Select onValueChange={(val) => setValue('type', val as 'cta' | 'service' | 'jasa')} value={typeValue}>
                <SelectTrigger>
                  <SelectValue placeholder="Pilih tipe" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cta">CTA (Full Width)</SelectItem>
                  <SelectItem value="service">Service (Half Width)</SelectItem>
                  <SelectItem value="jasa">Jasa & Layanan</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-2 pt-4">
              <Button type="button" variant="outline" onClick={resetForm} className="flex-1">Batal</Button>
              <Button type="submit" className="flex-1" disabled={createMutation.isPending || updateMutation.isPending}>
                {editingItem ? 'Simpan' : 'Tambah'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteItem} onOpenChange={() => setDeleteItem(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Item?</AlertDialogTitle>
            <AlertDialogDescription>
              Anda yakin ingin menghapus "{deleteItem?.title}"? Aksi ini tidak dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction onClick={() => deleteItem && deleteMutation.mutate(deleteItem.id)}>
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AdminLayout>
  );
};

export default AdminServices;
