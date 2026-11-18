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
            <>
              {/* Mobile Card View */}
              <div className="md:hidden divide-y divide-border">
                {(!filtered || filtered.length === 0) ? (
                  <p className="text-center text-sm text-muted-foreground py-8">Belum ada affiliate.</p>
                ) : (
                  filtered.map(a => (
                    <div key={a.id} className="p-4 space-y-2.5 text-xs">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-bold text-sm truncate">{(a as any).full_name || '-'}</p>
                          <p className="font-mono text-primary">{a.referral_code}{a.custom_alias ? ` (${a.custom_alias})` : ''}</p>
                        </div>
                        <span className="font-bold text-xs px-2 py-0.5 rounded bg-muted shrink-0">
                          {pointsMap[a.id] || 0} Poin
                        </span>
                      </div>
                      <p className="text-muted-foreground">
                        Rek: {a.bank_name ? `${a.bank_name} - ${a.bank_account_number} (${a.bank_account_name})` : 'Belum diisi'}
                      </p>
                      <div className="grid grid-cols-2 gap-2 p-2.5 rounded-lg bg-muted/40">
                        <div>
                          <span className="text-[10px] text-muted-foreground block">Klik / Konversi</span>
                          <span className="font-semibold">{a.total_clicks} / {a.total_conversions}</span>
                        </div>
                        <div className="text-right">
                          <span className="text-[10px] text-muted-foreground block">Earned / Paid</span>
                          <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                            Rp {Number(a.total_earned).toLocaleString('id-ID')}
                          </span>
                          <span className="text-[10px] text-muted-foreground block">
                            Paid: Rp {Number(a.total_paid).toLocaleString('id-ID')}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Desktop Table */}
              <div className="hidden md:block overflow-x-auto">
                <Table className="min-w-[780px]">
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
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </AdminLayout>
  );
}
