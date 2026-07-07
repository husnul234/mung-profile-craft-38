import { useState } from 'react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { ArrowUp, ArrowDown, Plus, Pencil, Trash2, Lock } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTutorials, Tutorial } from '@/hooks/useTutorials';
import { ACCESS_TIER_BADGE_CLASS, ACCESS_TIER_LABELS } from '@/lib/promptAccess';

const tutorialSchema = z.object({
  title: z.string().trim().min(1, 'Title wajib diisi').max(200),
  url: z.string().trim().url('URL harus valid').min(1, 'URL wajib diisi'),
  duration: z.string().trim().optional().or(z.literal('')),
  platform: z.string().trim().optional().or(z.literal('')),
  thumbnail_url: z.string().trim().optional().or(z.literal('')),
  order_index: z.coerce.number().int().min(0).default(0),
  access_tier: z.enum(['public', 'free', 'premium', 'vip']).default('public'),
});

type TutorialFormData = z.infer<typeof tutorialSchema>;

export default function AdminTutorials() {
  const { data: tutorials, isLoading, error } = useTutorials();
  const queryClient = useQueryClient();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Tutorial | null>(null);
  const [deleteItem, setDeleteItem] = useState<Tutorial | null>(null);

  const { register, handleSubmit, reset, control, formState: { errors } } = useForm<TutorialFormData>({
    resolver: zodResolver(tutorialSchema),
    defaultValues: { title: '', url: '', duration: '', platform: 'YouTube', thumbnail_url: '', order_index: 0, access_tier: 'public' },
  });

  const createMutation = useMutation({
    mutationFn: async (formData: TutorialFormData) => {
      const { error } = await supabase.from('tutorials').insert([{
        title: formData.title,
        url: formData.url,
        duration: formData.duration || null,
        platform: formData.platform || 'YouTube',
        thumbnail_url: formData.thumbnail_url || null,
        order_index: formData.order_index,
        is_active: true,
        access_tier: formData.access_tier,
      }]);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tutorials'] });
      toast.success('Tutorial berhasil ditambahkan!');
      setIsDialogOpen(false);
      reset();
    },
    onError: (error: any) => toast.error(`Gagal: ${error.message}`),
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, formData }: { id: string; formData: TutorialFormData }) => {
      const { error } = await supabase.from('tutorials').update({
        title: formData.title,
        url: formData.url,
        duration: formData.duration || null,
        platform: formData.platform || 'YouTube',
        thumbnail_url: formData.thumbnail_url || null,
        order_index: formData.order_index,
        access_tier: formData.access_tier,
      }).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tutorials'] });
      toast.success('Tutorial berhasil diupdate!');
      setIsDialogOpen(false);
      setEditingItem(null);
      reset();
    },
    onError: (error: any) => toast.error(`Gagal: ${error.message}`),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('tutorials').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tutorials'] });
      toast.success('Tutorial berhasil dihapus!');
      setDeleteItem(null);
    },
    onError: (error: any) => toast.error(`Gagal: ${error.message}`),
  });

  const reorderMutation = useMutation({
    mutationFn: async ({ id, newOrder }: { id: string; newOrder: number }) => {
      const { error } = await supabase.from('tutorials').update({ order_index: newOrder }).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tutorials'] });
    },
    onError: (error: any) => toast.error(`Gagal: ${error.message}`),
  });

  const handleAdd = () => {
    setEditingItem(null);
    reset({ title: '', url: '', duration: '', platform: 'YouTube', thumbnail_url: '', order_index: 0, access_tier: 'public' });
    setIsDialogOpen(true);
  };

  const handleEdit = (item: Tutorial) => {
    setEditingItem(item);
    reset({
      title: item.title,
      url: item.url,
      duration: item.duration || '',
      platform: item.platform || 'YouTube',
      thumbnail_url: item.thumbnail_url || '',
      order_index: item.order_index,
      access_tier: item.access_tier ?? 'public',
    });
    setIsDialogOpen(true);
  };

  const handleMoveUp = (item: Tutorial, index: number) => {
    if (index === 0 || !tutorials) return;
    const prev = tutorials[index - 1];
    reorderMutation.mutate({ id: item.id, newOrder: prev.order_index });
    reorderMutation.mutate({ id: prev.id, newOrder: item.order_index });
  };

  const handleMoveDown = (item: Tutorial, index: number) => {
    if (!tutorials || index === tutorials.length - 1) return;
    const next = tutorials[index + 1];
    reorderMutation.mutate({ id: item.id, newOrder: next.order_index });
    reorderMutation.mutate({ id: next.id, newOrder: item.order_index });
  };

  const onSubmit = (data: TutorialFormData) => {
    if (editingItem) {
      updateMutation.mutate({ id: editingItem.id, formData: data });
    } else {
      createMutation.mutate(data);
    }
  };

  return (
    <AdminLayout title="Tutorials">
      {isLoading && <p>Loading...</p>}
      {error && <p className="text-destructive">Gagal memuat tutorials.</p>}

      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-lg font-semibold">YouTube Tutorials</h2>
          <Button onClick={handleAdd}>
            <Plus className="w-4 h-4 mr-2" />
            Tambah Tutorial
          </Button>
        </div>

        <ul className="space-y-3 overflow-hidden">
          {tutorials?.map((item, index) => (
            <li key={item.id} className="border rounded-lg p-3 flex flex-col gap-2 overflow-hidden">
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="font-semibold text-sm break-words">{item.title}</p>
                  <Badge variant="outline" className={`gap-1 text-[10px] ${ACCESS_TIER_BADGE_CLASS[item.access_tier ?? 'public']}`}>
                    {(item.access_tier ?? 'public') !== 'public' && <Lock className="w-3 h-3" />}
                    {ACCESS_TIER_LABELS[item.access_tier ?? 'public']}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground mt-1 break-all">{item.url}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {item.duration || '—'} • {item.platform || 'YouTube'} • Order: {item.order_index}
                </p>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" size="icon" className="h-8 w-8 shrink-0" onClick={() => handleMoveUp(item, index)} disabled={index === 0}>
                  <ArrowUp className="w-4 h-4" />
                </Button>
                <Button variant="outline" size="icon" className="h-8 w-8 shrink-0" onClick={() => handleMoveDown(item, index)} disabled={!tutorials || index === tutorials.length - 1}>
                  <ArrowDown className="w-4 h-4" />
                </Button>
                <Button variant="outline" size="icon" className="h-8 w-8 shrink-0" onClick={() => handleEdit(item)}>
                  <Pencil className="w-4 h-4" />
                </Button>
                <Button variant="destructive" size="icon" className="h-8 w-8 shrink-0" onClick={() => setDeleteItem(item)}>
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingItem ? 'Edit Tutorial' : 'Tambah Tutorial'}</DialogTitle>
            <DialogDescription>{editingItem ? 'Update informasi tutorial.' : 'Tambahkan tutorial baru.'}</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <Label htmlFor="title">Title *</Label>
              <Input id="title" {...register('title')} />
              {errors.title && <p className="text-sm text-destructive mt-1">{errors.title.message}</p>}
            </div>
            <div>
              <Label htmlFor="url">URL YouTube *</Label>
              <Input id="url" {...register('url')} placeholder="https://youtube.com/watch?v=..." />
              {errors.url && <p className="text-sm text-destructive mt-1">{errors.url.message}</p>}
            </div>
            <div>
              <Label htmlFor="duration">Duration</Label>
              <Input id="duration" {...register('duration')} placeholder="10 min" />
            </div>
            <div>
              <Label htmlFor="platform">Platform</Label>
              <Input id="platform" {...register('platform')} placeholder="YouTube" />
            </div>
            <div>
              <Label htmlFor="thumbnail_url">Thumbnail URL</Label>
              <Input id="thumbnail_url" {...register('thumbnail_url')} placeholder="https://..." />
            </div>
            <div>
              <Label htmlFor="order_index">Order Index</Label>
              <Input id="order_index" type="number" {...register('order_index')} />
            </div>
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

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteItem} onOpenChange={() => setDeleteItem(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Tutorial?</AlertDialogTitle>
            <AlertDialogDescription>Apakah Anda yakin ingin menghapus "{deleteItem?.title}"?</AlertDialogDescription>
          </AlertDialogHeader>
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
