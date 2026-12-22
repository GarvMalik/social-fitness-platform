-- Training together: a weekly summary of a group's logged strength workouts.
-- Workout rows stay readable only by their owner (see 20261218210000_workouts.sql). This read RPC returns totals
-- computed on the server, never anyone's weights or reps:
--  * per member: sessions, minutes, completed sets, body areas and how many personal bests (a count only);
--  * group favourites: library exercises (never custom names) that at least two members did;
--  * trained together: pairs of members whose workouts overlapped by 10 minutes or more;
--  * total volume, only when at least three members contributed, so nobody's own volume can be worked out.
-- Only workouts whose check-in is shared with this group count: visibility 'group', and in a public group only
-- check-ins the author chose to share there. Deleted check-ins never count.

create or replace function public.group_training_summary(p_group uuid, p_from timestamptz, p_to timestamptz)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_user uuid := private.require_user();
  v_public boolean;
  v_result jsonb;
begin
  if not private.is_group_member(p_group, v_user) then raise exception 'not_allowed' using errcode = '42501'; end if;
  if p_from is null or p_to is null or p_to <= p_from or p_to - p_from > interval '8 days'
     or p_from < now() - interval '120 days' then
    raise exception 'invalid_range';
  end if;
  select g.visibility = 'public' into v_public from public.groups g where g.id = p_group;

  with ws as (
    select w.id, w.user_id, w.started_at, greatest(coalesce(w.duration_min, a.duration_min, 45), 1) as dur
    from public.workouts w
    join public.activities a on a.id = w.activity_id
    join public.group_members m on m.group_id = p_group and m.user_id = w.user_id and m.state = 'active'
    where a.deleted_at is null and a.visibility = 'group' and (not v_public or a.share_public)
      and w.started_at >= p_from and w.started_at < p_to
  ),
  ex as (
    select ws.user_id, we.id as we_id, we.exercise_id, we.name, we.muscles
    from ws join public.workout_exercises we on we.workout_id = ws.id
  ),
  st as (
    select ex.user_id, ex.exercise_id, s.weight_kg, s.reps,
           case when s.weight_kg > 0 then case when s.reps = 1 then s.weight_kg else s.weight_kg * (1 + s.reps / 30.0) end end as e1rm
    from ex join public.workout_sets s on s.workout_exercise_id = ex.we_id
  ),
  best_now as (
    select user_id, exercise_id, max(e1rm) as e from st group by user_id, exercise_id having max(e1rm) is not null
  ),
  best_before as (
    select b.user_id, b.exercise_id,
           max(case when s.weight_kg > 0 then case when s.reps = 1 then s.weight_kg else s.weight_kg * (1 + s.reps / 30.0) end end) as e
    from best_now b
    join public.workouts w on w.user_id = b.user_id and w.started_at < p_from
    join public.activities a on a.id = w.activity_id and a.deleted_at is null
    join public.workout_exercises we on we.workout_id = w.id and we.exercise_id = b.exercise_id
    join public.workout_sets s on s.workout_exercise_id = we.id
    group by b.user_id, b.exercise_id
  ),
  bests as (
    select n.user_id, count(*)::int as n
    from best_now n join best_before b on b.user_id = n.user_id and b.exercise_id = n.exercise_id
    where b.e is not null and n.e > b.e
    group by n.user_id
  ),
  members as (
    select ws.user_id, count(*)::int as sessions, sum(ws.dur)::int as minutes from ws group by ws.user_id
  ),
  favs as (
    select ex.exercise_id, min(ex.name) as name, count(distinct ex.user_id)::int as people,
           (select count(*) from st where st.exercise_id = ex.exercise_id)::int as sets
    from ex where ex.exercise_id not like 'custom:%'
    group by ex.exercise_id having count(distinct ex.user_id) >= 2
    order by 3 desc, 4 desc, 2 limit 5
  ),
  pairs as (
    select x.user_id as a, y.user_id as b, count(*)::int as times, max(greatest(x.started_at, y.started_at)) as at
    from ws x join ws y on x.user_id < y.user_id
    where least(x.started_at + make_interval(mins => x.dur), y.started_at + make_interval(mins => y.dur))
          - greatest(x.started_at, y.started_at) >= interval '10 minutes'
    group by x.user_id, y.user_id
  )
  select jsonb_build_object(
    'people', (select count(*) from members),
    'sessions', coalesce((select sum(sessions) from members), 0),
    'minutes', coalesce((select sum(minutes) from members), 0),
    'sets', (select count(*) from st),
    'volume_kg', case when (select count(distinct user_id) from st) >= 3
                      then (select round(sum(weight_kg * reps)) from st) end,
    'areas', coalesce((select jsonb_agg(distinct m) from ex, unnest(ex.muscles) m), '[]'::jsonb),
    'members', coalesce((select jsonb_agg(jsonb_build_object(
        'user_id', mb.user_id, 'sessions', mb.sessions, 'minutes', mb.minutes,
        'sets', (select count(*) from st where st.user_id = mb.user_id),
        'areas', coalesce((select jsonb_agg(distinct m) from ex, unnest(ex.muscles) m where ex.user_id = mb.user_id), '[]'::jsonb),
        'bests', coalesce((select n from bests where bests.user_id = mb.user_id), 0)
      ) order by mb.sessions desc, mb.minutes desc) from members mb), '[]'::jsonb),
    'favourites', coalesce((select jsonb_agg(jsonb_build_object('exercise_id', exercise_id, 'name', name, 'people', people)
                                             order by people desc, sets desc, name) from favs), '[]'::jsonb),
    'together', coalesce((select jsonb_agg(jsonb_build_object('a', a, 'b', b, 'times', times, 'at', at) order by at desc)
                          from pairs), '[]'::jsonb)
  ) into v_result;
  return v_result;
end $$;

revoke all on function public.group_training_summary(uuid, timestamptz, timestamptz) from public, anon;
grant execute on function public.group_training_summary(uuid, timestamptz, timestamptz) to authenticated;
