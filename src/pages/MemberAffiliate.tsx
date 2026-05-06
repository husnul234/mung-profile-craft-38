import React, { useState, useEffect } from 'react';
import { MemberLayout } from '@/components/member/MemberLayout';
import { useAffiliateProfile, useAffiliateConversions, useAffiliatePayouts, useAffiliateSettings, useCreateAffiliateProfile, useUpdateBankInfo } from '@/hooks/useAffiliate';
import { useProducts } from '@/hooks/useProducts';
import { useActiveContests, useRecentContests, useContestLeaderboard, useContestProducts } from '@/hooks/useAffiliateContests';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { MousePointerClick, ShoppingCart, Clock, Banknote, Save, Trophy, MessageCircle, AlertCircle, Timer, CheckCircle2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AffiliateExternalLinksCard } from '@/components/member/AffiliateExternalLinksCard';

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-500/20 text-yellow-700',
  approved: 'bg-green-500/20 text-green-700',
  rejected: 'bg-red-500/20 text-red-700',
  paid: 'bg-blue-500/20 text-blue-700',
};

export default function MemberAffiliate() {
  const { data: profile, isLoading } = useAffiliateProfile();
  const { data: settings } = useAffiliateSettings();
  const { data: conversions } = useAffiliateConversions(profile?.id);
  const { data: payouts } = useAffiliatePayouts(profile?.id);
  const { data: products } = useProducts();
  const { data: activeContests } = useActiveContests();
  const { data: recentContests } = useRecentContests();
  const { toast } = useToast();
  const createProfile = useCreateAffiliateProfile();
  const updateBank = useUpdateBankInfo();
  const [bankForm, setBankForm] = useState({ bank_name: '', bank_account_number: '', bank_account_name: '' });
  const [bankFormInit, setBankFormInit] = useState(false);

  useEffect(() => {
    if (profile && !bankFormInit) {
      setBankForm({
        bank_name: profile.bank_name || '',
        bank_account_number: profile.bank_account_number || '',
        bank_account_name: profile.bank_account_name || '',
      });
      setBankFormInit(true);
    }
  }, [profile, bankFormInit]);

  useEffect(() => {
    if (!isLoading && !profile && !createProfile.isPending && !createProfile.isSuccess) {
      createProfile.mutate();
    }
  }, [isLoading, profile, createProfile.isPending, createProfile.isSuccess]);

  const refCode = profile?.custom_alias || profile?.referral_code || '';

  const pendingCommission = conversions
    ?.filter(c => c.status === 'pending' || c.status === 'approved')
    .reduce((sum, c) => sum + Number(c.commission_amount), 0) || 0;

  const totalPoints = conversions
    ?.filter(c => c.status === 'approved' || c.status === 'paid')
    .reduce((sum, c) => sum + ((c as any).points || 0), 0) || 0;

  if (isLoading) {
    return (
      <MemberLayout>
        <div className="space-y-4">
          <Skeleton className="h-8 w-48" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[1,2,3,4].map(i => <Skeleton key={i} className="h-24" />)}
          </div>
        </div>
      </MemberLayout>
    );
  }

  if (!settings?.is_active) {
    return (
      <MemberLayout>
        <div className="text-center py-12 text-muted-foreground">
          Fitur affiliate sedang tidak aktif.
        </div>
      </MemberLayout>
    );
  }

  if (!profile || createProfile.isPending) {
    return (
      <MemberLayout>
        <div className="space-y-4">
          <Skeleton className="h-8 w-48" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[1,2,3,4].map(i => <Skeleton key={i} className="h-24" />)}
          </div>
        </div>
      </MemberLayout>
    );
  }

  const allContests = [
    ...(activeContests || []).map(c => ({ ...c, _status: 'active' as const })),
    ...(recentContests || []).map(c => ({ ...c, _status: 'finished' as const })),
  ];

  return (
    <MemberLayout>
      <h1 className="text-xl font-bold mb-4">Affiliate Dashboard</h1>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
        <Card>
          <CardContent className="p-4 text-center">
            <MousePointerClick className="w-5 h-5 mx-auto mb-1 text-muted-foreground" />
            <p className="text-2xl font-bold">{profile.total_clicks}</p>
            <p className="text-xs text-muted-foreground">Total Klik</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <ShoppingCart className="w-5 h-5 mx-auto mb-1 text-muted-foreground" />
            <p className="text-2xl font-bold">{profile.total_conversions}</p>
            <p className="text-xs text-muted-foreground">Konversi</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Trophy className="w-5 h-5 mx-auto mb-1 text-yellow-500" />
            <p className="text-2xl font-bold">{totalPoints}</p>
            <p className="text-xs text-muted-foreground">Total Poin</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Clock className="w-5 h-5 mx-auto mb-1 text-muted-foreground" />
            <p className="text-2xl font-bold">Rp {pendingCommission.toLocaleString('id-ID')}</p>
            <p className="text-xs text-muted-foreground">Komisi Pending</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Banknote className="w-5 h-5 mx-auto mb-1 text-muted-foreground" />
            <p className="text-2xl font-bold">Rp {Number(profile.total_paid).toLocaleString('id-ID')}</p>
            <p className="text-xs text-muted-foreground">Total Dibayar</p>
          </CardContent>
        </Card>
      </div>

      {/* WhatsApp Group */}
      <Card className="mb-6 border-green-500/30 bg-green-500/5">
        <CardHeader><CardTitle className="text-base flex items-center gap-2"><MessageCircle className="w-4 h-4 text-green-600" /> Grup WhatsApp Affiliate</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-muted-foreground">Gabung ke grup WhatsApp khusus affiliate untuk koordinasi kontes, info terbaru, dan diskusi strategi promosi.</p>
          <Button asChild size="sm" className="bg-green-600 hover:bg-green-700">
            <a href="https://chat.whatsapp.com/ElSLVtSnyQy9CrXc1qjA2o" target="_blank" rel="noopener noreferrer">
              <MessageCircle className="w-4 h-4 mr-1" /> Gabung Grup WA
            </a>
          </Button>
        </CardContent>
      </Card>

      {/* Active + Recent Contests */}
      {allContests.length > 0 && (
        <div className="mb-6 space-y-4">
          {allContests.map(contest => (
            <ContestCard key={contest.id} contest={contest} profileId={profile.id} isFinished={contest._status === 'finished'} />
          ))}
        </div>
      )}

      {/* Link Referral - Disabled */}
      <Card className="mb-6 opacity-60">
        <CardHeader><CardTitle className="text-base flex items-center gap-2"><AlertCircle className="w-4 h-4 text-yellow-500" /> Link Referral</CardTitle></CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">Fitur link referral sedang dalam proses integrasi payment gateway. Saat ini pencatatan konversi dilakukan secara manual oleh admin.</p>
          <p className="text-sm text-muted-foreground mt-1">Kode referral kamu: <span className="font-mono font-bold text-foreground">{refCode}</span></p>
        </CardContent>
      </Card>

      {/* Bank Info */}
      <Card className="mb-6">
        <CardHeader><CardTitle className="text-base">Informasi Rekening</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-muted-foreground">Isi data rekening agar admin bisa transfer komisi ke kamu.</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <Label>Nama Bank</Label>
              <Input placeholder="BCA, BRI, Mandiri, dll" value={bankForm.bank_name} onChange={e => setBankForm(f => ({ ...f, bank_name: e.target.value }))} />
            </div>
            <div>
              <Label>No. Rekening</Label>
              <Input placeholder="1234567890" value={bankForm.bank_account_number} onChange={e => setBankForm(f => ({ ...f, bank_account_number: e.target.value }))} />
            </div>
            <div>
              <Label>Nama Pemilik Rekening</Label>
              <Input placeholder="Nama sesuai buku tabungan" value={bankForm.bank_account_name} onChange={e => setBankForm(f => ({ ...f, bank_account_name: e.target.value }))} />
            </div>
          </div>
          <Button
            size="sm"
            onClick={() => {
              updateBank.mutate(bankForm, {
                onSuccess: () => toast({ title: 'Info rekening disimpan!' }),
              });
            }}
            disabled={updateBank.isPending}
          >
            <Save className="w-4 h-4 mr-1" /> Simpan Rekening
          </Button>
        </CardContent>
      </Card>

      <Card className="mb-6">
        <CardHeader><CardTitle className="text-base">Riwayat Konversi</CardTitle></CardHeader>
        <CardContent>
          {conversions && conversions.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                 <TableHead>Produk</TableHead>
                  <TableHead>Jumlah</TableHead>
                  <TableHead>Komisi</TableHead>
                  <TableHead>Poin</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Tanggal</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {conversions.map(c => (
                  <TableRow key={c.id}>
                    <TableCell className="text-sm">{(c as any).products?.title || '-'}</TableCell>
                    <TableCell className="text-sm">Rp {Number(c.sale_amount).toLocaleString('id-ID')}</TableCell>
                    <TableCell className="text-sm">Rp {Number(c.commission_amount).toLocaleString('id-ID')}</TableCell>
                    <TableCell className="text-sm font-bold">{(c as any).points || 0}</TableCell>
                    <TableCell><Badge className={statusColors[c.status] || ''}>{c.status}</Badge></TableCell>
                    <TableCell className="text-sm text-muted-foreground">{new Date(c.created_at).toLocaleDateString('id-ID')}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-4">Belum ada konversi.</p>
          )}
        </CardContent>
      </Card>

      {/* Payouts */}
      <Card>
        <CardHeader><CardTitle className="text-base">Riwayat Pembayaran</CardTitle></CardHeader>
        <CardContent>
          {payouts && payouts.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Jumlah</TableHead>
                  <TableHead>Metode</TableHead>
                  <TableHead>Referensi</TableHead>
                  <TableHead>Tanggal</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payouts.map(p => (
                  <TableRow key={p.id}>
                    <TableCell className="text-sm">Rp {Number(p.amount).toLocaleString('id-ID')}</TableCell>
                    <TableCell className="text-sm">{p.method || '-'}</TableCell>
                    <TableCell className="text-sm">{p.reference || '-'}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{new Date(p.paid_at).toLocaleDateString('id-ID')}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-4">Belum ada pembayaran.</p>
          )}
        </CardContent>
      </Card>
    </MemberLayout>
  );
}

function ContestCard({ contest, profileId, isFinished }: { contest: any; profileId: string; isFinished: boolean }) {
  const { data } = useContestLeaderboard(contest.id);
  const { data: contestProducts } = useContestProducts(contest.id);
  const [timeLeft, setTimeLeft] = useState('');

  useEffect(() => {
    if (isFinished) { setTimeLeft('Selesai'); return; }
    const calc = () => {
      const end = new Date(contest.end_date).getTime();
      const now = Date.now();
      const diff = end - now;
      if (diff <= 0) { setTimeLeft('Selesai'); return; }
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      setTimeLeft(`${d}h ${h}j ${m}m`);
    };
    calc();
    const interval = setInterval(calc, 60000);
    return () => clearInterval(interval);
  }, [contest.end_date, isFinished]);

  const myRank = data?.leaderboard?.findIndex(e => e.affiliate_id === profileId);
  const myEntry = myRank !== undefined && myRank >= 0 ? data?.leaderboard?.[myRank] : null;

  return (
    <Card className={isFinished ? 'border-muted bg-muted/30' : 'border-yellow-500/30 bg-yellow-500/5'}>
      <CardHeader>
        <CardTitle className="text-base flex items-center gap-2">
          {isFinished ? <CheckCircle2 className="w-5 h-5 text-muted-foreground" /> : <Trophy className="w-5 h-5 text-yellow-500" />}
          {contest.title}
          {isFinished && <Badge variant="secondary" className="text-xs">Selesai</Badge>}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {contest.description && <p className="text-sm text-muted-foreground">{contest.description}</p>}
        {!isFinished && (
          <div className="flex items-center gap-2 text-sm">
            <Timer className="w-4 h-4" />
            <span className="font-medium">Sisa waktu: {timeLeft}</span>
          </div>
        )}
        {contestProducts && contestProducts.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {contestProducts.map((cp: any) => (
              <Badge key={cp.product_id} variant="secondary" className="text-xs">{cp.products?.title}</Badge>
            ))}
          </div>
        )}
        {myEntry && (
          <p className="text-sm font-semibold">Peringkat kamu: #{myRank! + 1} ({myEntry.total_points} poin)</p>
        )}

        {/* Bonus Info */}
        <div className="grid grid-cols-2 gap-3 text-sm">
          {(contest.daily_bonus as any[])?.length > 0 && (
            <div>
              <p className="font-medium mb-1">Bonus Harian:</p>
              {(contest.daily_bonus as any[]).map((b: any, i: number) => (
                <p key={i} className="text-muted-foreground">Rank {b.rank}: Rp {Number(b.bonus).toLocaleString('id-ID')}</p>
              ))}
            </div>
          )}
          {(contest.final_bonus as any[])?.length > 0 && (
            <div>
              <p className="font-medium mb-1">Bonus Akhir:</p>
              {(contest.final_bonus as any[]).map((b: any, i: number) => (
                <p key={i} className="text-muted-foreground">Rank {b.rank}: Rp {Number(b.bonus).toLocaleString('id-ID')}</p>
              ))}
            </div>
          )}
        </div>

        {/* Leaderboard */}
        <div>
          <p className="font-medium text-sm mb-2">🏆 Leaderboard Top 10</p>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">#</TableHead>
                <TableHead>Nama</TableHead>
                <TableHead className="text-right">Poin</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data?.leaderboard?.slice(0, 10).map((entry, idx) => (
                <TableRow key={entry.affiliate_id} className={entry.affiliate_id === profileId ? 'bg-yellow-500/10' : ''}>
                  <TableCell className="font-bold">{idx + 1}</TableCell>
                  <TableCell>{entry.affiliate_id === profileId ? `${entry.name} (Kamu)` : entry.name}</TableCell>
                  <TableCell className="text-right font-bold">{entry.total_points}</TableCell>
                </TableRow>
              ))}
              {(!data?.leaderboard?.length) && (
                <TableRow><TableCell colSpan={3} className="text-center text-muted-foreground py-4">Belum ada data.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
