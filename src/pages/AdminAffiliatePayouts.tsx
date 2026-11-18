import React, { useState, useMemo } from 'react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { useAllPayouts, useAllAffiliates, useAffiliateSettingsAdmin } from '@/hooks/useAffiliateAdmin';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Save, Pencil, Trash2, Check, X, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';

const PER_PAGE = 20;

type PayRow = { amount: string; method: string; reference: string; notes: string };
const emptyPay = (): PayRow => ({ amount: '', method: '', reference: '', notes: '' });

export default function AdminAffiliatePayouts() {
  const { data: payouts, addPayout, editPayout, deletePayout } = useAllPayouts();
  const { data: affiliates } = useAllAffiliates();
  const { data: settings } = useAffiliateSettingsAdmin();

  // Search & pagination for affiliate table
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  // Inline pay inputs per affiliate row
  const [payInputs, setPayInputs] = useState<Record<string, PayRow>>({});

  // Edit payout history
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editRow, setEditRow] = useState<PayRow>(emptyPay());
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const minPayout = Number(settings?.min_payout || 0);

  const affiliateRows = useMemo(() => {
    if (!affiliates) return [];
    return affiliates.map(a => ({
      id: a.id,
      name: (a as any).full_name || a.referral_code,
      balance: Number(a.total_earned) - Number(a.total_paid),
      bank: a.bank_name ? `${a.bank_name} ${a.bank_account_number || ''}` : null,
    }));
  }, [affiliates]);

  const filtered = useMemo(() => {
    if (!search.trim()) return affiliateRows;
    const q = search.toLowerCase();
    return affiliateRows.filter(a => a.name.toLowerCase().includes(q));
  }, [affiliateRows, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice((currentPage - 1) * PER_PAGE, currentPage * PER_PAGE);

  const getPayInput = (id: string) => payInputs[id] || emptyPay();
  const setPayField = (id: string, field: keyof PayRow, value: string) => {
    setPayInputs(prev => ({ ...prev, [id]: { ...getPayInput(id), [field]: value } }));
  };

  const handlePay = (affiliateId: string) => {
    const input = getPayInput(affiliateId);
    if (!input.amount) return;
    addPayout.mutate({
      affiliate_id: affiliateId,
      amount: Number(input.amount),
      method: input.method || undefined,
      reference: input.reference || undefined,
      notes: input.notes || undefined,
    }, {
      onSuccess: () => {
        setPayInputs(prev => {
          const next = { ...prev };
          delete next[affiliateId];
          return next;
        });
      },
    });
  };

  const startEdit = (p: any) => {
    setEditingId(p.id);
    setEditRow({ amount: String(p.amount), method: p.method || '', reference: p.reference || '', notes: p.notes || '' });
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
      {/* Affiliate Table with inline pay */}
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
          <h2 className="text-lg font-bold">Daftar Affiliator</h2>
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Cari nama..."
              className="pl-9 h-9"
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }}
            />
          </div>
        </div>
        <Card>
          <CardContent className="p-0 overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-10 text-center">No</TableHead>
                  <TableHead className="min-w-[150px]">Nama</TableHead>
                  <TableHead className="min-w-[110px] text-right">Saldo</TableHead>
                  <TableHead className="min-w-[140px]">Rekening</TableHead>
                  <TableHead className="min-w-[110px]">Jumlah (Rp)</TableHead>
                  <TableHead className="min-w-[110px]">Metode</TableHead>
                  <TableHead className="min-w-[100px]">Referensi</TableHead>
                  <TableHead className="min-w-[100px]">Catatan</TableHead>
                  <TableHead className="w-[50px]">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginated.map((a, idx) => {
                  const input = getPayInput(a.id);
                  const belowMin = a.balance < minPayout;
                  const rowNum = (currentPage - 1) * PER_PAGE + idx + 1;
                  return (
                    <TableRow key={a.id} className={belowMin ? 'opacity-50' : ''}>
                      <TableCell className="text-center text-xs text-muted-foreground">{rowNum}</TableCell>
                      <TableCell className="text-sm font-medium">{a.name}</TableCell>
                      <TableCell className="text-right text-sm font-mono">
                        Rp {a.balance.toLocaleString('id-ID')}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">{a.bank || <span className="text-destructive">Belum isi</span>}</TableCell>
                      <TableCell className="p-1">
                        <Input type="number" className="h-8 text-xs" placeholder="0" value={input.amount} onChange={e => setPayField(a.id, 'amount', e.target.value)} />
                      </TableCell>
                      <TableCell className="p-1">
                        <Input className="h-8 text-xs" placeholder="Transfer" value={input.method} onChange={e => setPayField(a.id, 'method', e.target.value)} />
                      </TableCell>
                      <TableCell className="p-1">
                        <Input className="h-8 text-xs" placeholder="Ref" value={input.reference} onChange={e => setPayField(a.id, 'reference', e.target.value)} />
                      </TableCell>
                      <TableCell className="p-1">
                        <Input className="h-8 text-xs" placeholder="Note" value={input.notes} onChange={e => setPayField(a.id, 'notes', e.target.value)} />
                      </TableCell>
                      <TableCell className="p-1">
                        <Button size="sm" className="h-8 w-8 p-0" onClick={() => handlePay(a.id)} disabled={!input.amount || addPayout.isPending}>
                          <Save className="w-4 h-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
                {paginated.length === 0 && (
                  <TableRow><TableCell colSpan={9} className="text-center text-muted-foreground py-8">Tidak ada affiliator ditemukan.</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between mt-3 text-sm text-muted-foreground">
            <span>Halaman {currentPage} dari {totalPages} ({filtered.length} affiliator)</span>
            <div className="flex gap-1">
              <Button variant="outline" size="sm" disabled={currentPage <= 1} onClick={() => setPage(p => p - 1)}>
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Button variant="outline" size="sm" disabled={currentPage >= totalPages} onClick={() => setPage(p => p + 1)}>
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}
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
                        <TableCell className="p-1"><Input type="number" className="h-8 text-xs" value={editRow.amount} onChange={e => setEditRow(r => ({ ...r, amount: e.target.value }))} /></TableCell>
                        <TableCell className="p-1"><Input className="h-8 text-xs" value={editRow.method} onChange={e => setEditRow(r => ({ ...r, method: e.target.value }))} /></TableCell>
                        <TableCell className="p-1"><Input className="h-8 text-xs" value={editRow.reference} onChange={e => setEditRow(r => ({ ...r, reference: e.target.value }))} /></TableCell>
                        <TableCell className="p-1"><Input className="h-8 text-xs" value={editRow.notes} onChange={e => setEditRow(r => ({ ...r, notes: e.target.value }))} /></TableCell>
                        <TableCell className="p-1">
                          <div className="flex gap-1">
                            <Button size="sm" variant="ghost" className="h-8 w-8 p-0" onClick={handleSaveEdit} disabled={editPayout.isPending}><Check className="w-4 h-4 text-green-600" /></Button>
                            <Button size="sm" variant="ghost" className="h-8 w-8 p-0" onClick={() => setEditingId(null)}><X className="w-4 h-4 text-red-600" /></Button>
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
