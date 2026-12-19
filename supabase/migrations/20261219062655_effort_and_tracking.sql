-- Effort points and tracked sessions.
--
-- Points for time become points for effort: how hard × how long, the same for everyone (no body weight), so a bigger
-- body or a fitter heart earns no extra points. Intensity is a MET value (Compendium of Physical Activities), by pace
-- for walks, runs and rides, scaled 0.75×–1.5× of a moderate session. 1 point per 15 moderate minutes, max 6, so a
-- session's total stays at most 14. Mirrors app/src/data/effort.ts and game.ts pointsFor: change them together.
--
-- A tracked walk, run or ride also stores its GPS distance. Calories are never stored: they need a weight, which stays
-- on the person's phone.

alter table public.activities add column distance_m int check (distance_m between 1 and 300000);

-- Intensity in METs: from the pace when there is a distance, else a typical session of the kind.
create or replace function private.activity_met(p_type text, p_duration int, p_distance int) returns numeric
language plpgsql immutable set search_path = '' as $$
declare v_speed numeric; xs numeric[]; ys numeric[]; i int;
begin
  if p_type in ('walk', 'run', 'cycle') and coalesce(p_distance, 0) > 0 and coalesce(p_duration, 0) > 0 then
    v_speed := (p_distance / 1000.0) / (p_duration / 60.0);
    if p_type = 'walk' then xs := array[3.2, 4, 4.8, 5.6, 6.4, 7.2]; ys := array[2.8, 3, 3.5, 4.3, 5, 7];
    elsif p_type = 'run' then xs := array[6.4, 8, 9.7, 10.8, 11.3, 12.9, 14.5, 16.1]; ys := array[6, 8.3, 9.8, 10.5, 11, 11.8, 12.8, 14.5];
    else xs := array[12, 16, 19.3, 22.5, 25.7]; ys := array[4, 6.8, 8, 10, 12];
    end if;
    if v_speed <= xs[1] then return ys[1]; end if;
    for i in 2 .. cardinality(xs) loop
      if v_speed <= xs[i] then return round(ys[i - 1] + (v_speed - xs[i - 1]) / (xs[i] - xs[i - 1]) * (ys[i] - ys[i - 1]), 1); end if;
    end loop;
    return ys[cardinality(xs)];
  end if;
  return case p_type when 'gym' then 5 when 'run' then 9.8 when 'walk' then 3.5 when 'cycle' then 7.5 when 'swim' then 6
    when 'yoga' then 2.5 when 'sport' then 7 when 'climb' then 7.5 else 4 end;
end $$;

-- 4 for showing up + effort (max 6) + body bonus (big areas 2, small 1, max 4). Max 14.
create or replace function private.activity_points(p_type text, p_duration int, p_muscles text[], p_distance int default null)
returns int language sql immutable set search_path = '' as $$
  select 4
    + least(6, round(coalesce(p_duration, 30)
        * least(1.5, greatest(0.75, private.activity_met(p_type, coalesce(p_duration, 30), p_distance) / 4)) / 15))::int
    + least(4, coalesce((select sum(case when m in ('legs','back','chest','glutes') then 2 else 1 end)
                         from unnest(coalesce(p_muscles, '{}'::text[])) m), 0))::int;
$$;

-- The old two-argument form now means a moderate session of unknown kind (the same numbers as before).
create or replace function private.activity_points(p_duration int, p_muscles text[]) returns int
language sql immutable set search_path = '' as $$
  select private.activity_points('other', p_duration, p_muscles, null);
$$;

-- Faster than this (km/h) on average is not a walk, run or ride: the distance is refused, not quietly scored.
create or replace function private.max_speed_kmh(p_type text) returns numeric language sql immutable set search_path = '' as $$
  select case p_type when 'walk' then 14.4 when 'run' then 32.4 when 'cycle' then 90 end;
$$;

-- Same as before, plus an optional GPS distance for walks, runs and rides; points come from effort.
drop function public.log_activity(uuid, text, timestamptz, int, text, text, text[], boolean);
create function public.log_activity(
  p_client_key uuid, p_type text, p_started_at timestamptz,
  p_duration_min int default null, p_note text default null, p_visibility text default 'group',
  p_muscles text[] default null, p_share_public boolean default false, p_distance_m int default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := private.require_user();
  v_activity uuid; v_existing boolean := false; v_points int;
  v_muscles text[] := case when p_muscles is null or cardinality(p_muscles) = 0 then private.default_muscles(p_type)
                           else private.clean_muscles(p_muscles) end;
  v_distance int := p_distance_m;
  s record; v_local date; v_week int; v_reason text;
  v_results jsonb := '[]'::jsonb;
begin
  if p_started_at > now() + interval '5 minutes' then raise exception 'in_future'; end if;
  if p_started_at < now() - interval '48 hours' then raise exception 'too_old'; end if;
  if v_distance is not null then
    if p_type not in ('walk', 'run', 'cycle') or p_duration_min is null then raise exception 'distance_not_allowed'; end if;
    if v_distance < 1 or v_distance > 300000
       or (v_distance / 1000.0) / (p_duration_min / 60.0) > private.max_speed_kmh(p_type) then
      raise exception 'implausible_distance';
    end if;
  end if;
  v_points := private.activity_points(p_type, p_duration_min, v_muscles, v_distance);

  insert into public.activities (user_id, client_key, activity_type, started_at, duration_min, note, visibility, muscles, points,
                                 share_public, distance_m)
  values (v_user, p_client_key, p_type, p_started_at, p_duration_min, nullif(btrim(p_note), ''), p_visibility, v_muscles, v_points,
          coalesce(p_share_public, false) and p_visibility = 'group', v_distance)
  on conflict (user_id, client_key) do nothing
  returning id into v_activity;

  if v_activity is null then
    select id, points into v_activity, v_points from public.activities where user_id = v_user and client_key = p_client_key;
    v_existing := true;
  end if;

  for s in
    select se.* from public.seasons se
    join public.group_members m on m.group_id = se.group_id and m.user_id = v_user and m.state = 'active'
    where se.status = 'active'
  loop
    v_local := (p_started_at at time zone s.timezone)::date;
    v_week := private.season_week(s.starts_on, v_local);

    if exists (select 1 from public.season_ledger where season_id = s.id and activity_id = v_activity and delta = 1) then
      v_reason := 'counted';
    elsif v_existing then
      v_reason := 'not_counted';
    elsif v_week < 1 or v_week > s.weeks then
      v_reason := 'outside_season';
    elsif p_visibility = 'private' then
      v_reason := 'private';
    elsif p_duration_min is not null and p_duration_min < s.min_minutes then
      v_reason := 'too_short';
    elsif s.goal_mode = 'commitment' and private.commitment_for(s.id, v_user, v_week) is null then
      v_reason := 'no_commitment';
    elsif exists (
      select 1 from public.season_ledger l where l.season_id = s.id and l.user_id = v_user and l.local_date = v_local
      group by l.local_date having sum(l.delta) > 0) then
      v_reason := 'daily_cap';
    else
      insert into public.season_ledger (season_id, user_id, activity_id, week, local_date, delta, reason, actor)
      values (s.id, v_user, v_activity, v_week, v_local, 1, 'check_in', v_user);
      v_reason := 'counted';
    end if;

    v_results := v_results || jsonb_build_object('season_id', s.id, 'group_id', s.group_id, 'week', v_week, 'result', v_reason);
  end loop;

  return jsonb_build_object('activity_id', v_activity, 'duplicate', v_existing, 'points', v_points, 'muscles', to_jsonb(v_muscles), 'seasons', v_results);
end $$;

revoke all on function private.activity_met(text, int, int), private.activity_points(text, int, text[], int),
  private.activity_points(int, text[]), private.max_speed_kmh(text) from public, anon;
revoke all on function public.log_activity(uuid, text, timestamptz, int, text, text, text[], boolean, int) from public, anon;
grant execute on function public.log_activity(uuid, text, timestamptz, int, text, text, text[], boolean, int) to authenticated;
