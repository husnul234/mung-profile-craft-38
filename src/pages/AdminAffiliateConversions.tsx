import React, { useState } from 'react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { useAllConversions, useAllAffiliates, useAffiliateSettingsAdmin, useProductCommissionsAdmin } from '@/hooks/useAffiliateAdmin';
import { useProducts } from '@/hooks/useProducts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Check, X } from 'lucide-react';

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-500/20 text-yellow-700',
  approved: 'bg-green-500/20 text-green-700',
  rejected: 'bg-red-500/20 text-red-700',
  paid: 'bg-blue-500/20 text-blue-700',
};

export default function AdminAffiliateConversions() {
  const { data: conversions, addConversion, updateStatus } = useAllConversions();
  const { data: affiliates } = useAllAffiliates();
  const { data: products } = useProducts();
  const { data: settings } = useAffiliateSettingsAdmin();
  const { data: overrides } = useProductCommissionsAdmin();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ affiliate_id: '', product_id: '', sale_amount: '', points: '', buyer_name: '', buyer_contact: '', notes: '' });

  const getCommissionPercent = (productId: string) => {
    const override = overrides?.find(o => o.product_id === productId);
    if (override) return Number(override.commission_percent);
    return Number(settings?.commission_percent || 10);
  };

  const handleAdd = () => {
    const percent = getCommissionPercent(form.product_id);
    const amount = Number(form.sale_amount) * percent / 100;
    addConversion.mutate({
      affiliate_id: form.affiliate_id,
      product_id: form.product_id,
      sale_amount: Number(form.sale_amount),
      commission_percent: percent,
      commission_amount: amount,
      points: form.points ? Number(form.points) : 0,
      buyer_name: form.buyer_name || undefined,
      buyer_contact: form.buyer_contact || undefined,
      notes: form.notes || undefined,
    }, {
      onSuccess: () => {
        setOpen(false);
        setForm({ affiliate_id: '', product_id: '', sale_amount: '', points: '', buyer_name: '', buyer_contact: '', notes: '' });
      },
    });
  };

  return (
    <AdminLayout title="Konversi Affiliate">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-bold">Konversi Affiliate</h1>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm"><Plus className="w-4 h-4 mr-1" /> Tambah Konversi</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Tambah Konversi Manual</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div>
                <Label>Affiliate</Label>
                <Select value={form.affiliate_id} onValueChange={v => setForm(f => ({ ...f, affiliate_id: v }))}>
                  <SelectTrigger><SelectValue placeholder="Pilih affiliate" /></SelectTrigger>
                  <SelectContent>
                    {affiliates?.map(a => <SelectItem key={a.id} value={a.id}>{a.referral_code}{a.custom_alias ? ` (${a.custom_alias})` : ''}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Produk</Label>
                <Select value={form.product_id} onValueChange={v => setForm(f => ({ ...f, product_id: v }))}>
                  <SelectTrigger><SelectValue placeholder="Pilih produk" /></SelectTrigger>
                  <SelectContent>
                    {products?.map(p => <SelectItem key={p.id} value={p.id}>{p.title}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Harga Jual (Rp)</Label>
                <Input type="number" value={form.sale_amount} onChange={e => setForm(f => ({ ...f, sale_amount: e.target.value }))} />
              </div>
              {form.product_id && form.sale_amount && (
                <p className="text-sm text-muted-foreground">
                  Komisi: {getCommissionPercent(form.product_id)}% = Rp {(Number(form.sale_amount) * getCommissionPercent(form.product_id) / 100).toLocaleString('id-ID')}
                </p>
              )}
              <div>
                <Label>Poin</Label>
                <Input type="number" placeholder="0" value={form.points} onChange={e => setForm(f => ({ ...f, points: e.target.value }))} />
              </div>
              <div>
                <Label>Nama Pembeli</Label>
                <Input value={form.buyer_name} onChange={e => setForm(f => ({ ...f, buyer_name: e.target.value }))} />
              </div>
              <div>
                <Label>Kontak Pembeli</Label>
                <Input value={form.buyer_contact} onChange={e => setForm(f => ({ ...f, buyer_contact: e.target.value }))} />
              </div>
              <div>
                <Label>Catatan</Label>
                <Input value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} />
              </div>
              <Button onClick={handleAdd} disabled={!form.affiliate_id || !form.product_id || !form.sale_amount || addConversion.isPending} className="w-full">Simpan</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Affiliate</TableHead>
                <TableHead>Produk</TableHead>
                <TableHead>Pembeli</TableHead>
                <TableHead className="text-right">Jumlah</TableHead>
                 <TableHead className="text-right">Komisi</TableHead>
                <TableHead className="text-right">Poin</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {conversions?.map(c => (
                <TableRow key={c.id}>
                  <TableCell className="font-mono text-sm">{(c as any).affiliate_profiles?.referral_code || '-'}</TableCell>
                  <TableCell className="text-sm">{(c as any).products?.title || '-'}</TableCell>
                  <TableCell className="text-sm">{c.buyer_name || '-'}</TableCell>
                  <TableCell className="text-right text-sm">Rp {Number(c.sale_amount).toLocaleString('id-ID')}</TableCell>
                  <TableCell className="text-right text-sm">Rp {Number(c.commission_amount).toLocaleString('id-ID')}</TableCell>
                  <TableCell className="text-right text-sm">{(c as any).points || 0}</TableCell>
                  <TableCell><Badge className={statusColors[c.status] || ''}>{c.status}</Badge></TableCell>
                  <TableCell>
                    {c.status === 'pending' && (
                      <div className="flex gap-1">
                        <Button variant="ghost" size="sm" onClick={() => updateStatus.mutate({ id: c.id, status: 'approved' })}><Check className="w-4 h-4 text-green-600" /></Button>
                        <Button variant="ghost" size="sm" onClick={() => updateStatus.mutate({ id: c.id, status: 'rejected' })}><X className="w-4 h-4 text-red-600" /></Button>
                      </div>
                    )}
                  </TableCell>
                </TableRow>
              ))}
              {(!conversions || conversions.length === 0) && (
                <TableRow><TableCell colSpan={8} className="text-center text-muted-foreground py-8">Belum ada konversi.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </AdminLayout>
  );
}
