-- Allow admins to insert/delete HTML pages (they already can select/update)
CREATE POLICY "Admins can insert pages" ON public.member_html_pages
  FOR INSERT WITH CHECK (public.is_admin(auth.uid()));
CREATE POLICY "Admins can delete pages" ON public.member_html_pages
  FOR DELETE USING (public.is_admin(auth.uid()));

-- Update limit trigger to skip enforcement for admins
CREATE OR REPLACE FUNCTION public.enforce_html_page_limit()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  user_tier member_tier;
  current_count integer;
  max_allowed integer;
BEGIN
  -- Admins bypass all limits and don't need a member profile
  IF public.is_admin(NEW.user_id) THEN
    RETURN NEW;
  END IF;

  SELECT tier INTO user_tier FROM public.member_profiles
    WHERE user_id = NEW.user_id AND is_approved = true LIMIT 1;

  IF user_tier IS NULL THEN
    RAISE EXCEPTION 'Member profile not found or not approved';
  END IF;

  SELECT max_pages INTO max_allowed FROM public.html_page_tier_limits WHERE tier = user_tier;

  IF max_allowed IS NULL THEN
    RETURN NEW;
  END IF;

  SELECT COUNT(*) INTO current_count FROM public.member_html_pages WHERE user_id = NEW.user_id;

  IF current_count >= max_allowed THEN
    RAISE EXCEPTION 'Page limit reached for your tier (%). Upgrade to create more pages.', user_tier;
  END IF;

  RETURN NEW;
END;
$function$;