import React, { useEffect, useState } from 'react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { useAffiliateSettingsAdmin, useProductCommissionsAdmin } from '@/hooks/useAffiliateAdmin';
import { useProducts } from '@/hooks/useProducts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Trash2, Plus, Save } from 'lucide-react';

export default function AdminAffiliateSettings() {
  const { data: settings, isLoading, update } = useAffiliateSettingsAdmin();
  const { data: overrides, upsert, remove } = useProductCommissionsAdmin();
  const { data: products } = useProducts();

  const [form, setForm] = useState({ commission_percent: 10, cookie_days: 30, min_payout: 50000, is_active: true });
  const [newOverride, setNewOverride] = useState({ product_id: '', commission_percent: '' });

  useEffect(() => {
    if (settings) {
      setForm({
        commission_percent: Number(settings.commission_percent),
        cookie_days: settings.cookie_days,
        min_payout: Number(settings.min_payout),
        is_active: settings.is_active,
      });
    }
  }, [settings]);

  const handleSave = () => update.mutate(form);

  const handleAddOverride = () => {
    if (!newOverride.product_id || !newOverride.commission_percent) return;
    upsert.mutate({ product_id: newOverride.product_id, commission_percent: Number(newOverride.commission_percent) });
    setNewOverride({ product_id: '', commission_percent: '' });
  };

  const usedProductIds = new Set(overrides?.map(o => o.product_id) || []);
  const availableProducts = products?.filter(p => !usedProductIds.has(p.id)) || [];

  return (
    <AdminLayout title="Pengaturan Affiliate">
      <h1 className="text-xl font-bold mb-4">Pengaturan Affiliate</h1>

      <Card className="mb-6">
        <CardHeader><CardTitle className="text-base">Settings Global</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label>Komisi Global (%)</Label>
              <Input type="number" value={form.commission_percent} onChange={e => setForm(f => ({ ...f, commission_percent: Number(e.target.value) }))} />
            </div>
            <div>
              <Label>Cookie Duration (hari)</Label>
              <Input type="number" value={form.cookie_days} onChange={e => setForm(f => ({ ...f, cookie_days: Number(e.target.value) }))} />
            </div>
            <div>
              <Label>Min Payout (Rp)</Label>
              <Input type="number" value={form.min_payout} onChange={e => setForm(f => ({ ...f, min_payout: Number(e.target.value) }))} />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Switch checked={form.is_active} onCheckedChange={v => setForm(f => ({ ...f, is_active: v }))} />
            <Label>Fitur Affiliate Aktif</Label>
          </div>
          <Button onClick={handleSave} disabled={update.isPending}><Save className="w-4 h-4 mr-1" /> Simpan</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Override Komisi Per Produk</CardTitle></CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-2 mb-4">
            <Select value={newOverride.product_id} onValueChange={v => setNewOverride(o => ({ ...o, product_id: v }))}>
              <SelectTrigger className="w-full sm:flex-1"><SelectValue placeholder="Pilih produk" /></SelectTrigger>
              <SelectContent>
                {availableProducts.map(p => <SelectItem key={p.id} value={p.id}>{p.title}</SelectItem>)}
              </SelectContent>
            </Select>
            <div className="flex gap-2">
              <Input type="number" placeholder="%" className="flex-1 sm:w-24" value={newOverride.commission_percent} onChange={e => setNewOverride(o => ({ ...o, commission_percent: e.target.value }))} />
              <Button onClick={handleAddOverride} size="sm" className="shrink-0 h-10 px-4"><Plus className="w-4 h-4" /></Button>
            </div>
          </div>

          {overrides && overrides.length > 0 ? (
            <div className="overflow-x-auto">
              <Table className="min-w-[400px]">
              <TableHeader>
                <TableRow>
                  <TableHead>Produk</TableHead>
                  <TableHead>Komisi (%)</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {overrides.map(o => (
                  <TableRow key={o.id}>
                    <TableCell>{(o as any).products?.title || o.product_id}</TableCell>
                    <TableCell>{Number(o.commission_percent)}%</TableCell>
                    <TableCell><Button variant="ghost" size="sm" onClick={() => remove.mutate(o.id)}><Trash2 className="w-4 h-4 text-destructive" /></Button></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-4">Belum ada override. Semua produk menggunakan komisi global.</p>
          )}
        </CardContent>
      </Card>
    </AdminLayout>
  );
}
