-- 1. payload table (no direct client grants)
CREATE TABLE IF NOT EXISTS public.prompt_payloads (
  prompt_id uuid PRIMARY KEY REFERENCES public.prompts(id) ON DELETE CASCADE,
  content text NOT NULL DEFAULT '',
  sections jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.prompt_payloads TO service_role;
ALTER TABLE public.prompt_payloads ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "No direct client access to prompt payloads" ON public.prompt_payloads;
CREATE POLICY "Admins can read prompt payloads" ON public.prompt_payloads
  FOR SELECT TO authenticated USING (public.is_admin(auth.uid()));

-- 2. backfill
INSERT INTO public.prompt_payloads (prompt_id, content, sections)
SELECT id, COALESCE(content, ''), sections FROM public.prompts
ON CONFLICT (prompt_id) DO UPDATE
  SET content = EXCLUDED.content, sections = EXCLUDED.sections, updated_at = now();

-- 3. catalog view (metadata allowlist only)
DROP VIEW IF EXISTS public.prompt_catalog;
CREATE VIEW public.prompt_catalog
WITH (security_barrier = true) AS
SELECT
  p.id,
  p.category_id,
  p.title,
  p.description,
  p.image_url,
  p.tags,
  p.status,
  p.order_index,
  p.is_active,
  p.preview_url,
  p.preview_type,
  p.access_tier,
  p.is_auto_generated,
  p.created_at,
  p.updated_at
FROM public.prompts p
WHERE p.is_active = true AND p.status = 'published';

ALTER VIEW public.prompt_catalog OWNER TO postgres;
GRANT SELECT ON public.prompt_catalog TO anon, authenticated;

-- 4. read RPC
CREATE OR REPLACE FUNCTION public.get_prompt_access(p_prompt_id uuid)
RETURNS TABLE(granted boolean, reason text, content text, sections jsonb)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
DECLARE
  v_tier public.prompt_access_tier;
  v_eval record;
BEGIN
  SELECT p.access_tier INTO v_tier
  FROM public.prompts p
  WHERE p.id = p_prompt_id AND p.is_active = true AND p.status = 'published';

  IF NOT FOUND THEN
    RETURN QUERY SELECT false, 'not_found', NULL::text, NULL::jsonb;
    RETURN;
  END IF;

  SELECT * INTO v_eval FROM public.evaluate_resource_access(v_tier);

  IF NOT v_eval.granted THEN
    RETURN QUERY SELECT false, v_eval.reason, NULL::text, NULL::jsonb;
    RETURN;
  END IF;

  RETURN QUERY
  SELECT true, 'granted', pp.content, pp.sections
  FROM public.prompt_payloads pp
  WHERE pp.prompt_id = p_prompt_id;

  IF NOT FOUND THEN
    RETURN QUERY SELECT false, 'not_available', NULL::text, NULL::jsonb;
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.get_prompt_access(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_prompt_access(uuid) TO anon, authenticated, service_role;

-- 5. admin write RPCs (metadata + payload in one transaction)
CREATE OR REPLACE FUNCTION public.admin_upsert_prompt(
  p_id uuid,
  p_title text,
  p_content text,
  p_sections jsonb,
  p_category_id uuid,
  p_description text,
  p_image_url text,
  p_tags text[],
  p_status text,
  p_order_index integer,
  p_is_active boolean,
  p_preview_url text,
  p_preview_type text,
  p_access_tier public.prompt_access_tier
)
RETURNS uuid
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
DECLARE
  v_id uuid;
  v_title text := btrim(coalesce(p_title, ''));
BEGIN
  IF NOT public.is_admin(auth.uid()) THEN
    RAISE EXCEPTION 'FORBIDDEN';
  END IF;
  IF v_title = '' OR length(v_title) > 300 THEN
    RAISE EXCEPTION 'INVALID_TITLE';
  END IF;

  IF p_id IS NULL THEN
    INSERT INTO public.prompts (
      title, content, sections, category_id, description, image_url, tags,
      status, order_index, is_active, preview_url, preview_type, access_tier
    ) VALUES (
      v_title, coalesce(p_content,''), p_sections, p_category_id, p_description, p_image_url,
      coalesce(p_tags, '{}'::text[]), coalesce(p_status,'published'), coalesce(p_order_index,0),
      coalesce(p_is_active,true), p_preview_url, coalesce(p_preview_type,'none'),
      coalesce(p_access_tier,'public')
    )
    RETURNING id INTO v_id;
  ELSE
    UPDATE public.prompts SET
      title = v_title,
      category_id = p_category_id,
      description = p_description,
      image_url = p_image_url,
      tags = coalesce(p_tags, '{}'::text[]),
      status = coalesce(p_status, status),
      order_index = coalesce(p_order_index, order_index),
      is_active = coalesce(p_is_active, is_active),
      preview_url = p_preview_url,
      preview_type = coalesce(p_preview_type, preview_type),
      access_tier = coalesce(p_access_tier, access_tier),
      updated_at = now()
    WHERE id = p_id
    RETURNING id INTO v_id;

    IF v_id IS NULL THEN
      RAISE EXCEPTION 'PROMPT_NOT_FOUND';
    END IF;
  END IF;

  INSERT INTO public.prompt_payloads (prompt_id, content, sections)
  VALUES (v_id, coalesce(p_content,''), p_sections)
  ON CONFLICT (prompt_id) DO UPDATE
    SET content = EXCLUDED.content, sections = EXCLUDED.sections, updated_at = now();

  RETURN v_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_delete_prompt(p_id uuid)
RETURNS void
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
BEGIN
  IF NOT public.is_admin(auth.uid()) THEN
    RAISE EXCEPTION 'FORBIDDEN';
  END IF;
  DELETE FROM public.prompts WHERE id = p_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'PROMPT_NOT_FOUND';
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_list_prompts()
RETURNS TABLE(
  id uuid, category_id uuid, title text, description text, image_url text,
  tags text[], status text, order_index integer, is_active boolean,
  preview_url text, preview_type text, access_tier public.prompt_access_tier,
  is_auto_generated boolean, created_at timestamptz, updated_at timestamptz,
  content text, sections jsonb
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
BEGIN
  IF NOT public.is_admin(auth.uid()) THEN
    RAISE EXCEPTION 'FORBIDDEN';
  END IF;
  RETURN QUERY
  SELECT p.id, p.category_id, p.title, p.description, p.image_url, p.tags, p.status,
         p.order_index, p.is_active, p.preview_url, p.preview_type, p.access_tier,
         p.is_auto_generated, p.created_at, p.updated_at,
         coalesce(pp.content, p.content), coalesce(pp.sections, p.sections)
  FROM public.prompts p
  LEFT JOIN public.prompt_payloads pp ON pp.prompt_id = p.id
  ORDER BY p.order_index, p.created_at DESC;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_upsert_prompt(uuid, text, text, jsonb, uuid, text, text, text[], text, integer, boolean, text, text, public.prompt_access_tier) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.admin_upsert_prompt(uuid, text, text, jsonb, uuid, text, text, text[], text, integer, boolean, text, text, public.prompt_access_tier) TO authenticated;
REVOKE ALL ON FUNCTION public.admin_delete_prompt(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.admin_delete_prompt(uuid) TO authenticated;
REVOKE ALL ON FUNCTION public.admin_list_prompts() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.admin_list_prompts() TO authenticated;

-- Added automatic grants as per Supabase October 30 Data API changes
GRANT SELECT ON public.prompt_payloads TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.prompt_payloads TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.prompt_payloads TO service_role;

