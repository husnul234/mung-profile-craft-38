
INSERT INTO public.affiliate_profiles (user_id, referral_code)
SELECT mp.user_id, public.generate_referral_code()
FROM public.member_profiles mp
WHERE NOT EXISTS (
  SELECT 1 FROM public.affiliate_profiles ap WHERE ap.user_id = mp.user_id
);
