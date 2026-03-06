import { useState } from 'react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { useWorkshopItems } from '@/hooks/useWorkshopItems';
import { useWorkshops, useWorkshopMutations, type Workshop } from '@/hooks/useWorkshops';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { ArrowUp, ArrowDown, Plus, Pencil, Trash2 } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';

const workshopSchema = z.object({
  title: z.string().trim().min(1, 'Title wajib diisi').max(200, 'Title maksimal 200 karakter'),
  description: z.string().trim().optional(),
  type: z.enum(['training', 'gallery'], { required_error: 'Type wajib dipilih' }),
  url: z.string().trim().url('URL harus valid').max(500, 'URL maksimal 500 karakter').optional().or(z.literal('')),
  image_url: z.string().trim().url('Image URL harus valid').max(500, 'Image URL maksimal 500 karakter').optional().or(z.literal('')),
  password: z.string().trim().max(100, 'Password maksimal 100 karakter').optional().or(z.literal('')),
  is_locked: z.boolean().default(false),
  order_index: z.coerce.number().int().min(0, 'Order harus bilangan positif').default(0),
});

type WorkshopFormData = z.infer<typeof workshopSchema>;

interface WorkshopItem {
  id: string;
  title: string;
  description?: string;
  type: string;
  url?: string;
  image_url?: string;
  password?: string;
  is_locked: boolean;
  order_index: number;
}

const AdminWorkshops = () => {
  const { data: trainings } = useWorkshopItems('training');
  const { data: gallery } = useWorkshopItems('gallery');
  const { data: workshops } = useWorkshops();
  const { create: createWorkshop, update: updateWorkshop, remove: removeWorkshop } = useWorkshopMutations();
  const queryClient = useQueryClient();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<WorkshopItem | null>(null);
  const [deleteItem, setDeleteItem] = useState<WorkshopItem | null>(null);
  const [selectedType, setSelectedType] = useState<'training' | 'gallery'>('training');

  // Workshop program dialog
  const [wsDialog, setWsDialog] = useState<{ open: boolean; workshop: Partial<Workshop> | null }>({ open: false, workshop: null });
  const [deleteWs, setDeleteWs] = useState<Workshop | null>(null);

  const openNewWs = () => setWsDialog({ open: true, workshop: { title: '', description: '', image_url: '', link: '', button_text: '', order_index: workshops?.length || 0, is_active: true } });
  const openEditWs = (w: Workshop) => setWsDialog({ open: true, workshop: { ...w } });

  const saveWs = () => {
    if (!wsDialog.workshop?.title) return;
    if (wsDialog.workshop.id) {
      updateWorkshop.mutate(wsDialog.workshop as Workshop, {
        onSuccess: () => { toast.success('Workshop berhasil diupdate!'); setWsDialog({ open: false, workshop: null }); },
        onError: (e: any) => toast.error(e.message),
      });
    } else {
      createWorkshop.mutate(wsDialog.workshop as any, {
        onSuccess: () => { toast.success('Workshop berhasil ditambahkan!'); setWsDialog({ open: false, workshop: null }); },
        onError: (e: any) => toast.error(e.message),
      });
    }
  };

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm<WorkshopFormData>({
    resolver: zodResolver(workshopSchema),
    defaultValues: { title: '', description: '', type: 'training', url: '', image_url: '', password: '', is_locked: false, order_index: 0 },
  });

  const createMutation = useMutation({
    mutationFn: async (formData: WorkshopFormData) => {
      const { error } = await supabase.from('workshop_items').insert([{
        title: formData.title, description: formData.description || null, type: formData.type,
        url: formData.url || null, image_url: formData.image_url || null, password: formData.password || null,
        is_locked: formData.is_locked, order_index: formData.order_index, is_active: true,
      }]);
      if (error) throw error;
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['workshop-items'] }); toast.success('Item berhasil ditambahkan!'); setIsDialogOpen(false); reset(); },
    onError: (error: any) => toast.error(`Gagal menambahkan: ${error.message}`),
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, formData }: { id: string; formData: WorkshopFormData }) => {
      const { error } = await supabase.from('workshop_items').update({
        title: formData.title, description: formData.description || null, type: formData.type,
        url: formData.url || null, image_url: formData.image_url || null, password: formData.password || null,
        is_locked: formData.is_locked, order_index: formData.order_index,
      }).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['workshop-items'] }); toast.success('Item berhasil diupdate!'); setIsDialogOpen(false); setEditingItem(null); reset(); },
    onError: (error: any) => toast.error(`Gagal mengupdate: ${error.message}`),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('workshop_items').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['workshop-items'] }); toast.success('Item berhasil dihapus!'); setDeleteItem(null); },
    onError: (error: any) => toast.error(`Gagal menghapus: ${error.message}`),
  });

  const reorderMutation = useMutation({
    mutationFn: async ({ id, newOrder }: { id: string; newOrder: number }) => {
      const { error } = await supabase.from('workshop_items').update({ order_index: newOrder }).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['workshop-items'] }); toast.success('Urutan berhasil diubah!'); },
    onError: (error: any) => toast.error(`Gagal mengubah urutan: ${error.message}`),
  });

  const handleAdd = () => {
    setEditingItem(null);
    reset({ title: '', description: '', type: selectedType, url: '', image_url: '', password: '', is_locked: false, order_index: 0 });
    setIsDialogOpen(true);
  };

  const handleEdit = (item: WorkshopItem) => {
    setEditingItem(item);
    reset({ title: item.title, description: item.description || '', type: item.type as 'training' | 'gallery', url: item.url || '', image_url: item.image_url || '', password: item.password || '', is_locked: item.is_locked, order_index: item.order_index });
    setValue('type', item.type as 'training' | 'gallery');
    setIsDialogOpen(true);
  };

  const handleDelete = () => { if (deleteItem) deleteMutation.mutate(deleteItem.id); };

  const onSubmit = (data: WorkshopFormData) => {
    if (editingItem) updateMutation.mutate({ id: editingItem.id, formData: data });
    else createMutation.mutate(data);
  };

  const handleMoveUp = (items: WorkshopItem[] | undefined, item: WorkshopItem, index: number) => {
    if (index === 0 || !items) return;
    const prevItem = items[index - 1];
    reorderMutation.mutate({ id: item.id, newOrder: prevItem.order_index });
    reorderMutation.mutate({ id: prevItem.id, newOrder: item.order_index });
  };

  const handleMoveDown = (items: WorkshopItem[] | undefined, item: WorkshopItem, index: number) => {
    if (!items || index === items.length - 1) return;
    const nextItem = items[index + 1];
    reorderMutation.mutate({ id: item.id, newOrder: nextItem.order_index });
    reorderMutation.mutate({ id: nextItem.id, newOrder: item.order_index });
  };

  return (
    <AdminLayout title="Workshop & Kelas">
      <div className="space-y-6">
        {/* Workshop Programs (multiple) */}
        <div className="border rounded-lg p-4 bg-card">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-lg font-semibold">Program Workshop</h2>
              <p className="text-sm text-muted-foreground">Kelola program workshop yang tampil di halaman utama.</p>
            </div>
            <Button size="sm" onClick={openNewWs}><Plus className="w-4 h-4 mr-1" /> Tambah</Button>
          </div>
          {workshops && workshops.length > 0 ? (
            <div className="space-y-2">
              {workshops.map(w => (
                <div key={w.id} className="flex items-center justify-between gap-2 p-3 border rounded-lg">
                  <div className="flex items-center gap-3 min-w-0">
                    {w.image_url && <img src={w.image_url} alt="" className="w-12 h-8 object-cover rounded" />}
                    <div className="min-w-0">
                      <p className="font-medium text-sm truncate">{w.title}</p>
                      {w.description && <p className="text-xs text-muted-foreground truncate">{w.description}</p>}
                    </div>
                    {!w.is_active && <Badge variant="secondary" className="text-[10px]">Nonaktif</Badge>}
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEditWs(w)}><Pencil className="w-3 h-3" /></Button>
                    <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => setDeleteWs(w)}><Trash2 className="w-3 h-3" /></Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-4">Belum ada program workshop. Klik "Tambah" untuk mulai.</p>
          )}
        </div>

        {/* Training Items */}
        <div>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold">Training Items</h2>
            <Button onClick={() => { setSelectedType('training'); handleAdd(); }}><Plus className="w-4 h-4 mr-2" />Tambah Training</Button>
          </div>
          <ul className="space-y-3">
            {trainings?.map((item, index) => (
              <li key={item.id} className="border rounded-lg p-3 md:p-4 flex flex-col md:flex-row md:justify-between md:items-start gap-3">
                <div className="w-full md:flex-1">
                  <p className="font-semibold text-sm md:text-base break-words">{item.title}</p>
                  {item.description && <p className="text-sm text-muted-foreground mt-1 break-words">{item.description}</p>}
                  <p className="text-xs text-muted-foreground mt-1">Order: {item.order_index} {item.is_locked && '• 🔒 Locked'}</p>
                </div>
                <div className="w-full md:w-auto flex justify-end gap-2 flex-wrap">
                  <Button variant="outline" size="sm" onClick={() => handleMoveUp(trainings as WorkshopItem[], item as WorkshopItem, index)} disabled={index === 0 || reorderMutation.isPending} className="h-8 px-2 md:px-3"><ArrowUp className="w-4 h-4" /></Button>
                  <Button variant="outline" size="sm" onClick={() => handleMoveDown(trainings as WorkshopItem[], item as WorkshopItem, index)} disabled={!trainings || index === trainings.length - 1 || reorderMutation.isPending} className="h-8 px-2 md:px-3"><ArrowDown className="w-4 h-4" /></Button>
                  <Button variant="outline" size="sm" onClick={() => handleEdit(item as WorkshopItem)} className="h-8 px-2 md:px-3"><Pencil className="w-4 h-4" /></Button>
                  <Button variant="destructive" size="sm" onClick={() => setDeleteItem(item as WorkshopItem)} className="h-8 px-2 md:px-3"><Trash2 className="w-4 h-4" /></Button>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Gallery Items */}
        <div>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold">Gallery Items</h2>
            <Button onClick={() => { setSelectedType('gallery'); handleAdd(); }}><Plus className="w-4 h-4 mr-2" />Tambah Gallery</Button>
          </div>
          <ul className="space-y-3">
            {gallery?.map((item, index) => (
              <li key={item.id} className="border rounded-lg p-3 md:p-4 flex flex-col md:flex-row md:justify-between md:items-start gap-3">
                <div className="w-full md:flex-1">
                  <p className="font-semibold text-sm md:text-base break-words">{item.title}</p>
                  {item.url && <p className="text-xs text-muted-foreground break-all mt-1">{item.url}</p>}
                  <p className="text-xs text-muted-foreground mt-1">Order: {item.order_index}</p>
                </div>
                <div className="w-full md:w-auto flex justify-end gap-2 flex-wrap">
                  <Button variant="outline" size="sm" onClick={() => handleMoveUp(gallery as WorkshopItem[], item as WorkshopItem, index)} disabled={index === 0 || reorderMutation.isPending} className="h-8 px-2 md:px-3"><ArrowUp className="w-4 h-4" /></Button>
                  <Button variant="outline" size="sm" onClick={() => handleMoveDown(gallery as WorkshopItem[], item as WorkshopItem, index)} disabled={!gallery || index === gallery.length - 1 || reorderMutation.isPending} className="h-8 px-2 md:px-3"><ArrowDown className="w-4 h-4" /></Button>
                  <Button variant="outline" size="sm" onClick={() => handleEdit(item as WorkshopItem)} className="h-8 px-2 md:px-3"><Pencil className="w-4 h-4" /></Button>
                  <Button variant="destructive" size="sm" onClick={() => setDeleteItem(item as WorkshopItem)} className="h-8 px-2 md:px-3"><Trash2 className="w-4 h-4" /></Button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Workshop Item Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingItem ? 'Edit Item' : 'Tambah Item'}</DialogTitle>
            <DialogDescription>{editingItem ? 'Update informasi item.' : 'Tambahkan item baru.'}</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div><Label htmlFor="title">Title *</Label><Input id="title" {...register('title')} />{errors.title && <p className="text-sm text-destructive mt-1">{errors.title.message}</p>}</div>
            <div><Label htmlFor="type">Type *</Label>
              <Select value={selectedType} onValueChange={(v) => { setSelectedType(v as 'training' | 'gallery'); setValue('type', v as 'training' | 'gallery'); }}>
                <SelectTrigger><SelectValue placeholder="Pilih type" /></SelectTrigger>
                <SelectContent><SelectItem value="training">Training</SelectItem><SelectItem value="gallery">Gallery</SelectItem></SelectContent>
              </Select>
            </div>
            <div><Label htmlFor="description">Description</Label><Textarea id="description" {...register('description')} rows={3} />{errors.description && <p className="text-sm text-destructive mt-1">{errors.description.message}</p>}</div>
            <div><Label htmlFor="url">URL</Label><Input id="url" {...register('url')} placeholder="https://..." />{errors.url && <p className="text-sm text-destructive mt-1">{errors.url.message}</p>}</div>
            <div><Label htmlFor="image_url">Image URL</Label><Input id="image_url" {...register('image_url')} placeholder="https://..." />{errors.image_url && <p className="text-sm text-destructive mt-1">{errors.image_url.message}</p>}</div>
            <div><Label htmlFor="password">Password</Label><Input id="password" {...register('password')} />{errors.password && <p className="text-sm text-destructive mt-1">{errors.password.message}</p>}</div>
            <div className="flex items-center gap-2"><input type="checkbox" id="is_locked" {...register('is_locked')} className="rounded" /><Label htmlFor="is_locked">Locked</Label></div>
            <div><Label htmlFor="order_index">Order</Label><Input id="order_index" type="number" {...register('order_index')} />{errors.order_index && <p className="text-sm text-destructive mt-1">{errors.order_index.message}</p>}</div>
            <DialogFooter><Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>{editingItem ? 'Update' : 'Tambah'}</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Workshop Item Delete Dialog */}
      <AlertDialog open={!!deleteItem} onOpenChange={(o) => { if (!o) setDeleteItem(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Hapus Item</AlertDialogTitle><AlertDialogDescription>Apakah Anda yakin ingin menghapus "{deleteItem?.title}"?</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Batal</AlertDialogCancel><AlertDialogAction onClick={handleDelete} disabled={deleteMutation.isPending}>Hapus</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Workshop Program Dialog */}
      <Dialog open={wsDialog.open} onOpenChange={(o) => { if (!o) setWsDialog({ open: false, workshop: null }); }}>
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{wsDialog.workshop?.id ? 'Edit' : 'Tambah'} Program Workshop</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label>Judul *</Label><Input value={wsDialog.workshop?.title || ''} onChange={e => setWsDialog(p => ({ ...p, workshop: { ...p.workshop!, title: e.target.value } }))} /></div>
            <div><Label>Deskripsi</Label><Textarea value={wsDialog.workshop?.description || ''} onChange={e => setWsDialog(p => ({ ...p, workshop: { ...p.workshop!, description: e.target.value } }))} rows={3} /></div>
            <div><Label>URL Gambar</Label><Input value={wsDialog.workshop?.image_url || ''} onChange={e => setWsDialog(p => ({ ...p, workshop: { ...p.workshop!, image_url: e.target.value } }))} placeholder="https://..." />
              {wsDialog.workshop?.image_url && <img src={wsDialog.workshop.image_url} alt="Preview" className="mt-2 w-full max-h-32 object-cover rounded" />}
            </div>
            <div><Label>Link URL (opsional)</Label><Input value={wsDialog.workshop?.link || ''} onChange={e => setWsDialog(p => ({ ...p, workshop: { ...p.workshop!, link: e.target.value } }))} placeholder="https://example.com/daftar" /></div>
            <div><Label>Teks Tombol</Label><Input value={wsDialog.workshop?.button_text || ''} onChange={e => setWsDialog(p => ({ ...p, workshop: { ...p.workshop!, button_text: e.target.value } }))} placeholder="Selengkapnya" />
              <p className="text-xs text-muted-foreground mt-1">Default: "Selengkapnya"</p>
            </div>
            <div><Label>Urutan</Label><Input type="number" value={wsDialog.workshop?.order_index ?? 0} onChange={e => setWsDialog(p => ({ ...p, workshop: { ...p.workshop!, order_index: parseInt(e.target.value) || 0 } }))} /></div>
            <div className="flex items-center gap-2"><Switch checked={wsDialog.workshop?.is_active !== false} onCheckedChange={v => setWsDialog(p => ({ ...p, workshop: { ...p.workshop!, is_active: v } }))} /><Label>Aktif</Label></div>
          </div>
          <DialogFooter><Button onClick={saveWs} disabled={createWorkshop.isPending || updateWorkshop.isPending}>Simpan</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Workshop Program Delete */}
      <AlertDialog open={!!deleteWs} onOpenChange={(o) => { if (!o) setDeleteWs(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Hapus Workshop?</AlertDialogTitle><AlertDialogDescription>Workshop "{deleteWs?.title}" akan dihapus permanen.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Batal</AlertDialogCancel><AlertDialogAction onClick={() => { if (deleteWs) removeWorkshop.mutate(deleteWs.id, { onSuccess: () => { toast.success('Workshop dihapus!'); setDeleteWs(null); } }); }}>Hapus</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AdminLayout>
  );
};

export default AdminWorkshops;
