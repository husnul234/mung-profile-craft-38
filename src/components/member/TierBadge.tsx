import { Badge } from '@/components/ui/badge';

type MemberTier = 'free' | 'premium' | 'vip';

const tierConfig: Record<MemberTier, { label: string; className: string }> = {
  free: { label: 'FREE', className: 'bg-muted text-muted-foreground' },
  premium: { label: 'PREMIUM', className: 'bg-primary/20 text-primary border-primary/30' },
  vip: { label: 'VIP', className: 'bg-amber-500/20 text-amber-600 border-amber-500/30' },
};

export function TierBadge({ tier, size = 'sm' }: { tier: MemberTier; size?: 'sm' | 'lg' }) {
  const config = tierConfig[tier];
  return (
    <Badge variant="outline" className={`${config.className} ${size === 'lg' ? 'text-sm px-3 py-1' : 'text-xs'}`}>
      {config.label}
    </Badge>
  );
}
