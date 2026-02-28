import React, { useState } from 'react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { useAllPayouts, useAllAffiliates, useAffiliateSettingsAdmin } from '@/hooks/useAffiliateAdmin';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Banknote } from 'lucide-react';

export default function AdminAffiliatePayouts() {
  const { data: payouts, addPayout } = useAllPayouts();
  const { data: affiliates } = useAllAffiliates();
  const { data: settings } = useAffiliateSettingsAdmin();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ affiliate_id: '', amount: '', method: '', reference: '', notes: '' });

  const eligibleAffiliates = affiliates?.filter(a => {
    const balance = Number(a.total_earned) - Number(a.total_paid);
    return balance >= Number(settings?.min_payout || 0);
  });

  const handlePay = () => {
    addPayout.mutate({
      affiliate_id: form.affiliate_id,
      amount: Number(form.amount),
      method: form.method || undefined,
      reference: form.reference || undefined,
      notes: form.notes || undefined,
    }, {
      onSuccess: () => {
        setOpen(false);
        setForm({ affiliate_id: '', amount: '', method: '', reference: '', notes: '' });
      },
    });
  };

  const selectedAffiliate = affiliates?.find(a => a.id === form.affiliate_id);
  const selectedBalance = selectedAffiliate ? Number(selectedAffiliate.total_earned) - Number(selectedAffiliate.total_paid) : 0;

  return (
    <AdminLayout title="Pembayaran Affiliate">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-bold">Pembayaran Affiliate</h1>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm"><Banknote className="w-4 h-4 mr-1" /> Bayar Komisi</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Bayar Komisi Affiliate</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div>
                <Label>Affiliate (saldo cukup)</Label>
                <Select value={form.affiliate_id} onValueChange={v => setForm(f => ({ ...f, affiliate_id: v }))}>
                  <SelectTrigger><SelectValue placeholder="Pilih affiliate" /></SelectTrigger>
                  <SelectContent>
                    {eligibleAffiliates?.map(a => (
                      <SelectItem key={a.id} value={a.id}>
                        {a.referral_code} — Saldo: Rp {(Number(a.total_earned) - Number(a.total_paid)).toLocaleString('id-ID')}
                        {a.bank_name ? ` | ${a.bank_name} ${a.bank_account_number}` : ''}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {form.affiliate_id && (
                <div className="text-sm text-muted-foreground space-y-1">
                  <p>Saldo tersedia: Rp {selectedBalance.toLocaleString('id-ID')}</p>
                  {selectedAffiliate?.bank_name ? (
                    <p>Rekening: <span className="font-medium text-foreground">{selectedAffiliate.bank_name} - {selectedAffiliate.bank_account_number} a/n {selectedAffiliate.bank_account_name}</span></p>
                  ) : (
                    <p className="text-yellow-600">⚠ Affiliate belum mengisi info rekening</p>
                  )}
                </div>
              )}
              <div>
                <Label>Jumlah Bayar (Rp)</Label>
                <Input type="number" value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} />
              </div>
              <div>
                <Label>Metode</Label>
                <Input placeholder="Transfer BCA, GoPay, dll" value={form.method} onChange={e => setForm(f => ({ ...f, method: e.target.value }))} />
              </div>
              <div>
                <Label>No. Referensi</Label>
                <Input value={form.reference} onChange={e => setForm(f => ({ ...f, reference: e.target.value }))} />
              </div>
              <div>
                <Label>Catatan</Label>
                <Input value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} />
              </div>
              <Button onClick={handlePay} disabled={!form.affiliate_id || !form.amount || addPayout.isPending} className="w-full">Bayar</Button>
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
                <TableHead className="text-right">Jumlah</TableHead>
                <TableHead>Metode</TableHead>
                <TableHead>Referensi</TableHead>
                <TableHead>Tanggal</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {payouts?.map(p => (
                <TableRow key={p.id}>
                  <TableCell className="font-mono text-sm">{(p as any).affiliate_profiles?.referral_code || '-'}</TableCell>
                  <TableCell className="text-right text-sm">Rp {Number(p.amount).toLocaleString('id-ID')}</TableCell>
                  <TableCell className="text-sm">{p.method || '-'}</TableCell>
                  <TableCell className="text-sm">{p.reference || '-'}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{new Date(p.paid_at).toLocaleDateString('id-ID')}</TableCell>
                </TableRow>
              ))}
              {(!payouts || payouts.length === 0) && (
                <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground py-8">Belum ada pembayaran.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </AdminLayout>
  );
}
