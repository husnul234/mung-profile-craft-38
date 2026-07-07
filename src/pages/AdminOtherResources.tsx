import { useState } from 'react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { ArrowUp, ArrowDown, Plus, Pencil, Trash2, ExternalLink, FolderPlus, Check, Lock } from 'lucide-react';
import { useAddToPortfolio } from '@/hooks/useAddToPortfolio';
import { usePortfolioTitles } from '@/hooks/usePortfolioTitles';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useOtherResources, OtherResource } from '@/hooks/useOtherResources';
import { ACCESS_TIER_BADGE_CLASS, ACCESS_TIER_LABELS } from '@/lib/promptAccess';

const schema = z.object({
  title: z.string().trim().min(1, 'Title wajib diisi').max(200),
  description: z.string().trim().optional().or(z.literal('')),
  url: z.string().trim().url('URL harus valid').min(1, 'URL wajib diisi'),
  image_url: z.string().trim().optional().or(z.literal('')),
  order_index: z.coerce.number().int().min(0).default(0),
  access_tier: z.enum(['public', 'free', 'premium', 'vip']).default('public'),
});

type FormData = z.infer<typeof schema>;

export default function AdminOtherResources() {
  const { data: items, isLoading, error } = useOtherResources();
  const queryClient = useQueryClient();
  const addToPortfolio = useAddToPortfolio();
  const { data: portfolioTitles } = usePortfolioTitles();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<OtherResource | null>(null);
  const [deleteItem, setDeleteItem] = useState<OtherResource | null>(null);

  const { register, handleSubmit, reset, control, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { title: '', description: '', url: '', image_url: '', order_index: 0, access_tier: 'public' },
  });

  const createMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const { error } = await supabase.from('other_resources').insert([{
        title: formData.title, description: formData.description || null,
        url: formData.url, image_url: formData.image_url || null,
        order_index: formData.order_index, is_active: true,
        access_tier: formData.access_tier,
      }]);
      if (error) throw error;
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['other_resources'] }); toast.success('Berhasil ditambahkan!'); setIsDialogOpen(false); reset(); },
    onError: (e: any) => toast.error(`Gagal: ${e.message}`),
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, formData }: { id: string; formData: FormData }) => {
      const { error } = await supabase.from('other_resources').update({
        title: formData.title, description: formData.description || null,
        url: formData.url, image_url: formData.image_url || null,
        order_index: formData.order_index,
        access_tier: formData.access_tier,
      }).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['other_resources'] }); toast.success('Berhasil diupdate!'); setIsDialogOpen(false); setEditingItem(null); reset(); },
    onError: (e: any) => toast.error(`Gagal: ${e.message}`),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => { const { error } = await supabase.from('other_resources').delete().eq('id', id); if (error) throw error; },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['other_resources'] }); toast.success('Berhasil dihapus!'); setDeleteItem(null); },
    onError: (e: any) => toast.error(`Gagal: ${e.message}`),
  });

  const reorderMutation = useMutation({
    mutationFn: async ({ id, newOrder }: { id: string; newOrder: number }) => {
      const { error } = await supabase.from('other_resources').update({ order_index: newOrder }).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['other_resources'] }),
    onError: (e: any) => toast.error(`Gagal: ${e.message}`),
  });

  const handleAdd = () => { setEditingItem(null); reset({ title: '', description: '', url: '', image_url: '', order_index: 0, access_tier: 'public' }); setIsDialogOpen(true); };
  const handleEdit = (item: OtherResource) => { setEditingItem(item); reset({ title: item.title, description: item.description || '', url: item.url, image_url: item.image_url || '', order_index: item.order_index, access_tier: item.access_tier ?? 'public' }); setIsDialogOpen(true); };
  const handleMoveUp = (item: OtherResource, index: number) => { if (index === 0 || !items) return; const prev = items[index - 1]; reorderMutation.mutate({ id: item.id, newOrder: prev.order_index }); reorderMutation.mutate({ id: prev.id, newOrder: item.order_index }); };
  const handleMoveDown = (item: OtherResource, index: number) => { if (!items || index === items.length - 1) return; const next = items[index + 1]; reorderMutation.mutate({ id: item.id, newOrder: next.order_index }); reorderMutation.mutate({ id: next.id, newOrder: item.order_index }); };
  const onSubmit = (data: FormData) => { editingItem ? updateMutation.mutate({ id: editingItem.id, formData: data }) : createMutation.mutate(data); };

  return (
    <AdminLayout title="Others">
      {isLoading && <p>Loading...</p>}
      {error && <p className="text-destructive">Gagal memuat data.</p>}
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-lg font-semibold">Daftar Other Resources</h2>
          <Button onClick={handleAdd}><Plus className="w-4 h-4 mr-2" />Tambah</Button>
        </div>
        <ul className="space-y-3 overflow-hidden">
          {items?.map((item, index) => (
            <li key={item.id} className="border rounded-lg p-3 flex flex-col gap-2 overflow-hidden">
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="font-semibold text-sm break-words">{item.title}</p>
                  <Badge variant="outline" className={`gap-1 text-[10px] ${ACCESS_TIER_BADGE_CLASS[item.access_tier ?? 'public']}`}>
                    {(item.access_tier ?? 'public') !== 'public' && <Lock className="w-3 h-3" />}
                    {ACCESS_TIER_LABELS[item.access_tier ?? 'public']}
                  </Badge>
                </div>
                {item.description && <p className="text-xs text-muted-foreground mt-1 break-words">{item.description}</p>}
                <a href={item.url} target="_blank" rel="noopener noreferrer" className="text-xs text-primary mt-1 break-all inline-flex items-center gap-1 hover:underline">
                  {item.url} <ExternalLink className="w-3 h-3 shrink-0" />
                </a>
                <p className="text-xs text-muted-foreground mt-1">Order: {item.order_index} • {item.is_active ? 'Aktif' : 'Nonaktif'}</p>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" size="icon" className={`h-8 w-8 shrink-0 ${portfolioTitles?.has(item.title) ? 'text-emerald-600 border-emerald-500/30' : ''}`} onClick={() => !portfolioTitles?.has(item.title) && addToPortfolio.mutate({ title: item.title, description: item.description, url: item.url, image_url: item.image_url, category: 'free', type: 'other', tags: ['resource'] })} disabled={portfolioTitles?.has(item.title)} title={portfolioTitles?.has(item.title) ? 'Sudah di Portfolio' : 'Tambah ke Portfolio'}>{portfolioTitles?.has(item.title) ? <Check className="w-4 h-4" /> : <FolderPlus className="w-4 h-4" />}</Button>
                <Button variant="outline" size="icon" className="h-8 w-8 shrink-0" onClick={() => handleMoveUp(item, index)} disabled={index === 0}><ArrowUp className="w-4 h-4" /></Button>
                <Button variant="outline" size="icon" className="h-8 w-8 shrink-0" onClick={() => handleMoveDown(item, index)} disabled={!items || index === items.length - 1}><ArrowDown className="w-4 h-4" /></Button>
                <Button variant="outline" size="icon" className="h-8 w-8 shrink-0" onClick={() => handleEdit(item)}><Pencil className="w-4 h-4" /></Button>
                <Button variant="destructive" size="icon" className="h-8 w-8 shrink-0" onClick={() => setDeleteItem(item)}><Trash2 className="w-4 h-4" /></Button>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingItem ? 'Edit Resource' : 'Tambah Resource'}</DialogTitle>
            <DialogDescription>{editingItem ? 'Update informasi resource.' : 'Tambahkan resource baru.'}</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div><Label htmlFor="title">Title *</Label><Input id="title" {...register('title')} />{errors.title && <p className="text-sm text-destructive mt-1">{errors.title.message}</p>}</div>
            <div><Label htmlFor="description">Deskripsi</Label><Textarea id="description" {...register('description')} placeholder="Deskripsi singkat..." /></div>
            <div><Label htmlFor="url">URL *</Label><Input id="url" {...register('url')} placeholder="https://..." />{errors.url && <p className="text-sm text-destructive mt-1">{errors.url.message}</p>}</div>
            <div><Label htmlFor="image_url">Image URL</Label><Input id="image_url" {...register('image_url')} placeholder="https://..." /></div>
            <div><Label htmlFor="order_index">Order Index</Label><Input id="order_index" type="number" {...register('order_index')} /></div>
            <div>
              <Label>Level Akses</Label>
              <Controller
                control={control}
                name="access_tier"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="public">Publik (semua bisa akses)</SelectItem>
                      <SelectItem value="free">Member Free ke atas</SelectItem>
                      <SelectItem value="premium">Premium ke atas</SelectItem>
                      <SelectItem value="vip">VIP saja</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
              <p className="text-xs text-muted-foreground mt-1">Konten tetap muncul untuk semua pengunjung, tetapi tombol akses dikunci jika tier belum memenuhi.</p>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>Batal</Button>
              <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
                {(createMutation.isPending || updateMutation.isPending) ? 'Menyimpan...' : 'Simpan'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteItem} onOpenChange={() => setDeleteItem(null)}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Hapus Resource?</AlertDialogTitle><AlertDialogDescription>Apakah Anda yakin ingin menghapus "{deleteItem?.title}"?</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction onClick={() => deleteItem && deleteMutation.mutate(deleteItem.id)} disabled={deleteMutation.isPending}>
              {deleteMutation.isPending ? 'Menghapus...' : 'Hapus'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AdminLayout>
  );
}
