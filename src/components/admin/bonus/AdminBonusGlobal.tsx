import React, { useState } from 'react';
import { useMemberBonuses } from '@/hooks/useMemberBonuses';
import { useProducts } from '@/hooks/useProducts';
import { useFreeApps } from '@/hooks/useFreeApps';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { TierBadge } from '@/components/member/TierBadge';
import BonusTextManager from '@/components/admin/bonus/BonusTextManager';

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

const AdminBonusGlobal = () => {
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

  const openCreate = () => { setEditId(null); setForm(emptyForm); setDialogOpen(true); };
  const openEdit = (bonus: any) => {
    setEditId(bonus.id);
    setForm({
      source_type: bonus.source_type, source_id: bonus.source_id, min_tier: bonus.min_tier,
      discount_percent: bonus.discount_percent, discount_code: bonus.discount_code || '',
      custom_link: bonus.custom_link || '', order_index: bonus.order_index,
    });
    setDialogOpen(true);
  };

  const handleSave = () => {
    const payload = {
      source_type: form.source_type, source_id: form.source_id, min_tier: form.min_tier,
      discount_percent: form.discount_percent, discount_code: form.discount_code || null,
      custom_link: form.custom_link || null, order_index: form.order_index,
    };
    if (editId) {
      updateBonus.mutate({ id: editId, ...payload }, { onSuccess: () => setDialogOpen(false) });
    } else {
      createBonus.mutate(payload as any, { onSuccess: () => setDialogOpen(false) });
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={openCreate} size="sm"><Plus className="w-4 h-4 mr-1" /> Tambah Bonus</Button>
      </div>

      {adminBonusesQuery.isLoading ? (
        <Skeleton className="h-64 w-full" />
      ) : bonuses.length === 0 ? (
        <p className="text-center text-muted-foreground py-12">Belum ada bonus global.</p>
      ) : (
        <div className="space-y-2">
          {bonuses.map((bonus: any) => (
            <div key={bonus.id} className="border rounded-lg p-3 flex flex-col gap-2">
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-[10px]">
                    {bonus.source_type === 'product' ? 'Produk' : 'App'}
                  </Badge>
                  <span className="text-sm font-medium truncate">{bonus.title}</span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <TierBadge tier={bonus.min_tier as MemberTier} />
                  {bonus.discount_percent === 100 ? (
                    <Badge className="bg-emerald-500 text-white border-0">GRATIS</Badge>
                  ) : (
                    <Badge className="bg-amber-500 text-white border-0">{bonus.discount_percent}%</Badge>
                  )}
                  {bonus.discount_code && <code className="text-xs bg-muted px-1.5 py-0.5 rounded">{bonus.discount_code}</code>}
                </div>
              </div>
              <div className="flex items-center justify-between">
                <Switch checked={bonus.is_active} onCheckedChange={() => updateBonus.mutate({ id: bonus.id, is_active: !bonus.is_active })} />
                <div className="flex gap-1 shrink-0">
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(bonus)}><Pencil className="w-4 h-4" /></Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => { if (confirm('Hapus bonus ini?')) deleteBonus.mutate(bonus.id); }}>
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>{editId ? 'Edit Bonus' : 'Tambah Bonus'}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Tipe Sumber</Label>
              <Select value={form.source_type} onValueChange={v => setForm({ ...form, source_type: v, source_id: '' })}>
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
                <SelectContent>{sourceOptions.map((item: any) => <SelectItem key={item.id} value={item.id}>{item.title}</SelectItem>)}</SelectContent>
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
              <Input type="number" min={0} max={100} value={form.discount_percent} onChange={e => setForm({ ...form, discount_percent: Number(e.target.value) })} />
              <p className="text-xs text-muted-foreground mt-1">100 = gratis penuh</p>
            </div>
            <div>
              <Label>Kode Diskon (opsional)</Label>
              <Input value={form.discount_code} onChange={e => setForm({ ...form, discount_code: e.target.value })} placeholder="Contoh: BONUS50" />
            </div>
            <div>
              <Label>Link Khusus (opsional)</Label>
              <Input value={form.custom_link} onChange={e => setForm({ ...form, custom_link: e.target.value })} placeholder="https://..." />
            </div>
            <div>
              <Label>Urutan</Label>
              <Input type="number" value={form.order_index} onChange={e => setForm({ ...form, order_index: Number(e.target.value) })} />
            </div>
            {editId && (
              <div className="border-t pt-4">
                <BonusTextManager bonusType="global" bonusId={editId} />
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Batal</Button>
            <Button onClick={handleSave} disabled={!form.source_id || createBonus.isPending || updateBonus.isPending}>
              {editId ? 'Simpan' : 'Tambahkan'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminBonusGlobal;
