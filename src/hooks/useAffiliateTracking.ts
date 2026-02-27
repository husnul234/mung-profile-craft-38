import { useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';

const REFERRAL_KEY = 'aff_ref_code';
const REFERRAL_EXPIRY_KEY = 'aff_ref_expiry';

export function useAffiliateTracking() {
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const ref = searchParams.get('ref');
    if (ref) {
      // Fetch cookie_days from settings
      supabase
        .from('affiliate_settings')
        .select('cookie_days, is_active')
        .limit(1)
        .single()
        .then(({ data }) => {
          if (data?.is_active) {
            const expiryMs = (data.cookie_days || 30) * 24 * 60 * 60 * 1000;
            localStorage.setItem(REFERRAL_KEY, ref);
            localStorage.setItem(REFERRAL_EXPIRY_KEY, String(Date.now() + expiryMs));
          }
        });
    }
  }, [searchParams]);

  const getReferralCode = useCallback((): string | null => {
    const code = localStorage.getItem(REFERRAL_KEY);
    const expiry = localStorage.getItem(REFERRAL_EXPIRY_KEY);
    if (!code || !expiry) return null;
    if (Date.now() > Number(expiry)) {
      localStorage.removeItem(REFERRAL_KEY);
      localStorage.removeItem(REFERRAL_EXPIRY_KEY);
      return null;
    }
    return code;
  }, []);

  const trackClick = useCallback(async (productId?: string) => {
    const code = getReferralCode();
    if (!code) return;

    // Find affiliate by referral_code or custom_alias
    const { data: affiliate } = await supabase
      .from('affiliate_profiles')
      .select('id')
      .or(`referral_code.eq.${code},custom_alias.eq.${code}`)
      .limit(1)
      .single();

    if (!affiliate) return;

    await supabase.from('affiliate_clicks').insert({
      affiliate_id: affiliate.id,
      product_id: productId || null,
      user_agent: navigator.userAgent,
    });
  }, [getReferralCode]);

  return { getReferralCode, trackClick };
}
