import { Badge } from '@/components/ui/badge';

type MemberTier = 'free' | 'premium' | 'vip';

const tierConfig: Record<MemberTier, { label: string; className: string }> = {
  free: { label: 'FREE', className: 'bg-emerald-500/20 text-emerald-500 border-emerald-500/30' },
  premium: { label: 'PREMIUM', className: 'bg-blue-500/20 text-blue-400 border-blue-500/30' },
  vip: { label: 'VIP', className: 'bg-amber-500/20 text-amber-600 border-amber-500/30' },
};

export const tierBorderClass: Record<MemberTier, string> = {
  free: 'border-l-emerald-500',
  premium: 'border-l-blue-500',
  vip: 'border-l-amber-500',
};

export function TierBadge({ tier, size = 'sm' }: { tier: MemberTier; size?: 'sm' | 'lg' }) {
  const config = tierConfig[tier];
  return (
    <Badge variant="outline" className={`${config.className} ${size === 'lg' ? 'text-sm px-3 py-1' : 'text-xs'}`}>
      {config.label}
    </Badge>
  );
}
