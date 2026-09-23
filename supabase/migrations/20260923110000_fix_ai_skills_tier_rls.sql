drop policy if exists "Public read ai_skills" on public.ai_skills;
drop policy if exists "Tier gated read ai_skills" on public.ai_skills;

create policy "Tier gated read ai_skills"
  on public.ai_skills for select
  to anon, authenticated
  using (
    is_active = true
    and (select granted from public.evaluate_resource_access(access_tier) limit 1)
  );

create or replace function public.get_ai_skill_access(p_skill_id uuid)
returns table(granted boolean, reason text, skill_content text, url text)
language plpgsql stable security definer
set search_path = pg_catalog, public
as $$
declare v_tier public.prompt_access_tier;
        v_eval record;
begin
  select s.access_tier into v_tier from public.ai_skills s
  where s.id = p_skill_id and s.is_active = true and coalesce(s.status,'published')='published';
  if not found then return query select false, 'not_found', null::text, null::text; return; end if;
  select * into v_eval from public.evaluate_resource_access(v_tier);
  if not v_eval.granted then return query select false, v_eval.reason, null::text, null::text; return; end if;
  return query select true, 'granted', s.skill_content, s.url from public.ai_skills s where s.id = p_skill_id;
end;$$;

revoke all on function public.get_ai_skill_access(uuid) from public;
grant execute on function public.get_ai_skill_access(uuid) to anon, authenticated, service_role;
