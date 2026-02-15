
CREATE OR REPLACE FUNCTION public.tier_gte(_user_tier public.member_tier, _required_tier public.member_tier)
RETURNS boolean
LANGUAGE sql
IMMUTABLE
SET search_path = public
AS $$
  SELECT CASE _required_tier
    WHEN 'free' THEN true
    WHEN 'premium' THEN _user_tier IN ('premium', 'vip')
    WHEN 'vip' THEN _user_tier = 'vip'
    ELSE false
  END
$$;
