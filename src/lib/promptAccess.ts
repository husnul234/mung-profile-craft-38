import type { PromptAccessTier } from '@/hooks/usePrompts';

type MemberTier = 'free' | 'premium' | 'vip' | null | undefined;

export const ACCESS_TIER_LABELS: Record<PromptAccessTier, string> = {
  public: 'Publik',
  free: 'Member Free',
  premium: 'Premium',
  vip: 'VIP',
};

export const ACCESS_TIER_BADGE_CLASS: Record<PromptAccessTier, string> = {
  public: 'bg-zinc-500/20 text-zinc-300 border-zinc-500/30',
  free: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  premium: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  vip: 'bg-amber-500/20 text-amber-500 border-amber-500/30',
};

export function canAccessPrompt(
  required: PromptAccessTier,
  isLoggedIn: boolean,
  memberTier: MemberTier,
  isApproved: boolean,
): boolean {
  if (required === 'public') return true;
  if (!isLoggedIn || !isApproved || !memberTier) return false;
  if (required === 'free') return true; // free, premium, vip all pass
  if (required === 'premium') return memberTier === 'premium' || memberTier === 'vip';
  if (required === 'vip') return memberTier === 'vip';
  return false;
}
