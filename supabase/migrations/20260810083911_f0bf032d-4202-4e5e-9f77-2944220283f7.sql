DROP POLICY IF EXISTS "Users can update own profile" ON public.member_profiles;
DROP POLICY IF EXISTS "Anyone can insert own member profile" ON public.member_profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON public.member_profiles;

REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.member_profiles FROM anon, authenticated;
REVOKE SELECT ON public.member_profiles FROM anon;
GRANT SELECT ON public.member_profiles TO authenticated;
GRANT ALL ON public.member_profiles TO service_role;