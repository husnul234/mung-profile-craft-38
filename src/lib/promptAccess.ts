import type { PromptAccessTier } from '@/hooks/usePrompts';

export type AccessTier = PromptAccessTier | 'paid';

type MemberTier = 'free' | 'premium' | 'vip' | null | undefined;

export const ACCESS_TIER_LABELS: Record<string, string> = {
  public: 'Publik',
  free: 'Member Free',
  premium: 'Premium',
  vip: 'VIP',
  paid: 'Berbayar',
};

export const ACCESS_TIER_BADGE_CLASS: Record<string, string> = {
  public: 'bg-zinc-500/20 text-zinc-300 border-zinc-500/30',
  free: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  premium: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  vip: 'bg-amber-500/20 text-amber-500 border-amber-500/30',
  paid: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
};

export function canAccessTier(
  required: string,
  isLoggedIn: boolean,
  memberTier: MemberTier,
  isApproved: boolean,
  hasPurchasedSkill?: boolean,
): boolean {
  if (required === 'public') return true;
  // 'paid' tier: harus sudah beli skill ini
  if (required === 'paid') return !!hasPurchasedSkill;
  if (!isLoggedIn || !isApproved || !memberTier) return false;
  if (required === 'free') return true;
  if (required === 'premium') return memberTier === 'premium' || memberTier === 'vip';
  if (required === 'vip') return memberTier === 'vip';
  return false;
}

// Backward-compatible alias
export const canAccessPrompt = canAccessTier;
