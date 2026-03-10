import React, { useState, useMemo } from 'react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { useAllConversions, useAllAffiliates, useAffiliateSettingsAdmin, useProductCommissionsAdmin } from '@/hooks/useAffiliateAdmin';
import { useProducts } from '@/hooks/useProducts';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Plus, Check, X, Search, CalendarIcon, Pencil, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import { cn } from '@/lib/utils';

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-500/20 text-yellow-700',
  approved: 'bg-green-500/20 text-green-700',
  rejected: 'bg-red-500/20 text-red-700',
  paid: 'bg-blue-500/20 text-blue-700',
};

export default function AdminAffiliateConversions() {
  const { data: conversions, addConversion, updateStatus, editConversion, deleteConversion } = useAllConversions();
  const { data: affiliates } = useAllAffiliates();
  const { data: products } = useProducts();
  const { data: settings } = useAffiliateSettingsAdmin();
  const { data: overrides } = useProductCommissionsAdmin();

  const [open, setOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedAffiliate, setSelectedAffiliate] = useState<any>(null);
  const [memberSearch, setMemberSearch] = useState('');
  const [form, setForm] = useState({ product_id: '', sale_amount: '', points: '', buyer_name: '', buyer_contact: '', notes: '' });
  const [saleDate, setSaleDate] = useState<Date>(new Date());
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const pointsMap = useMemo(() => {
    const map: Record<string, number> = {};
    conversions?.forEach(c => {
      if (c.status === 'approved' || c.status === 'paid') {
        map[c.affiliate_id] = (map[c.affiliate_id] || 0) + ((c as any).points || 0);
      }
    });
    return map;
  }, [conversions]);

  const affiliateNameMap = useMemo(() => {
    const map: Record<string, string> = {};
    affiliates?.forEach(a => { map[a.id] = (a as any).full_name || a.referral_code; });
    return map;
  }, [affiliates]);

  const filteredAffiliates = affiliates?.filter(a => {
    const name = ((a as any).full_name || '').toLowerCase();
    const code = a.referral_code.toLowerCase();
    const alias = (a.custom_alias || '').toLowerCase();
    const q = memberSearch.toLowerCase();
    return name.includes(q) || code.includes(q) || alias.includes(q);
  });

  const getCommissionPercent = (productId: string) => {
    const override = overrides?.find(o => o.product_id === productId);
    if (override) return Number(override.commission_percent);
    return Number(settings?.commission_percent || 10);
  };

  const openFormFor = (affiliate: any) => {
    setSelectedAffiliate(affiliate);
    setForm({ product_id: '', sale_amount: '', points: '', buyer_name: '', buyer_contact: '', notes: '' });
    setSaleDate(new Date());
    setEditMode(false);
    setEditingId(null);
    setOpen(true);
  };

  const openEditFor = (c: any) => {
    const aff = affiliates?.find(a => a.id === c.affiliate_id);
    setSelectedAffiliate(aff || { id: c.affiliate_id, referral_code: c.affiliate_profiles?.referral_code || '' });
    setForm({
      product_id: c.product_id,
      sale_amount: String(c.sale_amount),
      points: String((c as any).points || 0),
      buyer_name: c.buyer_name || '',
      buyer_contact: c.buyer_contact || '',
      notes: c.notes || '',
    });
    setSaleDate(new Date(c.created_at));
    setEditMode(true);
    setEditingId(c.id);
    setOpen(true);
  };

  const handleSave = () => {
    if (!selectedAffiliate) return;
    const percent = getCommissionPercent(form.product_id);
    const amount = Number(form.sale_amount) * percent / 100;
    const payload = {
      product_id: form.product_id,
      sale_amount: Number(form.sale_amount),
      commission_percent: percent,
      commission_amount: amount,
      points: form.points ? Number(form.points) : 0,
      buyer_name: form.buyer_name || undefined,
      buyer_contact: form.buyer_contact || undefined,
      notes: form.notes || undefined,
      created_at: saleDate.toISOString(),
    };

    if (editMode && editingId) {
      editConversion.mutate({ id: editingId, ...payload }, { onSuccess: () => { setOpen(false); setEditingId(null); } });
    } else {
      addConversion.mutate({ affiliate_id: selectedAffiliate.id, ...payload }, { onSuccess: () => { setOpen(false); setSelectedAffiliate(null); } });
    }
  };

  return (
    <AdminLayout title="Konversi Affiliate">
      {/* Member Table */}
      <div className="mb-6">
        <h2 className="text-lg font-bold mb-3">Daftar Member Affiliate</h2>
        <div className="relative mb-3 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Cari nama / kode referral..." className="pl-9" value={memberSearch} onChange={e => setMemberSearch(e.target.value)} />
        </div>
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nama</TableHead>
                  <TableHead>Kode Referral</TableHead>
                  <TableHead className="text-right">Total Poin</TableHead>
                  <TableHead>Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAffiliates?.map(a => (
                  <TableRow key={a.id}>
                    <TableCell className="font-medium">{(a as any).full_name || '-'}</TableCell>
                    <TableCell className="font-mono text-sm text-muted-foreground">{a.referral_code}</TableCell>
                    <TableCell className="text-right font-bold">{pointsMap[a.id] || 0}</TableCell>
                    <TableCell>
                      <Button size="sm" variant="outline" onClick={() => openFormFor(a)}>
                        <Plus className="w-4 h-4 mr-1" /> Tambah Konversi
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {(!filteredAffiliates || filteredAffiliates.length === 0) && (
                  <TableRow><TableCell colSpan={4} className="text-center text-muted-foreground py-8">Belum ada affiliate.</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      {/* Dialog Form */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editMode ? 'Edit' : 'Tambah'} Konversi — {(selectedAffiliate as any)?.full_name || selectedAffiliate?.referral_code}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label>Tanggal Penjualan</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className={cn("w-full justify-start text-left font-normal", !saleDate && "text-muted-foreground")}>
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {saleDate ? format(saleDate, 'd MMM yyyy', { locale: localeId }) : 'Pilih tanggal'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar mode="single" selected={saleDate} onSelect={(d) => d && setSaleDate(d)} initialFocus className={cn("p-3 pointer-events-auto")} />
                </PopoverContent>
              </Popover>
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
            <Button onClick={handleSave} disabled={!form.product_id || !form.sale_amount || addConversion.isPending || editConversion.isPending} className="w-full">
              {editMode ? 'Simpan Perubahan' : 'Simpan'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirm */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus konversi ini?</AlertDialogTitle>
            <AlertDialogDescription>Data konversi akan dihapus permanen dan counter affiliate akan diperbarui.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction onClick={() => { if (deleteId) deleteConversion.mutate(deleteId); setDeleteId(null); }}>Hapus</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Conversion History */}
      <div>
        <h2 className="text-lg font-bold mb-3">Riwayat Konversi</h2>
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tanggal</TableHead>
                  <TableHead>Member</TableHead>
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
                    <TableCell className="text-sm whitespace-nowrap">{format(new Date(c.created_at), 'd MMM yyyy', { locale: localeId })}</TableCell>
                    <TableCell className="text-sm font-medium">{affiliateNameMap[c.affiliate_id] || (c as any).affiliate_profiles?.referral_code || '-'}</TableCell>
                    <TableCell className="text-sm">{(c as any).products?.title || '-'}</TableCell>
                    <TableCell className="text-sm">{c.buyer_name || '-'}</TableCell>
                    <TableCell className="text-right text-sm">Rp {Number(c.sale_amount).toLocaleString('id-ID')}</TableCell>
                    <TableCell className="text-right text-sm">Rp {Number(c.commission_amount).toLocaleString('id-ID')}</TableCell>
                    <TableCell className="text-right text-sm">{(c as any).points || 0}</TableCell>
                    <TableCell><Badge className={statusColors[c.status] || ''}>{c.status}</Badge></TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        {c.status === 'pending' && (
                          <>
                            <Button variant="ghost" size="sm" onClick={() => updateStatus.mutate({ id: c.id, status: 'approved' })}><Check className="w-4 h-4 text-green-600" /></Button>
                            <Button variant="ghost" size="sm" onClick={() => updateStatus.mutate({ id: c.id, status: 'rejected' })}><X className="w-4 h-4 text-red-600" /></Button>
                          </>
                        )}
                        <Button variant="ghost" size="sm" onClick={() => openEditFor(c)}><Pencil className="w-4 h-4" /></Button>
                        <Button variant="ghost" size="sm" onClick={() => setDeleteId(c.id)}><Trash2 className="w-4 h-4 text-destructive" /></Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {(!conversions || conversions.length === 0) && (
                  <TableRow><TableCell colSpan={9} className="text-center text-muted-foreground py-8">Belum ada konversi.</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
