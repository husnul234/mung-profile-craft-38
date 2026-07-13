import { MemberLayout } from '@/components/member/MemberLayout';
import { useMemberAuth } from '@/hooks/useMemberAuth';
import { useSubscriptionPlans } from '@/hooks/useSubscriptionPlans';
import { useMyTransactions } from '@/hooks/useSubscriptionTransactions';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Crown, Sparkles, MessageCircle } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

const WA_NUMBER = '6285172385644';

const fmtIDR = (n: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(Number(n || 0));
const fmtDate = (iso?: string | null) => iso ? new Date(iso).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) : '-';

const statusBadge = (s: string) => {
  const map: Record<string, string> = {
    pending: 'bg-amber-500/20 text-amber-500 border-amber-500/30',
    paid: 'bg-emerald-500/20 text-emerald-500 border-emerald-500/30',
    rejected: 'bg-red-500/20 text-red-500 border-red-500/30',
    refunded: 'bg-zinc-500/20 text-zinc-400 border-zinc-500/30',
  };
  return <Badge variant="outline" className={map[s] || ''}>{s}</Badge>;
};

const MemberSubscription = () => {
  const { user, profile } = useMemberAuth();
  const { data: plans, isLoading: loadingPlans } = useSubscriptionPlans(true);
  const { data: txs, isLoading: loadingTx } = useMyTransactions(user?.id);

  const p: any = profile;
  const expiresAt = p?.subscription_expires_at as string | null | undefined;
  const status = p?.subscription_status as string | null | undefined;
  const startedAt = p?.subscription_started_at as string | null | undefined;
  const daysLeft = expiresAt ? Math.ceil((new Date(expiresAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24)) : null;

  const orderWA = (plan: any) => {
    const msg = encodeURIComponent(
      `Halo, saya (${profile?.full_name || user?.email}) ingin berlangganan tier ${plan.tier.toUpperCase()} durasi ${plan.duration_months} bulan (${fmtIDR(plan.price)}).`
    );
    return `https://wa.me/${WA_NUMBER}?text=${msg}`;
  };

  return (
    <MemberLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Langganan Saya</h1>
          <p className="text-muted-foreground text-sm">Kelola dan perpanjang langganan Premium / VIP Anda.</p>
        </div>

        <Card>
          <CardHeader>
            <CardDescription>Status Saat Ini</CardDescription>
            <CardTitle className="flex items-center gap-2">
              Tier <span className="uppercase">{profile?.tier}</span>
              {profile?.tier === 'vip' && <Crown className="w-5 h-5 text-amber-500" />}
              {profile?.tier === 'premium' && <Sparkles className="w-5 h-5 text-blue-500" />}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm grid gap-2 md:grid-cols-3">
            <div><span className="text-muted-foreground">Status: </span><b>{status || 'active'}</b></div>
            <div><span className="text-muted-foreground">Mulai: </span><b>{fmtDate(startedAt)}</b></div>
            <div>
              <span className="text-muted-foreground">Berakhir: </span>
              <b>{fmtDate(expiresAt)}</b>
              {daysLeft !== null && expiresAt && (
                <span className={`ml-2 text-xs ${daysLeft <= 1 ? 'text-red-500' : daysLeft <= 7 ? 'text-amber-500' : 'text-muted-foreground'}`}>
                  ({daysLeft > 0 ? `sisa ${daysLeft} hari` : 'expired'})
                </span>
              )}
            </div>
          </CardContent>
        </Card>

        <div>
          <h2 className="text-lg font-semibold mb-3">Pilih Paket</h2>
          {loadingPlans ? (
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4"><Skeleton className="h-40" /><Skeleton className="h-40" /><Skeleton className="h-40" /><Skeleton className="h-40" /></div>
          ) : (
            <div className="space-y-6">
              {(['premium', 'vip'] as const).map(tier => {
                const list = (plans || []).filter(pl => pl.tier === tier);
                if (list.length === 0) return null;
                return (
                  <div key={tier}>
                    <div className="flex items-center gap-2 mb-2">
                      {tier === 'vip' ? <Crown className="w-4 h-4 text-amber-500" /> : <Sparkles className="w-4 h-4 text-blue-500" />}
                      <h3 className="font-semibold uppercase">{tier}</h3>
                    </div>
                    <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
                      {list.map(pl => (
                        <Card key={pl.id} className={tier === 'vip' ? 'border-amber-500/40' : 'border-blue-500/40'}>
                          <CardHeader>
                            <CardDescription>{pl.label || `${pl.duration_months} bulan`}</CardDescription>
                            <CardTitle className="text-xl">{fmtIDR(pl.price)}</CardTitle>
                          </CardHeader>
                          <CardContent>
                            <Button asChild className="w-full" variant={tier === 'vip' ? 'default' : 'outline'}>
                              <a href={orderWA(pl)} target="_blank" rel="noreferrer">
                                <MessageCircle className="w-4 h-4 mr-1.5" /> Pesan via WA
                              </a>
                            </Button>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <Card>
          <CardHeader><CardTitle>Riwayat Transaksi</CardTitle></CardHeader>
          <CardContent>
            {loadingTx ? <Skeleton className="h-40" /> : (txs && txs.length > 0) ? (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Tanggal</TableHead>
                      <TableHead>Tier</TableHead>
                      <TableHead>Durasi</TableHead>
                      <TableHead>Nominal</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Berlaku Hingga</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {txs.map(t => (
                      <TableRow key={t.id}>
                        <TableCell>{fmtDate(t.created_at)}</TableCell>
                        <TableCell className="uppercase">{t.tier}</TableCell>
                        <TableCell>{t.duration_months} bln</TableCell>
                        <TableCell>{fmtIDR(t.amount)}</TableCell>
                        <TableCell>{statusBadge(t.status)}</TableCell>
                        <TableCell>{fmtDate(t.expires_at)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">Belum ada transaksi.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </MemberLayout>
  );
};

export default MemberSubscription;
