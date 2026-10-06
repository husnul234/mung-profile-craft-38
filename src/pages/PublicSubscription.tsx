import React from 'react';
import { PublicLayout } from '@/components/public/PublicLayout';
import { useSubscriptionPlans, type SubscriptionPlan } from '@/hooks/useSubscriptionPlans';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger,
} from '@/components/ui/accordion';
import { Crown, Sparkles, MessageCircle, Check, Star, Trophy, User, ArrowRight, Zap, Target } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useNavigate } from 'react-router-dom';

const WA_NUMBER = '6288228511309';

const fmtIDR = (n: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(Number(n || 0));

const durationLabel = (m: number) => {
  if (m === 1) return '1 Bulan';
  if (m === 12) return '1 Tahun';
  return `${m} Bulan`;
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
  { q: 'Apakah ini untuk pemula?', a: 'Tentu saja! Kami memiliki materi dan bank prompt dasar yang sangat cocok untuk Anda yang baru memulai perjalanan di dunia AI.' },
  { q: 'Bagaimana cara pembayarannya?', a: 'Saat ini pembayaran dilakukan via transfer bank atau e-wallet (GoPay, OVO, dll) yang akan diinformasikan setelah Anda klik tombol pesan via WhatsApp.' },
  { q: 'Apakah akses langsung aktif?', a: 'Ya, setelah pembayaran dikonfirmasi oleh admin (biasanya maksimal 1x24 jam), akses membership Anda akan langsung aktif.' },
  { q: 'Apakah saya bisa upgrade dari Premium ke VIP di tengah jalan?', a: 'Tentu bisa. Silakan hubungi admin kami untuk perhitungan proratanya.' },
];

const buildWA = (plan: SubscriptionPlan) => {
  const tierLabel = plan.tier.toUpperCase();
  const dur = durationLabel(plan.duration_months);
  const price = fmtIDR(plan.price);
  const msg = `Halo Kak, saya ingin daftar Membership ${tierLabel} ${dur} (${price}).\nMohon informasi proses pembayarannya.\nTerima kasih.`;
  return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`;
};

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
        'relative rounded-3xl p-6 md:p-8 border transition-shadow h-full flex flex-col',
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
      <ul className="space-y-2.5 mb-5 flex-1">
        {benefits.map(b => (
          <li key={b} className="flex items-start gap-2 text-sm">
            <Check className={cn('w-4 h-4 mt-0.5 shrink-0', isVip ? 'text-amber-500' : isPremium ? 'text-blue-500' : 'text-zinc-500')} />
            <span>{b}</span>
          </li>
        ))}
      </ul>
      {bonus.length > 0 && (
        <div className={cn('rounded-2xl p-4 border mt-auto', isVip ? 'border-amber-500/30 bg-amber-500/5' : isPremium ? 'border-blue-500/20 bg-blue-500/5' : 'border-zinc-500/20 bg-zinc-500/5')}>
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

function PricingCard({ plan }: { plan: SubscriptionPlan }) {
  const isVip = plan.tier === 'vip';
  const recommended = isRecommended(plan);
  const badge = badgeFor(plan);

  return (
    <div
      className={cn(
        'relative rounded-3xl border bg-card p-6 flex flex-col transition-all duration-200 h-full',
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
        <div className="text-3xl font-bold tracking-tight">{fmtIDR(plan.price)}</div>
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
        <a href={buildWA(plan)} target="_blank" rel="noreferrer">
          <MessageCircle className="w-4 h-4 mr-1.5" /> Pesan via WhatsApp
        </a>
      </Button>
    </div>
  );
}

const PublicSubscription = () => {
  const navigate = useNavigate();
  const { data: plans, isLoading: loadingPlans } = useSubscriptionPlans(true);

  const premiumPlans = (plans || []).filter(pl => pl.tier === 'premium').sort((a, b) => a.duration_months - b.duration_months);
  const vipPlans = (plans || []).filter(pl => pl.tier === 'vip').sort((a, b) => a.duration_months - b.duration_months);

  return (
    <PublicLayout>
      <div className="max-w-6xl mx-auto px-4 py-10 md:py-16 space-y-20">
        {/* HERO SECTION */}
        <section className="text-center space-y-6 max-w-3xl mx-auto">
          <div className="inline-flex items-center justify-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium">
            <Zap className="w-4 h-4" /> Tingkatkan Produktivitas Anda
          </div>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-foreground">
            Kuasai AI Lebih Cepat dengan <span className="bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400 bg-clip-text text-transparent">Membership Kami</span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground leading-relaxed">
            Akses ke koleksi Bank Prompt kurasi, AI Skills, aplikasi siap pakai, tutorial, hingga GitHub Repos. Bergabung sekarang dan tingkatkan produktivitas Anda!
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
            <Button size="lg" className="rounded-full w-full sm:w-auto h-12 px-8" onClick={() => {
              document.getElementById('pricing-section')?.scrollIntoView({ behavior: 'smooth' });
            }}>
              Lihat Paket Membership
            </Button>
            <Button size="lg" variant="outline" className="rounded-full w-full sm:w-auto h-12 px-8" onClick={() => navigate('/member/register')}>
              Daftar Gratis Dulu
            </Button>
          </div>
        </section>

        {/* BENEFIT COMPARISON */}
        <section>
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold tracking-tight">Bandingkan Benefit</h2>
            <p className="text-muted-foreground mt-3">Pilih tier yang paling sesuai dengan kebutuhanmu.</p>
          </div>
          <div className="grid gap-6 md:gap-5 lg:grid-cols-3">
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
              description="Semua fitur Premium ditambah akses eksklusif untuk pengguna yang ingin update paling awal."
              benefits={vipBenefits}
              bonus={vipBonus}
            />
          </div>
        </section>

        {/* PRICING */}
        <section id="pricing-section" className="scroll-mt-24">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold tracking-tight">Pilih Paket Langganan</h2>
            <p className="text-muted-foreground mt-3">Investasi sekali, akses langsung aktif. Tingkatkan produktivitas Anda sekarang.</p>
          </div>

          {loadingPlans ? (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
              <Skeleton className="h-64 rounded-3xl" />
              <Skeleton className="h-64 rounded-3xl" />
              <Skeleton className="h-64 rounded-3xl" />
              <Skeleton className="h-64 rounded-3xl" />
            </div>
          ) : (
            <div className="space-y-12">
              {premiumPlans.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-6 justify-center">
                    <Sparkles className="w-5 h-5 text-blue-500" />
                    <h3 className="font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">Premium</h3>
                  </div>
                  <div className="grid gap-6 md:gap-5 md:grid-cols-2 lg:grid-cols-4 max-w-5xl mx-auto">
                    {premiumPlans.map(pl => (
                      <PricingCard key={pl.id} plan={pl} />
                    ))}
                  </div>
                </div>
              )}
              {vipPlans.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-6 justify-center mt-12">
                    <Crown className="w-5 h-5 text-amber-500" />
                    <h3 className="font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">VIP</h3>
                  </div>
                  <div className="grid gap-6 md:gap-5 md:grid-cols-2 lg:grid-cols-4 max-w-5xl mx-auto">
                    {vipPlans.map(pl => (
                      <PricingCard key={pl.id} plan={pl} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>

        {/* FAQ */}
        <section className="max-w-3xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold tracking-tight">Pertanyaan Umum</h2>
          </div>
          <Accordion type="single" collapsible className="w-full">
            {faqs.map((f, i) => (
              <AccordionItem key={i} value={`faq-${i}`} className="border border-border/70 rounded-2xl mb-4 px-6 data-[state=open]:shadow-sm">
                <AccordionTrigger className="text-left text-base font-semibold hover:no-underline py-4">
                  {f.q}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground leading-relaxed pb-4">
                  {f.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>
      </div>
    </PublicLayout>
  );
};

export default PublicSubscription;
