-- MVP2 final: revoke direct base-table access; catalog view is read-only metadata
REVOKE ALL ON public.prompts FROM anon, authenticated;
REVOKE ALL ON public.prompt_payloads FROM anon, authenticated;
GRANT ALL ON public.prompts TO service_role;
GRANT ALL ON public.prompt_payloads TO service_role;

REVOKE ALL ON public.prompt_catalog FROM anon, authenticated;
GRANT SELECT ON public.prompt_catalog TO anon, authenticated;
GRANT SELECT ON public.prompt_catalog TO service_role;

REVOKE EXECUTE ON FUNCTION public.get_prompt_access(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_prompt_access(uuid) TO anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.admin_list_prompts() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.admin_list_prompts() TO authenticated;
REVOKE EXECUTE ON FUNCTION public.admin_delete_prompt(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.admin_delete_prompt(uuid) TO authenticated;
REVOKE EXECUTE ON FUNCTION public.admin_upsert_prompt(uuid, text, text, jsonb, uuid, text, text, text[], text, integer, boolean, text, text, public.prompt_access_tier) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.admin_upsert_prompt(uuid, text, text, jsonb, uuid, text, text, text[], text, integer, boolean, text, text, public.prompt_access_tier) TO authenticated;