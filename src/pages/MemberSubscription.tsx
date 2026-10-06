import { MemberLayout } from '@/components/member/MemberLayout';
import { useMemberAuth } from '@/hooks/useMemberAuth';
import { useSubscriptionPlans, type SubscriptionPlan } from '@/hooks/useSubscriptionPlans';
import { useMyTransactions } from '@/hooks/useSubscriptionTransactions';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger,
} from '@/components/ui/accordion';
import { Crown, Sparkles, MessageCircle, Check, Star, Trophy, User } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { cn } from '@/lib/utils';

const WA_NUMBER = '6288228511309';

const fmtIDR = (n: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(Number(n || 0));
const fmtDate = (iso?: string | null) =>
  iso ? new Date(iso).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) : '-';

const durationLabel = (m: number) => {
  if (m === 1) return '1 Bulan';
  if (m === 12) return '1 Tahun';
  return `${m} Bulan`;
};

const statusBadge = (s: string) => {
  const map: Record<string, string> = {
    pending: 'bg-amber-500/20 text-amber-500 border-amber-500/30',
    paid: 'bg-emerald-500/20 text-emerald-500 border-emerald-500/30',
    rejected: 'bg-red-500/20 text-red-500 border-red-500/30',
    refunded: 'bg-zinc-500/20 text-zinc-400 border-zinc-500/30',
  };
  return <Badge variant="outline" className={map[s] || ''}>{s}</Badge>;
};

const freeBenefits = [
  'Akses ke bank prompt dasar',
  'Tutorial pemula',
  'HTML Pages hingga 1 halaman',
  'Akses komunitas publik',
  'Update reguler',
];
const freeBonus: string[] = [];

const premiumBenefits = [
  'Bank Prompt kurasi',
  'Tutorial lanjutan',
  'Template promosi',
  'AI Skills & Free Apps',
  'Akses GitHub Repos',
  'HTML Pages hingga 10 halaman',
  'Konten premium lainnya',
];
const premiumBonus = [
  'Diskon 10% semua kursus',
  'Diskon 15% sesi privat',
];

const vipBenefits = [
  'Semua fitur Premium',
  'Unlimited HTML Pages',
  'Prompt eksklusif',
  'Update lebih awal',
  'Request topik prompt',
  'Template siap pakai',
  'Early access tools & aplikasi baru',
  'Prioritas sesi privat',
];
const vipBonus = ['Diskon 20% semua kursus & sesi privat'];

const faqs = [
  { q: 'Apakah akses langsung aktif?', a: 'Ya, setelah pembayaran dikonfirmasi oleh admin, akses membership langsung aktif di akun Anda.' },
  { q: 'Bagaimana jika masa aktif habis?', a: 'Anda dapat memperpanjang kapan saja. Jika belum diperpanjang, akun otomatis kembali ke tier Free tanpa kehilangan data.' },
  { q: 'Apakah semua update termasuk?', a: 'Ya, selama masa membership aktif Anda mendapatkan semua update konten dan fitur baru sesuai tier.' },
];

const buildWA = (plan: SubscriptionPlan, fullName?: string) => {
  const tierLabel = plan.tier.toUpperCase();
  const dur = durationLabel(plan.duration_months);
  const price = fmtIDR(plan.price);
  const greet = fullName ? `Halo Kak, saya ${fullName}` : 'Halo Kak, saya';
  const msg = `${greet} ingin daftar Membership ${tierLabel} ${dur} (${price}).\nMohon informasi proses pembayarannya.\nTerima kasih.`;
  return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`;
};

// Highlight rules
const isRecommended = (p: SubscriptionPlan) =>
  (p.tier === 'premium' && p.duration_months === 6) || (p.tier === 'vip' && p.duration_months === 12);
const badgeFor = (p: SubscriptionPlan) => {
  if (p.tier === 'premium' && p.duration_months === 6) return { label: 'Paling Populer', icon: Star };
  if (p.tier === 'vip' && p.duration_months === 12) return { label: 'Best Value', icon: Trophy };
  return null;
};

function BenefitCard({
  tier, title, description, benefits, bonus,
}: {
  tier: 'free' | 'premium' | 'vip';
  title: string;
  description: string;
  benefits: string[];
  bonus: string[];
}) {
  const isVip = tier === 'vip';
  const isPremium = tier === 'premium';
  
  return (
    <div
      className={cn(
        'relative rounded-3xl p-6 md:p-8 border transition-shadow',
        isVip
          ? 'bg-gradient-to-br from-amber-500/10 via-background to-background border-amber-500/40 shadow-[0_8px_30px_-12px_rgba(245,158,11,0.35)]'
          : isPremium
          ? 'bg-gradient-to-br from-blue-500/5 via-background to-background border-blue-500/30 shadow-sm'
          : 'bg-gradient-to-br from-zinc-500/5 via-background to-background border-zinc-500/30 shadow-sm'
      )}
    >
      <div className="flex items-center gap-2 mb-3">
        {isVip ? <Crown className="w-5 h-5 text-amber-500" /> : isPremium ? <Sparkles className="w-5 h-5 text-blue-500" /> : <User className="w-5 h-5 text-zinc-500" />}
        <h3 className={cn('text-xl font-bold tracking-tight', isVip ? 'text-amber-600 dark:text-amber-400' : isPremium ? 'text-blue-600 dark:text-blue-400' : 'text-zinc-600 dark:text-zinc-400')}>
          {title}
        </h3>
      </div>
      <p className="text-sm text-muted-foreground mb-5 leading-relaxed">{description}</p>
      <ul className="space-y-2.5 mb-5">
        {benefits.map(b => (
          <li key={b} className="flex items-start gap-2 text-sm">
            <Check className={cn('w-4 h-4 mt-0.5 shrink-0', isVip ? 'text-amber-500' : isPremium ? 'text-blue-500' : 'text-zinc-500')} />
            <span>{b}</span>
          </li>
        ))}
      </ul>
      {bonus.length > 0 && (
        <div className={cn('rounded-2xl p-4 border', isVip ? 'border-amber-500/30 bg-amber-500/5' : isPremium ? 'border-blue-500/20 bg-blue-500/5' : 'border-zinc-500/20 bg-zinc-500/5')}>
          <p className="text-xs font-semibold uppercase tracking-wider mb-2 text-muted-foreground">
            Bonus paket 6 bulan & 1 tahun
          </p>
          <ul className="space-y-1.5">
            {bonus.map(b => (
              <li key={b} className="text-sm flex items-start gap-2">
                <span className={cn('mt-1 w-1.5 h-1.5 rounded-full shrink-0', isVip ? 'bg-amber-500' : isPremium ? 'bg-blue-500' : 'bg-zinc-500')} />
                <span>{b}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function PricingCard({ plan, fullName }: { plan: SubscriptionPlan; fullName?: string }) {
  const isVip = plan.tier === 'vip';
  const recommended = isRecommended(plan);
  const badge = badgeFor(plan);

  return (
    <div
      className={cn(
        'relative rounded-3xl border bg-card p-6 md:p-7 flex flex-col transition-all duration-200',
        'hover:shadow-lg hover:-translate-y-0.5',
        recommended
          ? isVip
            ? 'border-amber-500/60 shadow-[0_10px_40px_-12px_rgba(245,158,11,0.45)] md:scale-[1.03]'
            : 'border-blue-500/60 shadow-[0_10px_40px_-12px_rgba(59,130,246,0.4)] md:scale-[1.03]'
          : 'border-border/70'
      )}
    >
      {badge && (
        <div
          className={cn(
            'absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1 shadow-sm',
            isVip
              ? 'bg-gradient-to-r from-amber-500 to-yellow-400 text-black'
              : 'bg-gradient-to-r from-blue-500 to-indigo-500 text-white'
          )}
        >
          <badge.icon className="w-3 h-3" /> {badge.label}
        </div>
      )}
      <div className="flex items-center gap-2 mb-1">
        {isVip ? <Crown className="w-4 h-4 text-amber-500" /> : <Sparkles className="w-4 h-4 text-blue-500" />}
        <span className={cn('text-xs font-semibold uppercase tracking-wider', isVip ? 'text-amber-600 dark:text-amber-400' : 'text-blue-600 dark:text-blue-400')}>
          {plan.tier}
        </span>
      </div>
      <div className="text-sm text-muted-foreground mb-3">{plan.label || durationLabel(plan.duration_months)}</div>
      <div className="mb-6">
        <div className="text-3xl md:text-4xl font-bold tracking-tight">{fmtIDR(plan.price)}</div>
        <div className="text-xs text-muted-foreground mt-1">/ {durationLabel(plan.duration_months).toLowerCase()}</div>
      </div>
      <Button
        asChild
        className={cn(
          'w-full mt-auto rounded-xl h-11',
          isVip && recommended && 'bg-gradient-to-r from-amber-500 to-yellow-400 text-black hover:opacity-90'
        )}
        variant={recommended ? 'default' : 'outline'}
      >
        <a href={buildWA(plan, fullName)} target="_blank" rel="noreferrer">
          <MessageCircle className="w-4 h-4 mr-1.5" /> Pesan via WhatsApp
        </a>
      </Button>
    </div>
  );
}

const MemberSubscription = () => {
  const { user, profile } = useMemberAuth();
  const { data: plans, isLoading: loadingPlans } = useSubscriptionPlans(true);
  const { data: txs, isLoading: loadingTx } = useMyTransactions(user?.id);

  const p: any = profile;
  const expiresAt = p?.subscription_expires_at as string | null | undefined;
  const status = p?.subscription_status as string | null | undefined;
  const startedAt = p?.subscription_started_at as string | null | undefined;
  const daysLeft = expiresAt ? Math.ceil((new Date(expiresAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24)) : null;

  const premiumPlans = (plans || []).filter(pl => pl.tier === 'premium').sort((a, b) => a.duration_months - b.duration_months);
  const vipPlans = (plans || []).filter(pl => pl.tier === 'vip').sort((a, b) => a.duration_months - b.duration_months);

  return (
    <MemberLayout>
      <div className="space-y-12 md:space-y-16 pb-8">
        {/* HERO */}
        <section className="text-center pt-4 md:pt-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Badge variant="outline" className="rounded-full px-3 py-1 bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30">
              <Sparkles className="w-3 h-3 mr-1" /> Premium
            </Badge>
            <Badge variant="outline" className="rounded-full px-3 py-1 bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30">
              <Crown className="w-3 h-3 mr-1" /> VIP
            </Badge>
          </div>
          <h1 className="text-3xl md:text-5xl font-bold tracking-tight mb-3">
            Membership <span className="bg-gradient-to-r from-blue-500 via-indigo-500 to-amber-500 bg-clip-text text-transparent">pakhusnul.id</span>
          </h1>
          <p className="text-muted-foreground text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
            Belajar AI lebih cepat dengan koleksi Bank Prompt, AI Skills, Free Apps, tutorial, dan GitHub Repos.
          </p>
        </section>

        {/* STATUS */}
        <Card className="rounded-2xl border-border/70">
          <CardHeader>
            <CardDescription>Status Langganan Saat Ini</CardDescription>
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
                <span className={cn('ml-2 text-xs', daysLeft <= 1 ? 'text-red-500' : daysLeft <= 7 ? 'text-amber-500' : 'text-muted-foreground')}>
                  ({daysLeft > 0 ? `sisa ${daysLeft} hari` : 'expired'})
                </span>
              )}
            </div>
          </CardContent>
        </Card>

        {/* BENEFIT COMPARISON */}
        <section>
          <div className="text-center mb-8">
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight">Bandingkan Benefit</h2>
            <p className="text-muted-foreground text-sm mt-2">Pilih tier yang paling sesuai dengan kebutuhanmu.</p>
          </div>
          <div className="grid gap-5 lg:grid-cols-3 md:grid-cols-2">
            <BenefitCard
              tier="free"
              title="FREE"
              description="Cocok untuk pemula yang ingin mulai mengeksplorasi dan belajar dasar-dasar AI."
              benefits={freeBenefits}
              bonus={freeBonus}
            />
            <BenefitCard
              tier="premium"
              title="PREMIUM"
              description="Cocok untuk sebagian besar pengguna yang ingin mengembangkan skill AI secara konsisten."
              benefits={premiumBenefits}
              bonus={premiumBonus}
            />
            <BenefitCard
              tier="vip"
              title="VIP"
              description="Semua fitur Premium ditambah akses eksklusif untuk pengguna yang ingin selalu mendapatkan update paling awal."
              benefits={vipBenefits}
              bonus={vipBonus}
            />
          </div>
        </section>

        {/* PRICING */}
        <section>
          <div className="text-center mb-8">
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight">Pilih Paket</h2>
            <p className="text-muted-foreground text-sm mt-2">Bayar sekali, akses langsung aktif setelah konfirmasi.</p>
          </div>

          {loadingPlans ? (
            <div className="grid gap-5 md:grid-cols-2">
              <Skeleton className="h-64 rounded-3xl" />
              <Skeleton className="h-64 rounded-3xl" />
              <Skeleton className="h-64 rounded-3xl" />
              <Skeleton className="h-64 rounded-3xl" />
            </div>
          ) : (
            <div className="space-y-10">
              {premiumPlans.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-5">
                    <Sparkles className="w-4 h-4 text-blue-500" />
                    <h3 className="font-semibold uppercase tracking-wider text-sm text-blue-600 dark:text-blue-400">Premium</h3>
                  </div>
                  <div className="grid gap-6 md:gap-5 md:grid-cols-2 lg:grid-cols-4 pt-3">
                    {premiumPlans.map(pl => (
                      <PricingCard key={pl.id} plan={pl} fullName={profile?.full_name} />
                    ))}
                  </div>
                </div>
              )}
              {vipPlans.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-5">
                    <Crown className="w-4 h-4 text-amber-500" />
                    <h3 className="font-semibold uppercase tracking-wider text-sm text-amber-600 dark:text-amber-400">VIP</h3>
                  </div>
                  <div className="grid gap-6 md:gap-5 md:grid-cols-2 lg:grid-cols-4 pt-3">
                    {vipPlans.map(pl => (
                      <PricingCard key={pl.id} plan={pl} fullName={profile?.full_name} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>

        {/* FAQ */}
        <section>
          <div className="text-center mb-6">
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight">Pertanyaan Umum</h2>
          </div>
          <div className="max-w-2xl mx-auto">
            <Accordion type="single" collapsible className="w-full">
              {faqs.map((f, i) => (
                <AccordionItem key={i} value={`faq-${i}`} className="border border-border/70 rounded-2xl mb-3 px-5 data-[state=open]:shadow-sm">
                  <AccordionTrigger className="text-left text-sm md:text-base font-medium hover:no-underline">
                    {f.q}
                  </AccordionTrigger>
                  <AccordionContent className="text-sm text-muted-foreground leading-relaxed">
                    {f.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>

        {/* HISTORY */}
        <Card className="rounded-2xl border-border/70">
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
