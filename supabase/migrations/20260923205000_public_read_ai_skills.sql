drop policy if exists "Tier gated read ai_skills" on public.ai_skills;
drop policy if exists "Public read ai_skills" on public.ai_skills;

create policy "Public read ai_skills"
  on public.ai_skills for select
  to anon, authenticated
  using (is_active = true);
