import React, { useState, useMemo } from 'react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { useAllPayouts, useAllAffiliates, useAffiliateSettingsAdmin } from '@/hooks/useAffiliateAdmin';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Plus, Save, Pencil, Trash2, Check, X } from 'lucide-react';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';

type InlineRow = {
  affiliate_id: string;
  amount: string;
  method: string;
  reference: string;
  notes: string;
};

const emptyRow = (): InlineRow => ({
  affiliate_id: '',
  amount: '',
  method: '',
  reference: '',
  notes: '',
});

export default function AdminAffiliatePayouts() {
  const { data: payouts, addPayout, editPayout, deletePayout } = useAllPayouts();
  const { data: affiliates } = useAllAffiliates();
  const { data: settings } = useAffiliateSettingsAdmin();

  const [newRow, setNewRow] = useState<InlineRow>(emptyRow());
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editRow, setEditRow] = useState<InlineRow>(emptyRow());
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const eligibleAffiliates = useMemo(() =>
    affiliates?.filter(a => {
      const balance = Number(a.total_earned) - Number(a.total_paid);
      return balance >= Number(settings?.min_payout || 0);
    }) || [],
  [affiliates, settings]);

  const affiliateInfoMap = useMemo(() => {
    const map: Record<string, { name: string; balance: number; bank?: string }> = {};
    affiliates?.forEach(a => {
      map[a.id] = {
        name: (a as any).full_name || a.referral_code,
        balance: Number(a.total_earned) - Number(a.total_paid),
        bank: a.bank_name ? `${a.bank_name} ${a.bank_account_number}` : undefined,
      };
    });
    return map;
  }, [affiliates]);

  const selectedInfo = affiliateInfoMap[newRow.affiliate_id];

  const handleAdd = () => {
    if (!newRow.affiliate_id || !newRow.amount) return;
    addPayout.mutate({
      affiliate_id: newRow.affiliate_id,
      amount: Number(newRow.amount),
      method: newRow.method || undefined,
      reference: newRow.reference || undefined,
      notes: newRow.notes || undefined,
    }, { onSuccess: () => setNewRow(emptyRow()) });
  };

  const startEdit = (p: any) => {
    setEditingId(p.id);
    setEditRow({
      affiliate_id: p.affiliate_id,
      amount: String(p.amount),
      method: p.method || '',
      reference: p.reference || '',
      notes: p.notes || '',
    });
  };

  const handleSaveEdit = () => {
    if (!editingId) return;
    editPayout.mutate({
      id: editingId,
      amount: Number(editRow.amount),
      method: editRow.method || undefined,
      reference: editRow.reference || undefined,
      notes: editRow.notes || undefined,
    }, { onSuccess: () => setEditingId(null) });
  };

  return (
    <AdminLayout title="Pembayaran Affiliate">
      {/* Add New Payout - Inline */}
      <div className="mb-6">
        <h2 className="text-lg font-bold mb-3 flex items-center gap-2"><Plus className="w-5 h-5" /> Tambah Pembayaran Baru</h2>
        <Card>
          <CardContent className="p-0 overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="min-w-[200px]">Affiliator</TableHead>
                  <TableHead className="min-w-[120px]">Jumlah (Rp)</TableHead>
                  <TableHead className="min-w-[130px]">Metode</TableHead>
                  <TableHead className="min-w-[120px]">Referensi</TableHead>
                  <TableHead className="min-w-[120px]">Catatan</TableHead>
                  <TableHead className="w-[60px]">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow className="bg-primary/5">
                  <TableCell className="p-1">
                    <Select value={newRow.affiliate_id} onValueChange={v => setNewRow(r => ({ ...r, affiliate_id: v }))}>
                      <SelectTrigger className="h-8 text-xs"><SelectValue placeholder="Pilih affiliate..." /></SelectTrigger>
                      <SelectContent>
                        {eligibleAffiliates.map(a => {
                          const info = affiliateInfoMap[a.id];
                          return (
                            <SelectItem key={a.id} value={a.id} className="text-xs">
                              {info?.name} — Rp {info?.balance.toLocaleString('id-ID')}
                            </SelectItem>
                          );
                        })}
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell className="p-1">
                    <Input type="number" className="h-8 text-xs" placeholder="Rp" value={newRow.amount} onChange={e => setNewRow(r => ({ ...r, amount: e.target.value }))} />
                  </TableCell>
                  <TableCell className="p-1">
                    <Input className="h-8 text-xs" placeholder="Transfer BCA, dll" value={newRow.method} onChange={e => setNewRow(r => ({ ...r, method: e.target.value }))} />
                  </TableCell>
                  <TableCell className="p-1">
                    <Input className="h-8 text-xs" placeholder="No. Ref" value={newRow.reference} onChange={e => setNewRow(r => ({ ...r, reference: e.target.value }))} />
                  </TableCell>
                  <TableCell className="p-1">
                    <Input className="h-8 text-xs" placeholder="Catatan" value={newRow.notes} onChange={e => setNewRow(r => ({ ...r, notes: e.target.value }))} />
                  </TableCell>
                  <TableCell className="p-1">
                    <Button size="sm" className="h-8 w-8 p-0" onClick={handleAdd} disabled={!newRow.affiliate_id || !newRow.amount || addPayout.isPending}>
                      <Save className="w-4 h-4" />
                    </Button>
                  </TableCell>
                </TableRow>
                {selectedInfo && (
                  <TableRow>
                    <TableCell colSpan={6} className="py-1 text-xs text-muted-foreground">
                      Saldo: Rp {selectedInfo.balance.toLocaleString('id-ID')}
                      {selectedInfo.bank ? ` | Rekening: ${selectedInfo.bank}` : ' | ⚠ Belum isi info rekening'}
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
            <AlertDialogTitle>Hapus pembayaran ini?</AlertDialogTitle>
            <AlertDialogDescription>Data pembayaran akan dihapus permanen.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction onClick={() => { if (deleteId) deletePayout.mutate(deleteId); setDeleteId(null); }}>Hapus</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Payout History */}
      <div>
        <h2 className="text-lg font-bold mb-3">Riwayat Pembayaran</h2>
        <Card>
          <CardContent className="p-0 overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tanggal</TableHead>
                  <TableHead>Affiliator</TableHead>
                  <TableHead className="text-right">Jumlah</TableHead>
                  <TableHead>Metode</TableHead>
                  <TableHead>Referensi</TableHead>
                  <TableHead>Catatan</TableHead>
                  <TableHead>Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payouts?.map(p => {
                  const isEditing = editingId === p.id;
                  if (isEditing) {
                    return (
                      <TableRow key={p.id} className="bg-primary/5">
                        <TableCell className="text-sm whitespace-nowrap">{format(new Date(p.paid_at), 'd MMM yyyy', { locale: localeId })}</TableCell>
                        <TableCell className="text-sm font-medium">{(p as any).full_name || '-'}</TableCell>
                        <TableCell className="p-1">
                          <Input type="number" className="h-8 text-xs" value={editRow.amount} onChange={e => setEditRow(r => ({ ...r, amount: e.target.value }))} />
                        </TableCell>
                        <TableCell className="p-1">
                          <Input className="h-8 text-xs" value={editRow.method} onChange={e => setEditRow(r => ({ ...r, method: e.target.value }))} />
                        </TableCell>
                        <TableCell className="p-1">
                          <Input className="h-8 text-xs" value={editRow.reference} onChange={e => setEditRow(r => ({ ...r, reference: e.target.value }))} />
                        </TableCell>
                        <TableCell className="p-1">
                          <Input className="h-8 text-xs" value={editRow.notes} onChange={e => setEditRow(r => ({ ...r, notes: e.target.value }))} />
                        </TableCell>
                        <TableCell className="p-1">
                          <div className="flex gap-1">
                            <Button size="sm" variant="ghost" className="h-8 w-8 p-0" onClick={handleSaveEdit} disabled={editPayout.isPending}>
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
                    <TableRow key={p.id}>
                      <TableCell className="text-sm whitespace-nowrap">{format(new Date(p.paid_at), 'd MMM yyyy', { locale: localeId })}</TableCell>
                      <TableCell className="text-sm font-medium">{(p as any).full_name || '-'}</TableCell>
                      <TableCell className="text-right text-sm">Rp {Number(p.amount).toLocaleString('id-ID')}</TableCell>
                      <TableCell className="text-sm">{p.method || '-'}</TableCell>
                      <TableCell className="text-sm">{p.reference || '-'}</TableCell>
                      <TableCell className="text-sm">{p.notes || '-'}</TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => startEdit(p)}><Pencil className="w-4 h-4" /></Button>
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => setDeleteId(p.id)}><Trash2 className="w-4 h-4 text-destructive" /></Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
                {(!payouts || payouts.length === 0) && (
                  <TableRow><TableCell colSpan={7} className="text-center text-muted-foreground py-8">Belum ada pembayaran.</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
