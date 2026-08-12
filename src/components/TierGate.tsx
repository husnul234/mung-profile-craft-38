import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Lock, Sparkles, Crown } from 'lucide-react';
import { Link } from 'react-router-dom';
import { type AccessTier } from '@/lib/promptAccess';
import {
  MEMBERSHIP_BADGE_CLASS,
  MEMBERSHIP_BADGE_LABELS,
  MEMBER_LOGIN_PATH,
  MEMBER_SUBSCRIPTION_PATH,
} from '@/lib/resourceAccess';

export function TierBadgeSmall({ tier }: { tier: AccessTier }) {
  return (
    <Badge
      variant="outline"
      className={`gap-1 text-[10px] font-semibold ${MEMBERSHIP_BADGE_CLASS[tier]}`}
    >
      {tier !== 'public' && <Lock className="w-3 h-3" />}
      {MEMBERSHIP_BADGE_LABELS[tier]}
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
 * tier is insufficient. Guides them to login/register or to the
 * subscription page (never a hardcoded WhatsApp link).
 */
export function LockedActionButton({
  accessTier,
  isLoggedIn,
  isApproved,
  className,
  label,
}: LockedActionProps) {
  if (!isLoggedIn) {
    const loginLabel =
      accessTier === 'free'
        ? 'Daftar / Login untuk Akses'
        : accessTier === 'premium'
          ? 'Login untuk Akses Premium'
          : 'Login untuk Akses VIP';
    return (
      <Link to={MEMBER_LOGIN_PATH} className={`block ${className ?? ''}`}>
        <Button size="sm" variant="outline" className="w-full gap-1.5">
          <Lock className="w-3.5 h-3.5" />
          {label ?? loginLabel}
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

  return (
    <Link to={MEMBER_SUBSCRIPTION_PATH} className={`block ${className ?? ''}`}>
      <Button size="sm" className="w-full gap-1.5 bg-amber-600 hover:bg-amber-700 text-white">
        {accessTier === 'vip' ? <Crown className="w-3.5 h-3.5" /> : <Sparkles className="w-3.5 h-3.5" />}
        {accessTier === 'vip' ? 'Upgrade ke VIP' : 'Upgrade ke Premium'}
      </Button>
    </Link>
  );
}

