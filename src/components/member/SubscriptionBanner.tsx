import { Link } from 'react-router-dom';
import { AlertCircle, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface Props {
  tier: string;
  expiresAt: string | null;
  status: string | null;
}

export function SubscriptionBanner({ tier, expiresAt, status }: Props) {
  if (status === 'expired' && tier === 'free') {
    return (
      <div className="mb-4 rounded-lg border border-red-500/40 bg-red-500/10 p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-red-600 dark:text-red-400 text-sm">
          <AlertCircle className="w-4 h-4" />
          <span>Langganan Anda sudah berakhir. Akses telah diturunkan ke Free.</span>
        </div>
        <Button size="sm" asChild><Link to="/member/subscription">Perpanjang</Link></Button>
      </div>
    );
  }

  if (!expiresAt || (tier !== 'premium' && tier !== 'vip')) return null;

  const now = new Date();
  const exp = new Date(expiresAt);
  const daysLeft = Math.ceil((exp.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

  if (daysLeft > 7) return null;

  const isCritical = daysLeft <= 1;
  const colorClass = isCritical
    ? 'border-red-500/40 bg-red-500/10 text-red-600 dark:text-red-400'
    : 'border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-400';

  return (
    <div className={`mb-4 rounded-lg border p-3 flex flex-wrap items-center justify-between gap-3 ${colorClass}`}>
      <div className="flex items-center gap-2 text-sm">
        <Clock className="w-4 h-4" />
        <span>
          Langganan <b className="uppercase">{tier}</b> Anda berakhir{' '}
          {daysLeft <= 0 ? 'hari ini' : `dalam ${daysLeft} hari`}. Perpanjang sekarang untuk tetap dapat akses.
        </span>
      </div>
      <Button size="sm" asChild><Link to="/member/subscription">Perpanjang</Link></Button>
    </div>
  );
}
