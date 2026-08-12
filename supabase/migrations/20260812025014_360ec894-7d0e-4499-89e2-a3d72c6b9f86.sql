CREATE OR REPLACE FUNCTION public.admin_list_members_with_email()
RETURNS TABLE(
  member_id uuid,
  user_id uuid,
  full_name text,
  email text,
  whatsapp text,
  tier public.member_tier,
  access_mode text,
  subscription_status text,
  subscription_started_at timestamp with time zone,
  subscription_expires_at timestamp with time zone,
  is_approved boolean
)
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
AS $function$
BEGIN
  IF NOT public.is_admin(auth.uid()) THEN
    RAISE EXCEPTION 'FORBIDDEN';
  END IF;

  RETURN QUERY
  SELECT p.id, p.user_id, p.full_name, u.email::text, p.whatsapp, p.tier,
         p.access_mode, p.subscription_status, p.subscription_started_at,
         p.subscription_expires_at, p.is_approved
  FROM public.member_profiles p
  LEFT JOIN auth.users u ON u.id = p.user_id
  ORDER BY p.full_name NULLS LAST;
END;
$function$;

REVOKE ALL ON FUNCTION public.admin_list_members_with_email() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.admin_list_members_with_email() FROM anon;
GRANT EXECUTE ON FUNCTION public.admin_list_members_with_email() TO authenticated;