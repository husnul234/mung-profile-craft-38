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
}

/**
 * Satu tombol untuk seluruh matriks akses resource:
 * publik → buka, belum login → login, tier kurang → /member/subscription.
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
}: ResourceAccessButtonProps) {
  const cta = getResourceCta(accessTier, isLoggedIn, memberTier, isApproved, openLabel);

  if (cta.kind === 'open') {
    if (!href) {
      return (
        <Button size="sm" variant="outline" disabled className={`w-full gap-2 border-portfolio-surface/50 text-portfolio-highlight/50 ${className ?? ''}`}>
          {unavailableLabel}
        </Button>
      );
    }
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" onClick={onOpen} className={`block ${className ?? ''}`}>
        <Button size="sm" variant="outline" className="w-full gap-2 border-portfolio-surface/50 text-portfolio-highlight hover:bg-portfolio-surface hover:text-portfolio-accent">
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
