import React from 'react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { useAllAffiliates, useAllConversions } from '@/hooks/useAffiliateAdmin';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';
import { useState } from 'react';

export default function AdminAffiliateMembers() {
  const { data: affiliates, isLoading } = useAllAffiliates();
  const { data: conversions } = useAllConversions();
  const [search, setSearch] = useState('');

  // Calculate total points per affiliate from approved/paid conversions
  const pointsMap = React.useMemo(() => {
    const map: Record<string, number> = {};
    conversions?.forEach(c => {
      if (c.status === 'approved' || c.status === 'paid') {
        map[c.affiliate_id] = (map[c.affiliate_id] || 0) + ((c as any).points || 0);
      }
    });
    return map;
  }, [conversions]);

  const filtered = affiliates?.filter(a => {
    const q = search.toLowerCase();
    return a.referral_code.toLowerCase().includes(q) ||
      (a.custom_alias || '').toLowerCase().includes(q) ||
      ((a as any).full_name || '').toLowerCase().includes(q);
  });

  return (
    <AdminLayout title="Daftar Affiliate">
      <h1 className="text-xl font-bold mb-4">Daftar Affiliate</h1>

      <div className="flex gap-2 mb-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Cari kode referral..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-4 space-y-2">{[1,2,3].map(i => <Skeleton key={i} className="h-10 w-full" />)}</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nama</TableHead>
                  <TableHead>Kode Referral</TableHead>
                  <TableHead>Alias</TableHead>
                  <TableHead>Rekening</TableHead>
                  <TableHead className="text-right">Klik</TableHead>
                  <TableHead className="text-right">Konversi</TableHead>
                  <TableHead className="text-right">Poin</TableHead>
                  <TableHead className="text-right">Earned</TableHead>
                  <TableHead className="text-right">Paid</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered?.map(a => (
                  <TableRow key={a.id}>
                    <TableCell className="font-medium">{(a as any).full_name || '-'}</TableCell>
                    <TableCell className="font-mono text-sm">{a.referral_code}</TableCell>
                    <TableCell className="text-sm">{a.custom_alias || '-'}</TableCell>
                    <TableCell className="text-sm">
                      {a.bank_name ? `${a.bank_name} - ${a.bank_account_number} (${a.bank_account_name})` : <span className="text-muted-foreground">Belum diisi</span>}
                    </TableCell>
                    <TableCell className="text-right">{a.total_clicks}</TableCell>
                    <TableCell className="text-right">{a.total_conversions}</TableCell>
                    <TableCell className="text-right font-bold">{pointsMap[a.id] || 0}</TableCell>
                    <TableCell className="text-right">Rp {Number(a.total_earned).toLocaleString('id-ID')}</TableCell>
                    <TableCell className="text-right">Rp {Number(a.total_paid).toLocaleString('id-ID')}</TableCell>
                  </TableRow>
                ))}
                {(!filtered || filtered.length === 0) && (
                  <TableRow><TableCell colSpan={9} className="text-center text-muted-foreground py-8">Belum ada affiliate.</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </AdminLayout>
  );
}
