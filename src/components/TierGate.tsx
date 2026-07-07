import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Lock, Sparkles, Crown } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ACCESS_TIER_BADGE_CLASS, ACCESS_TIER_LABELS, type AccessTier } from '@/lib/promptAccess';

export function TierBadgeSmall({ tier }: { tier: AccessTier }) {
  return (
    <Badge
      variant="outline"
      className={`gap-1 text-[10px] ${ACCESS_TIER_BADGE_CLASS[tier]}`}
    >
      {tier !== 'public' && <Lock className="w-3 h-3" />}
      {ACCESS_TIER_LABELS[tier]}
    </Badge>
  );
}

interface LockedActionProps {
  accessTier: AccessTier;
  isLoggedIn: boolean;
  isApproved: boolean;
  className?: string;
  label?: string;
}

/**
 * Shown in place of a real "open/access" button when the current user's
 * tier is insufficient. Guides them to login/register or upgrade via WA.
 */
export function LockedActionButton({
  accessTier,
  isLoggedIn,
  isApproved,
  className,
  label,
}: LockedActionProps) {
  if (!isLoggedIn) {
    return (
      <Link to="/member/login" className={className}>
        <Button size="sm" variant="outline" className="w-full gap-1.5">
          <Lock className="w-3.5 h-3.5" />
          {label ?? `Login untuk akses ${ACCESS_TIER_LABELS[accessTier]}`}
        </Button>
      </Link>
    );
  }

  if (!isApproved) {
    return (
      <Button size="sm" variant="outline" disabled className={`w-full gap-1.5 ${className ?? ''}`}>
        <Lock className="w-3.5 h-3.5" /> Menunggu persetujuan admin
      </Button>
    );
  }

  const message = encodeURIComponent(
    `Halo, saya mau upgrade ke ${ACCESS_TIER_LABELS[accessTier]} untuk membuka konten di pakhusnul.id`
  );

  return (
    <a
      href={`https://wa.me/6285172385644?text=${message}`}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
    >
      <Button size="sm" className="w-full gap-1.5 bg-amber-600 hover:bg-amber-700 text-white">
        {accessTier === 'vip' ? <Crown className="w-3.5 h-3.5" /> : <Sparkles className="w-3.5 h-3.5" />}
        Upgrade ke {ACCESS_TIER_LABELS[accessTier]}
      </Button>
    </a>
  );
}
