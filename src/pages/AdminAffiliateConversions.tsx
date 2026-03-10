import React, { useState, useMemo } from 'react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { useAllConversions, useAllAffiliates, useAffiliateSettingsAdmin, useProductCommissionsAdmin } from '@/hooks/useAffiliateAdmin';
import { useProducts } from '@/hooks/useProducts';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Plus, Check, X, CalendarIcon, Pencil, Trash2, Save } from 'lucide-react';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import { cn } from '@/lib/utils';

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-500/20 text-yellow-700',
  approved: 'bg-green-500/20 text-green-700',
  rejected: 'bg-red-500/20 text-red-700',
  paid: 'bg-blue-500/20 text-blue-700',
};

type InlineRow = {
  affiliate_id: string;
  product_id: string;
  sale_amount: string;
  points: string;
  buyer_name: string;
  buyer_contact: string;
  notes: string;
  sale_date: Date;
};

const emptyRow = (): InlineRow => ({
  affiliate_id: '',
  product_id: '',
  sale_amount: '',
  points: '',
  buyer_name: '',
  buyer_contact: '',
  notes: '',
  sale_date: new Date(),
});

export default function AdminAffiliateConversions() {
  const { data: conversions, addConversion, updateStatus, editConversion, deleteConversion } = useAllConversions();
  const { data: affiliates } = useAllAffiliates();
  const { data: products } = useProducts();
  const { data: settings } = useAffiliateSettingsAdmin();
  const { data: overrides } = useProductCommissionsAdmin();

  const [newRow, setNewRow] = useState<InlineRow>(emptyRow());
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editRow, setEditRow] = useState<InlineRow>(emptyRow());
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const affiliateNameMap = useMemo(() => {
    const map: Record<string, string> = {};
    affiliates?.forEach(a => { map[a.id] = (a as any).full_name || a.referral_code; });
    return map;
  }, [affiliates]);

  const getCommissionPercent = (productId: string) => {
    const override = overrides?.find(o => o.product_id === productId);
    if (override) return Number(override.commission_percent);
    return Number(settings?.commission_percent || 10);
  };

  const handleAddRow = () => {
    if (!newRow.affiliate_id || !newRow.product_id || !newRow.sale_amount) return;
    const percent = getCommissionPercent(newRow.product_id);
    const amount = Number(newRow.sale_amount) * percent / 100;
    addConversion.mutate({
      affiliate_id: newRow.affiliate_id,
      product_id: newRow.product_id,
      sale_amount: Number(newRow.sale_amount),
      commission_percent: percent,
      commission_amount: amount,
      points: newRow.points ? Number(newRow.points) : 0,
      buyer_name: newRow.buyer_name || undefined,
      buyer_contact: newRow.buyer_contact || undefined,
      notes: newRow.notes || undefined,
      created_at: newRow.sale_date.toISOString(),
    }, { onSuccess: () => setNewRow(emptyRow()) });
  };

  const startEdit = (c: any) => {
    setEditingId(c.id);
    setEditRow({
      affiliate_id: c.affiliate_id,
      product_id: c.product_id,
      sale_amount: String(c.sale_amount),
      points: String((c as any).points || 0),
      buyer_name: c.buyer_name || '',
      buyer_contact: c.buyer_contact || '',
      notes: c.notes || '',
      sale_date: new Date(c.created_at),
    });
  };

  const handleSaveEdit = () => {
    if (!editingId) return;
    const percent = getCommissionPercent(editRow.product_id);
    const amount = Number(editRow.sale_amount) * percent / 100;
    editConversion.mutate({
      id: editingId,
      product_id: editRow.product_id,
      sale_amount: Number(editRow.sale_amount),
      commission_percent: percent,
      commission_amount: amount,
      points: editRow.points ? Number(editRow.points) : 0,
      buyer_name: editRow.buyer_name || undefined,
      buyer_contact: editRow.buyer_contact || undefined,
      notes: editRow.notes || undefined,
      created_at: editRow.sale_date.toISOString(),
    }, { onSuccess: () => setEditingId(null) });
  };

  const DatePicker = ({ date, onChange }: { date: Date; onChange: (d: Date) => void }) => (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className={cn("w-[120px] justify-start text-left font-normal text-xs h-8", !date && "text-muted-foreground")}>
          <CalendarIcon className="mr-1 h-3 w-3" />
          {format(date, 'd MMM yy', { locale: localeId })}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar mode="single" selected={date} onSelect={(d) => d && onChange(d)} initialFocus className="p-3 pointer-events-auto" />
      </PopoverContent>
    </Popover>
  );

  return (
    <AdminLayout title="Konversi Affiliate">
      {/* Input Row - Excel-like */}
      <div className="mb-6">
        <h2 className="text-lg font-bold mb-3 flex items-center gap-2"><Plus className="w-5 h-5" /> Tambah Konversi Baru</h2>
        <Card>
          <CardContent className="p-0 overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="min-w-[160px]">Affiliator</TableHead>
                  <TableHead className="min-w-[120px]">Tanggal</TableHead>
                  <TableHead className="min-w-[140px]">Produk</TableHead>
                  <TableHead className="min-w-[100px]">Harga</TableHead>
                  <TableHead className="w-[70px]">Poin</TableHead>
                  <TableHead className="min-w-[120px]">Pembeli</TableHead>
                  <TableHead className="min-w-[120px]">Kontak</TableHead>
                  <TableHead className="min-w-[100px]">Catatan</TableHead>
                  <TableHead className="w-[60px]">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow className="bg-primary/5">
                  <TableCell className="p-1">
                    <Select value={newRow.affiliate_id} onValueChange={v => setNewRow(r => ({ ...r, affiliate_id: v }))}>
                      <SelectTrigger className="h-8 text-xs"><SelectValue placeholder="Pilih..." /></SelectTrigger>
                      <SelectContent>
                        {affiliates?.map(a => (
                          <SelectItem key={a.id} value={a.id} className="text-xs">{(a as any).full_name || a.referral_code}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell className="p-1">
                    <DatePicker date={newRow.sale_date} onChange={d => setNewRow(r => ({ ...r, sale_date: d }))} />
                  </TableCell>
                  <TableCell className="p-1">
                    <Select value={newRow.product_id} onValueChange={v => setNewRow(r => ({ ...r, product_id: v }))}>
                      <SelectTrigger className="h-8 text-xs"><SelectValue placeholder="Pilih..." /></SelectTrigger>
                      <SelectContent>
                        {products?.map(p => <SelectItem key={p.id} value={p.id} className="text-xs">{p.title}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell className="p-1">
                    <Input type="number" className="h-8 text-xs" placeholder="Rp" value={newRow.sale_amount} onChange={e => setNewRow(r => ({ ...r, sale_amount: e.target.value }))} />
                  </TableCell>
                  <TableCell className="p-1">
                    <Input type="number" className="h-8 text-xs" placeholder="0" value={newRow.points} onChange={e => setNewRow(r => ({ ...r, points: e.target.value }))} />
                  </TableCell>
                  <TableCell className="p-1">
                    <Input className="h-8 text-xs" placeholder="Nama" value={newRow.buyer_name} onChange={e => setNewRow(r => ({ ...r, buyer_name: e.target.value }))} />
                  </TableCell>
                  <TableCell className="p-1">
                    <Input className="h-8 text-xs" placeholder="WA/HP" value={newRow.buyer_contact} onChange={e => setNewRow(r => ({ ...r, buyer_contact: e.target.value }))} />
                  </TableCell>
                  <TableCell className="p-1">
                    <Input className="h-8 text-xs" placeholder="Catatan" value={newRow.notes} onChange={e => setNewRow(r => ({ ...r, notes: e.target.value }))} />
                  </TableCell>
                  <TableCell className="p-1">
                    <Button size="sm" className="h-8 w-8 p-0" onClick={handleAddRow} disabled={!newRow.affiliate_id || !newRow.product_id || !newRow.sale_amount || addConversion.isPending}>
                      <Save className="w-4 h-4" />
                    </Button>
                  </TableCell>
                </TableRow>
                {newRow.product_id && newRow.sale_amount && (
                  <TableRow>
                    <TableCell colSpan={9} className="py-1 text-xs text-muted-foreground">
                      Komisi: {getCommissionPercent(newRow.product_id)}% = Rp {(Number(newRow.sale_amount) * getCommissionPercent(newRow.product_id) / 100).toLocaleString('id-ID')}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      {/* Delete Confirm */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus konversi ini?</AlertDialogTitle>
            <AlertDialogDescription>Data konversi akan dihapus permanen.</AlertDialogDescription>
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
          <CardContent className="p-0 overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tanggal</TableHead>
                  <TableHead>Affiliator</TableHead>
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
                {conversions?.map(c => {
                  const isEditing = editingId === c.id;
                  if (isEditing) {
                    return (
                      <TableRow key={c.id} className="bg-primary/5">
                        <TableCell className="p-1">
                          <DatePicker date={editRow.sale_date} onChange={d => setEditRow(r => ({ ...r, sale_date: d }))} />
                        </TableCell>
                        <TableCell className="text-sm font-medium p-1">{affiliateNameMap[c.affiliate_id] || '-'}</TableCell>
                        <TableCell className="p-1">
                          <Select value={editRow.product_id} onValueChange={v => setEditRow(r => ({ ...r, product_id: v }))}>
                            <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                            <SelectContent>
                              {products?.map(p => <SelectItem key={p.id} value={p.id} className="text-xs">{p.title}</SelectItem>)}
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell className="p-1">
                          <Input className="h-8 text-xs" value={editRow.buyer_name} onChange={e => setEditRow(r => ({ ...r, buyer_name: e.target.value }))} />
                        </TableCell>
                        <TableCell className="p-1">
                          <Input type="number" className="h-8 text-xs" value={editRow.sale_amount} onChange={e => setEditRow(r => ({ ...r, sale_amount: e.target.value }))} />
                        </TableCell>
                        <TableCell className="text-right text-xs p-1">
                          {editRow.product_id && editRow.sale_amount ? `Rp ${(Number(editRow.sale_amount) * getCommissionPercent(editRow.product_id) / 100).toLocaleString('id-ID')}` : '-'}
                        </TableCell>
                        <TableCell className="p-1">
                          <Input type="number" className="h-8 text-xs w-16" value={editRow.points} onChange={e => setEditRow(r => ({ ...r, points: e.target.value }))} />
                        </TableCell>
                        <TableCell><Badge className={statusColors[c.status] || ''}>{c.status}</Badge></TableCell>
                        <TableCell className="p-1">
                          <div className="flex gap-1">
                            <Button size="sm" variant="ghost" className="h-8 w-8 p-0" onClick={handleSaveEdit} disabled={editConversion.isPending}>
                              <Check className="w-4 h-4 text-green-600" />
                            </Button>
                            <Button size="sm" variant="ghost" className="h-8 w-8 p-0" onClick={() => setEditingId(null)}>
                              <X className="w-4 h-4 text-red-600" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  }

                  return (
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
                              <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => updateStatus.mutate({ id: c.id, status: 'approved' })}><Check className="w-4 h-4 text-green-600" /></Button>
                              <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => updateStatus.mutate({ id: c.id, status: 'rejected' })}><X className="w-4 h-4 text-red-600" /></Button>
                            </>
                          )}
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => startEdit(c)}><Pencil className="w-4 h-4" /></Button>
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => setDeleteId(c.id)}><Trash2 className="w-4 h-4 text-destructive" /></Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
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
