import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Lock, Sparkles, Crown, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { AccessTier } from '@/lib/promptAccess';
import {
  MEMBERSHIP_BADGE_CLASS,
  MEMBERSHIP_BADGE_LABELS,
  getResourceCta,
  type MemberTier,
} from '@/lib/resourceAccess';
import { useSocialLocker } from '@/components/SocialLockerProvider';
import type { SocialLockerSection } from '@/hooks/useSocialLocker';

/** Badge membership standar untuk card resource. */
export function MembershipBadge({ tier, className }: { tier: AccessTier; className?: string }) {
  return (
    <Badge variant="outline" className={`gap-1 text-[10px] font-semibold ${MEMBERSHIP_BADGE_CLASS[tier]} ${className ?? ''}`}>
      {tier !== 'public' && <Lock className="w-3 h-3" />}
      {MEMBERSHIP_BADGE_LABELS[tier]}
    </Badge>
  );
}

interface ResourceAccessButtonProps {
  accessTier: AccessTier;
  isLoggedIn: boolean;
  memberTier: MemberTier;
  isApproved: boolean;
  /** URL resource sebenarnya — hanya dipakai bila user berhak. */
  href?: string | null;
  openLabel?: string;
  /** Pesan bila user berhak tapi link belum tersedia. */
  unavailableLabel?: string;
  onOpen?: () => void;
  className?: string;
  /** Aktifkan Social Locker (Follow-to-Unlock) untuk resource gratis publik ini. */
  lockerSection?: SocialLockerSection;
  itemTitle?: string;
}

/**
 * Satu tombol untuk seluruh matriks akses resource:
 * publik → buka (atau Social Locker bila aktif), belum login → login, tier kurang → /member/subscription.
 */
export function ResourceAccessButton({
  accessTier,
  isLoggedIn,
  memberTier,
  isApproved,
  href,
  openLabel = 'Buka Resource',
  unavailableLabel = 'Akses belum tersedia',
  onOpen,
  className,
  lockerSection,
  itemTitle,
}: ResourceAccessButtonProps) {
  const cta = getResourceCta(accessTier, isLoggedIn, memberTier, isApproved, openLabel);
  const { interceptClick, shouldLock } = useSocialLocker();

  if (cta.kind === 'open') {
    if (!href) {
      return (
        <Button size="sm" variant="outline" disabled className={`w-full gap-2 border-portfolio-surface/50 text-portfolio-highlight/50 ${className ?? ''}`}>
          {unavailableLabel}
        </Button>
      );
    }

    const willLock = accessTier === 'public' && !!lockerSection && shouldLock(lockerSection);

    const handleClick = (e: React.MouseEvent) => {
      if (accessTier === 'public' && lockerSection) {
        interceptClick(e, {
          url: href,
          title: itemTitle,
          section: lockerSection,
          onUnlocked: onOpen,
        });
      } else {
        onOpen?.();
      }
    };

    return (
      <a href={href} target="_blank" rel="noopener noreferrer" onClick={handleClick} className={`block ${className ?? ''}`}>
        <Button size="sm" variant="outline" className="w-full gap-2 border-portfolio-surface/50 text-portfolio-highlight hover:bg-portfolio-surface hover:text-portfolio-accent">
          {willLock && <Lock className="w-3.5 h-3.5 text-amber-500" />}
          {cta.label} <ExternalLink className="w-4 h-4" />
        </Button>
      </a>
    );
  }

  if (cta.kind === 'pending') {
    return (
      <Button size="sm" variant="outline" disabled className={`w-full gap-2 border-portfolio-surface/50 text-portfolio-highlight/50 ${className ?? ''}`}>
        <Lock className="w-4 h-4" /> {cta.label}
      </Button>
    );
  }

  if (cta.kind === 'login') {
    return (
      <Link to={cta.to} className={`block ${className ?? ''}`}>
        <Button size="sm" variant="outline" className="w-full gap-2 border-portfolio-surface/50 text-portfolio-highlight hover:bg-portfolio-surface hover:text-portfolio-accent">
          <Lock className="w-4 h-4" /> {cta.label}
        </Button>
      </Link>
    );
  }

  return (
    <Link to={cta.to} className={`block ${className ?? ''}`}>
      <Button size="sm" variant="outline" className="w-full gap-2 border-amber-500/50 text-amber-500 hover:bg-amber-500/10 hover:text-amber-400 transition-colors">
        {accessTier === 'vip' ? <Crown className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
        {cta.label}
      </Button>
    </Link>
  );
}
