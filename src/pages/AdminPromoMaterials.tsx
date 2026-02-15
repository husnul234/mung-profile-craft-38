import React, { useState } from 'react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { useAdminPromoMaterials, type PromoMaterial } from '@/hooks/usePromoMaterials';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { TierBadge } from '@/components/member/TierBadge';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Plus, Pencil, Trash2, Package } from 'lucide-react';

type MemberTier = 'free' | 'premium' | 'vip';
type MaterialType = 'image' | 'caption' | 'video' | 'bundle';

const typeLabels: Record<MaterialType, string> = {
  image: 'Gambar/Banner',
  caption: 'Caption',
  video: 'Video',
  bundle: 'Bundle',
};

const AdminPromoMaterials = () => {
  const { materialsQuery, createMaterial, updateMaterial, deleteMaterial } = useAdminPromoMaterials();
  const { toast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<PromoMaterial | null>(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<MaterialType>('image');
  const [minTier, setMinTier] = useState<MemberTier>('free');

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setType('image');
    setMinTier('free');
    setEditing(null);
  };

  const openEdit = (m: PromoMaterial) => {
    setEditing(m);
    setTitle(m.title);
    setDescription(m.description || '');
    setType(m.type);
    setMinTier(m.min_tier);
    setDialogOpen(true);
  };

  const handleSubmit = async () => {
    if (!title.trim()) {
      toast({ title: 'Judul wajib diisi', variant: 'destructive' });
      return;
    }

    if (editing) {
      await updateMaterial.mutateAsync({
        id: editing.id,
        title,
        description: description || null,
        type,
        min_tier: minTier,
      } as any);
    } else {
      await createMaterial.mutateAsync({
        title,
        description: description || null,
        type,
        min_tier: minTier,
        order_index: (materialsQuery.data?.length || 0),
      } as any);
    }
    setDialogOpen(false);
    resetForm();
  };

  const handleDelete = async (id: string) => {
    if (confirm('Hapus materi ini beserta semua file-nya?')) {
      await deleteMaterial.mutateAsync(id);
    }
  };

  return (
    <AdminLayout title="Materi Promosi">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Package className="w-6 h-6" />
            <h1 className="text-2xl font-bold">Materi Promosi</h1>
            {materialsQuery.data && (
              <Badge variant="secondary">{materialsQuery.data.length} materi</Badge>
            )}
          </div>

          <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if (!open) resetForm(); }}>
            <DialogTrigger asChild>
              <Button size="sm"><Plus className="w-4 h-4 mr-1" /> Tambah Materi</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editing ? 'Edit Materi' : 'Tambah Materi Baru'}</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Judul</Label>
                  <Input value={title} onChange={e => setTitle(e.target.value)} placeholder="Judul materi" />
                </div>
                <div className="space-y-2">
                  <Label>Deskripsi</Label>
                  <Textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Deskripsi materi (opsional)" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Tipe</Label>
                    <Select value={type} onValueChange={(v) => setType(v as MaterialType)}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="image">Gambar/Banner</SelectItem>
                        <SelectItem value="caption">Caption</SelectItem>
                        <SelectItem value="video">Video</SelectItem>
                        <SelectItem value="bundle">Bundle</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Min. Tier</Label>
                    <Select value={minTier} onValueChange={(v) => setMinTier(v as MemberTier)}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="free">Free</SelectItem>
                        <SelectItem value="premium">Premium</SelectItem>
                        <SelectItem value="vip">VIP</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <Button onClick={handleSubmit} className="w-full" disabled={createMaterial.isPending || updateMaterial.isPending}>
                  {editing ? 'Update' : 'Simpan'}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {materialsQuery.isLoading ? (
          <div className="space-y-2">
            {[1, 2, 3].map(i => <Skeleton key={i} className="h-12 w-full" />)}
          </div>
        ) : materialsQuery.data && materialsQuery.data.length > 0 ? (
          <div className="border rounded-lg overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Judul</TableHead>
                  <TableHead>Tipe</TableHead>
                  <TableHead>Min. Tier</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {materialsQuery.data.map(m => (
                  <TableRow key={m.id}>
                    <TableCell className="font-medium">{m.title}</TableCell>
                    <TableCell><Badge variant="outline">{typeLabels[m.type]}</Badge></TableCell>
                    <TableCell><TierBadge tier={m.min_tier} /></TableCell>
                    <TableCell>
                      <Badge variant={m.is_active ? 'default' : 'secondary'}>
                        {m.is_active ? 'Aktif' : 'Nonaktif'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right space-x-1">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(m)}>
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(m.id)}>
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <p className="text-center py-12 text-muted-foreground">Belum ada materi promosi</p>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminPromoMaterials;
