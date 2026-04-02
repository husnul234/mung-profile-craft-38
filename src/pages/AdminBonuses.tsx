import React, { useState } from 'react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { useMemberBonuses } from '@/hooks/useMemberBonuses';
import { useProducts } from '@/hooks/useProducts';
import { useFreeApps } from '@/hooks/useFreeApps';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Plus, Pencil, Trash2, Gift } from 'lucide-react';
import { TierBadge } from '@/components/member/TierBadge';

type MemberTier = 'free' | 'premium' | 'vip';

interface BonusForm {
  source_type: string;
  source_id: string;
  min_tier: string;
  discount_percent: number;
  discount_code: string;
  custom_link: string;
  order_index: number;
}

const emptyForm: BonusForm = {
  source_type: 'product',
  source_id: '',
  min_tier: 'free',
  discount_percent: 100,
  discount_code: '',
  custom_link: '',
  order_index: 0,
};

const AdminBonuses = () => {
  const { adminBonusesQuery, createBonus, updateBonus, deleteBonus } = useMemberBonuses();
  const productsQuery = useProducts();
  const appsQuery = useFreeApps();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<BonusForm>(emptyForm);

  const bonuses = adminBonusesQuery.data || [];
  const products = productsQuery.data || [];
  const apps = appsQuery?.data || [];

  const sourceOptions = form.source_type === 'product' ? products : apps;

  const openCreate = () => {
    setEditId(null);
    setForm(emptyForm);
    setDialogOpen(true);
  };

  const openEdit = (bonus: any) => {
    setEditId(bonus.id);
    setForm({
      source_type: bonus.source_type,
      source_id: bonus.source_id,
      min_tier: bonus.min_tier,
      discount_percent: bonus.discount_percent,
      discount_code: bonus.discount_code || '',
      custom_link: bonus.custom_link || '',
      order_index: bonus.order_index,
    });
    setDialogOpen(true);
  };

  const handleSave = () => {
    const payload = {
      source_type: form.source_type,
      source_id: form.source_id,
      min_tier: form.min_tier,
      discount_percent: form.discount_percent,
      discount_code: form.discount_code || null,
      custom_link: form.custom_link || null,
      order_index: form.order_index,
    };

    if (editId) {
      updateBonus.mutate({ id: editId, ...payload }, { onSuccess: () => setDialogOpen(false) });
    } else {
      createBonus.mutate(payload as any, { onSuccess: () => setDialogOpen(false) });
    }
  };

  const handleToggle = (id: string, currentActive: boolean) => {
    updateBonus.mutate({ id, is_active: !currentActive });
  };

  return (
    <AdminLayout title="Bonus Member">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Gift className="w-5 h-5" />
            <h1 className="text-xl font-bold">Bonus Member</h1>
          </div>
          <Button onClick={openCreate} size="sm">
            <Plus className="w-4 h-4 mr-1" /> Tambah Bonus
          </Button>
        </div>

        {adminBonusesQuery.isLoading ? (
          <Skeleton className="h-64 w-full" />
        ) : bonuses.length === 0 ? (
          <p className="text-center text-muted-foreground py-12">Belum ada bonus. Klik "Tambah Bonus" untuk mulai.</p>
        ) : (
          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Sumber</TableHead>
                  <TableHead>Tier Min</TableHead>
                  <TableHead>Diskon</TableHead>
                  <TableHead>Kode</TableHead>
                  <TableHead>Aktif</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {bonuses.map((bonus: any) => (
                  <TableRow key={bonus.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-[10px]">
                          {bonus.source_type === 'product' ? 'Produk' : 'App'}
                        </Badge>
                        <span className="text-sm font-medium">{bonus.title}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <TierBadge tier={bonus.min_tier as MemberTier} />
                    </TableCell>
                    <TableCell>
                      {bonus.discount_percent === 100 ? (
                        <Badge className="bg-emerald-500 text-white border-0">GRATIS</Badge>
                      ) : (
                        <Badge className="bg-amber-500 text-white border-0">{bonus.discount_percent}%</Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      {bonus.discount_code ? (
                        <code className="text-xs bg-muted px-1.5 py-0.5 rounded">{bonus.discount_code}</code>
                      ) : '-'}
                    </TableCell>
                    <TableCell>
                      <Switch
                        checked={bonus.is_active}
                        onCheckedChange={() => handleToggle(bonus.id, bonus.is_active)}
                      />
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="icon" onClick={() => openEdit(bonus)}>
                          <Pencil className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => { if (confirm('Hapus bonus ini?')) deleteBonus.mutate(bonus.id); }}
                        >
                          <Trash2 className="w-4 h-4 text-destructive" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      {/* Form Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editId ? 'Edit Bonus' : 'Tambah Bonus'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Tipe Sumber</Label>
              <Select
                value={form.source_type}
                onValueChange={v => setForm({ ...form, source_type: v, source_id: '' })}
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="product">Produk</SelectItem>
                  <SelectItem value="app">App</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Pilih {form.source_type === 'product' ? 'Produk' : 'App'}</Label>
              <Select value={form.source_id} onValueChange={v => setForm({ ...form, source_id: v })}>
                <SelectTrigger><SelectValue placeholder="Pilih..." /></SelectTrigger>
                <SelectContent>
                  {sourceOptions.map((item: any) => (
                    <SelectItem key={item.id} value={item.id}>{item.title}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Tier Minimum</Label>
              <Select value={form.min_tier} onValueChange={v => setForm({ ...form, min_tier: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="free">Free</SelectItem>
                  <SelectItem value="premium">Premium</SelectItem>
                  <SelectItem value="vip">VIP</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Diskon (%)</Label>
              <Input
                type="number"
                min={0}
                max={100}
                value={form.discount_percent}
                onChange={e => setForm({ ...form, discount_percent: Number(e.target.value) })}
              />
              <p className="text-xs text-muted-foreground mt-1">100 = gratis penuh</p>
            </div>

            <div>
              <Label>Kode Diskon (opsional)</Label>
              <Input
                value={form.discount_code}
                onChange={e => setForm({ ...form, discount_code: e.target.value })}
                placeholder="Contoh: BONUS50"
              />
            </div>

            <div>
              <Label>Link Khusus (opsional, override link asli)</Label>
              <Input
                value={form.custom_link}
                onChange={e => setForm({ ...form, custom_link: e.target.value })}
                placeholder="https://..."
              />
            </div>

            <div>
              <Label>Urutan</Label>
              <Input
                type="number"
                value={form.order_index}
                onChange={e => setForm({ ...form, order_index: Number(e.target.value) })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Batal</Button>
            <Button
              onClick={handleSave}
              disabled={!form.source_id || createBonus.isPending || updateBonus.isPending}
            >
              {editId ? 'Simpan' : 'Tambahkan'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default AdminBonuses;
