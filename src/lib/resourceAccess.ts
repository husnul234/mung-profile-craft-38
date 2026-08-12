import type { AccessTier } from '@/lib/promptAccess';
import { canAccessTier } from '@/lib/promptAccess';

export type MemberTier = 'free' | 'premium' | 'vip' | null | undefined;

/** Urutan tier, dipakai untuk semua perbandingan level akses. */
export const TIER_ORDER: AccessTier[] = ['public', 'free', 'premium', 'vip'];

/** Label admin (dropdown Level Akses / Minimum Membership) — sama di 5 resource. */
export const ADMIN_TIER_OPTIONS: { value: AccessTier; label: string }[] = [
  { value: 'public', label: 'Publik — semua orang dapat mengakses' },
  { value: 'free', label: 'Member Free — harus login; Free, Premium, dan VIP dapat mengakses' },
  { value: 'premium', label: 'Premium — Premium dan VIP dapat mengakses' },
  { value: 'vip', label: 'VIP — hanya VIP' },
];

export const ADMIN_TIER_HELPER =
  'Minimum Membership menentukan siapa yang boleh membuka resource ini.';

/** Badge membership yang tampil ke pengguna. */
export const MEMBERSHIP_BADGE_LABELS: Record<AccessTier, string> = {
  public: 'AKSES PUBLIK',
  free: 'KHUSUS MEMBER',
  premium: 'BENEFIT PREMIUM',
  vip: 'BENEFIT VIP',
};

export const MEMBERSHIP_BADGE_CLASS: Record<AccessTier, string> = {
  public: 'bg-zinc-500/20 text-zinc-300 border-zinc-500/30',
  free: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  premium: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  vip: 'bg-amber-500/20 text-amber-500 border-amber-500/30',
};

export const MEMBER_LOGIN_PATH = '/member/login';
export const MEMBER_SUBSCRIPTION_PATH = '/member/subscription';

export type ResourceCta =
  | { kind: 'open'; label: string }
  | { kind: 'login'; label: string; to: string }
  | { kind: 'upgrade'; label: string; to: string }
  | { kind: 'pending'; label: string };

/**
 * Matriks CTA tunggal untuk seluruh Curated Resources.
 */
export function getResourceCta(
  required: AccessTier,
  isLoggedIn: boolean,
  memberTier: MemberTier,
  isApproved: boolean,
  openLabel = 'Buka Resource',
): ResourceCta {
  if (canAccessTier(required, isLoggedIn, memberTier, isApproved)) {
    return { kind: 'open', label: openLabel };
  }

  if (!isLoggedIn) {
    const label =
      required === 'free'
        ? 'Daftar / Login untuk Akses'
        : required === 'premium'
          ? 'Login untuk Akses Premium'
          : 'Login untuk Akses VIP';
    return { kind: 'login', label, to: MEMBER_LOGIN_PATH };
  }

  if (!isApproved) {
    return { kind: 'pending', label: 'Menunggu persetujuan admin' };
  }

  return {
    kind: 'upgrade',
    label: required === 'vip' ? 'Upgrade ke VIP' : 'Upgrade ke Premium',
    to: MEMBER_SUBSCRIPTION_PATH,
  };
}

export { canAccessTier };
