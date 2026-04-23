create or replace view public.member_private_class_schedule as
select
  pcs.id,
  pcs.program_id,
  pcp.title as program_title,
  pcs.start_time,
  pcs.end_time,
  pcs.status
from public.private_class_slots pcs
left join public.private_class_programs pcp on pcp.id = pcs.program_id;

grant select on public.member_private_class_schedule to authenticated;

create or replace view public.member_private_class_summary as
select
  mp.user_id,
  count(*) filter (where pcs.status = 'booked' and pcs.student_id = mp.id and pcs.end_time >= now()) as upcoming_sessions,
  count(*) filter (where pcs.status = 'completed' and pcs.student_id = mp.id) as completed_sessions,
  coalesce(sum(pce.sessions_remaining) filter (where pce.status = 'active'), 0) as sessions_remaining,
  count(distinct pce.program_id) filter (where pce.status = 'active') as active_programs
from public.member_profiles mp
left join public.private_class_enrollments pce on pce.member_id = mp.id
left join public.private_class_slots pcs on pcs.student_id = mp.id
group by mp.user_id;

grant select on public.member_private_class_summary to authenticated;