-- Game layer v2 and public groups (GAME_DESIGN.md, decisions D-022 to D-026).
-- Effort points and body areas per check-in, three goal modes per season, a group-wide points total,
-- public groups with Discover, group chat, and a narrower visibility rule so that check-ins only reach
-- public groups when the author shares them there.

-- ---------------------------------------------------------------- columns

alter table public.activities
  add column muscles text[] not null default '{}'
    check (muscles <@ array['chest','back','shoulders','arms','core','glutes','legs','cardio']::text[]),
  add column points smallint not null default 0 check (points between 0 and 14),
  add column share_public boolean not null default false;

alter table public.seasons
  add column goal_mode text not null default 'commitment' check (goal_mode in ('commitment', 'points', 'body')),
  add column weekly_points int check (weekly_points between 10 and 5000),
  add column body_target smallint check (body_target between 3 and 8),
  add constraint seasons_goal_settings check (
    (goal_mode <> 'points' or weekly_points is not null) and (goal_mode <> 'body' or body_target is not null));

alter table public.groups
  add column visibility text not null default 'private' check (visibility in ('private', 'public')),
  add column description text check (description is null or char_length(description) <= 280),
  add column focus text not null default 'mixed'
    check (focus in ('mixed', 'gym', 'running', 'cycling', 'walking', 'yoga', 'outdoors', 'sport'));
create index groups_public on public.groups (created_at desc) where visibility = 'public';

alter table public.reports drop constraint reports_target_type_check;
alter table public.reports add constraint reports_target_type_check
  check (target_type in ('activity', 'comment', 'member', 'message', 'group'));

create table public.group_messages (
  id          uuid primary key default gen_random_uuid(),
  group_id    uuid not null references public.groups (id) on delete cascade,
  user_id     uuid not null references auth.users (id) on delete cascade,
  body        text not null check (char_length(btrim(body)) between 1 and 1000),
  created_at  timestamptz not null default now(),
  deleted_at  timestamptz
);
create index group_messages_group on public.group_messages (group_id, created_at desc);
create index group_messages_user on public.group_messages (user_id, created_at desc);

-- ---------------------------------------------------------------- scoring helpers

create or replace function private.default_muscles(p_type text) returns text[] language sql immutable set search_path = '' as $$
  select case p_type
    when 'run' then array['cardio','legs'] when 'walk' then array['cardio','legs'] when 'cycle' then array['cardio','legs']
    when 'sport' then array['cardio','legs'] when 'swim' then array['back','cardio','shoulders']
    when 'yoga' then array['core'] when 'climb' then array['arms','back']
    else '{}'::text[] end;
$$;

-- Keeps known areas only, once each, sorted.
create or replace function private.clean_muscles(p_muscles text[]) returns text[] language sql immutable set search_path = '' as $$
  select coalesce(array_agg(distinct m order by m), '{}'::text[]) from unnest(coalesce(p_muscles, '{}'::text[])) m
  where m = any (array['chest','back','shoulders','arms','core','glutes','legs','cardio']);
$$;

-- 4 for showing up + 1 per 15 min (max 6, i.e. 90 min) + body bonus (big areas 2, small 1, max 4). Max 14.
create or replace function private.activity_points(p_duration int, p_muscles text[]) returns int language sql immutable set search_path = '' as $$
  select 4 + least(6, coalesce(p_duration, 30) / 15)
    + least(4, coalesce((select sum(case when m in ('legs','back','chest','glutes') then 2 else 1 end)
                         from unnest(coalesce(p_muscles, '{}'::text[])) m), 0))::int;
$$;

-- ---------------------------------------------------------------- visibility

-- Shares a *private* group (friends) with the other person.
create or replace function private.shares_private_group(p_other uuid, p_user uuid default auth.uid())
returns boolean language sql stable security definer set search_path = '' as $$
  select p_other = p_user or exists (
    select 1 from public.group_members a
    join public.group_members b on a.group_id = b.group_id
    join public.groups g on g.id = a.group_id
    where a.user_id = p_user and b.user_id = p_other and a.state = 'active' and b.state = 'active' and g.visibility = 'private');
$$;

-- Own check-ins; group check-ins from friends in private groups; and from co-members in public groups
-- only when the author chose to share there.
create or replace function private.can_see_activity(p_activity uuid, p_user uuid default auth.uid())
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.activities a
                 where a.id = p_activity and a.deleted_at is null
                   and (a.user_id = p_user or (a.visibility = 'group' and (
                        private.shares_private_group(a.user_id, p_user)
                        or (a.share_public and private.shares_group(a.user_id, p_user))))));
$$;

-- Storage read check by object path: the photo belongs to a check-in the caller can see.
create or replace function private.can_see_photo(p_path text, p_user uuid default auth.uid())
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.activities a where a.photo_path = p_path and private.can_see_activity(a.id, p_user));
$$;

drop policy activities_read on public.activities;
create policy activities_read on public.activities for select to authenticated using (private.can_see_activity(id));

-- ---------------------------------------------------------------- groups

drop function public.create_group(text, int);
create function public.create_group(p_name text, p_color_index int default 0, p_visibility text default 'private',
                                    p_description text default null, p_focus text default 'mixed')
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_user uuid := private.require_user(); v_group uuid;
begin
  if (select count(*) from public.group_members where user_id = v_user and role = 'owner' and state = 'active') >= 20 then
    raise exception 'too_many_groups';
  end if;
  insert into public.groups (name, color_index, created_by, visibility, description, focus)
  values (btrim(p_name), p_color_index, v_user, p_visibility, nullif(btrim(p_description), ''), p_focus) returning id into v_group;
  insert into public.group_members (group_id, user_id, role) values (v_group, v_user, 'owner');
  insert into public.audit_events (group_id, actor, action, details) values (v_group, v_user, 'group_created', jsonb_build_object('visibility', p_visibility));
  return v_group;
end $$;

-- Description and focus: admins. Visibility: owner only.
create or replace function public.update_group_profile(p_group uuid, p_description text, p_focus text, p_visibility text)
returns void language plpgsql security definer set search_path = '' as $$
declare v_user uuid := private.require_user(); v_old text;
begin
  if not private.is_group_admin(p_group, v_user) then raise exception 'not_allowed' using errcode = '42501'; end if;
  select visibility into v_old from public.groups where id = p_group;
  if p_visibility <> v_old and not exists (select 1 from public.group_members where group_id = p_group and user_id = v_user and role = 'owner' and state = 'active') then
    raise exception 'owner_only';
  end if;
  if p_visibility = 'public' and (select count(*) from public.group_members where group_id = p_group and state = 'active') > 50 then
    raise exception 'group_full';
  end if;
  update public.groups set description = nullif(btrim(p_description), ''), focus = p_focus, visibility = p_visibility where id = p_group;
  insert into public.audit_events (group_id, actor, action, details)
  values (p_group, v_user, 'group_profile_updated', jsonb_build_object('visibility', p_visibility));
end $$;

-- Public groups only. Reveals nothing about members beyond the count.
create or replace function public.discover_groups(p_query text default null, p_focus text default null)
returns table (id uuid, name text, description text, focus text, color_index smallint, member_count int,
               season_name text, goal_mode text, is_member boolean)
language sql stable security definer set search_path = '' as $$
  select g.id, g.name, g.description, g.focus, g.color_index,
         (select count(*)::int from public.group_members m where m.group_id = g.id and m.state = 'active'),
         se.name, se.goal_mode, private.is_group_member(g.id)
  from public.groups g
  left join public.seasons se on se.group_id = g.id and se.status = 'active'
  where auth.uid() is not null and g.visibility = 'public'
    and (p_focus is null or g.focus = p_focus)
    and (p_query is null or btrim(p_query) = '' or g.name ilike '%' || btrim(p_query) || '%' or g.description ilike '%' || btrim(p_query) || '%')
    and not exists (select 1 from public.group_members r where r.group_id = g.id and r.user_id = auth.uid() and r.state = 'removed')
    and exists (select 1 from public.group_members m where m.group_id = g.id and m.state = 'active')
  order by 6 desc, g.created_at desc
  limit 50;
$$;

create or replace function public.join_public_group(p_group uuid)
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_user uuid := private.require_user();
begin
  if not exists (select 1 from public.groups where id = p_group and visibility = 'public') then raise exception 'not_allowed' using errcode = '42501'; end if;
  if private.is_group_member(p_group, v_user) then return p_group; end if;
  if exists (select 1 from public.group_members where group_id = p_group and user_id = v_user and state = 'removed') then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  if not exists (select 1 from public.profiles where id = v_user) then raise exception 'profile_required'; end if;
  if (select count(*) from public.group_members where group_id = p_group and state = 'active') >= 50 then raise exception 'group_full'; end if;
  if (select count(*) from public.audit_events where actor = v_user and action = 'member_joined' and created_at > now() - interval '1 day') >= 10 then
    raise exception 'rate_limited';
  end if;
  insert into public.group_members (group_id, user_id, role, state) values (p_group, v_user, 'member', 'active')
  on conflict (group_id, user_id) do update set state = 'active', role = 'member', joined_at = now();
  insert into public.audit_events (group_id, actor, action, details) values (p_group, v_user, 'member_joined', '{"via":"discover"}');
  return p_group;
end $$;

-- All points a group has ever earned (for the group cabin). Never decreases except when a check-in is deleted.
create or replace function public.group_points(p_group uuid)
returns int language sql stable security definer set search_path = '' as $$
  select coalesce(sum(l.delta * a.points), 0)::int
  from public.season_ledger l
  join public.seasons s on s.id = l.season_id
  join public.activities a on a.id = l.activity_id
  where s.group_id = p_group and private.is_group_member(p_group);
$$;

-- ---------------------------------------------------------------- chat

create or replace function public.post_message(p_group uuid, p_body text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_user uuid := private.require_user(); v_id uuid;
begin
  if not private.is_group_member(p_group, v_user) then raise exception 'not_allowed' using errcode = '42501'; end if;
  if (select count(*) from public.group_messages where user_id = v_user and created_at > now() - interval '1 minute') >= 20 then
    raise exception 'rate_limited';
  end if;
  insert into public.group_messages (group_id, user_id, body) values (p_group, v_user, btrim(p_body)) returning id into v_id;
  return v_id;
end $$;

create or replace function public.delete_message(p_message uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare v_user uuid := private.require_user();
begin
  update public.group_messages m set deleted_at = now(), body = '[deleted]'
  where m.id = p_message and m.deleted_at is null
    and (m.user_id = v_user or private.is_group_admin(m.group_id, v_user));
  if not found then raise exception 'not_allowed' using errcode = '42501'; end if;
end $$;

-- ---------------------------------------------------------------- seasons

drop function public.start_season(uuid, text, text, date, int, int, int, int, text);
create function public.start_season(
  p_group uuid, p_name text, p_timezone text, p_starts_on date, p_weeks int,
  p_target_strong_weeks int, p_min_minutes int default 20, p_threshold_pct int default 75, p_mode text default 'together',
  p_goal_mode text default 'commitment', p_weekly_points int default null, p_body_target int default null)
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_user uuid := private.require_user(); v_season uuid;
begin
  if not private.is_group_admin(p_group, v_user) then raise exception 'not_allowed' using errcode = '42501'; end if;
  if not exists (select 1 from pg_catalog.pg_timezone_names where name = p_timezone) then raise exception 'invalid_timezone'; end if;
  if p_starts_on < (now() at time zone p_timezone)::date - 6 then raise exception 'start_in_past'; end if;
  insert into public.seasons (group_id, name, timezone, starts_on, weeks, target_strong_weeks, min_minutes, threshold_pct, mode,
                              goal_mode, weekly_points, body_target, created_by)
  values (p_group, btrim(p_name), p_timezone, p_starts_on, p_weeks, p_target_strong_weeks, p_min_minutes, p_threshold_pct, p_mode,
          p_goal_mode, case when p_goal_mode = 'points' then p_weekly_points end, case when p_goal_mode = 'body' then p_body_target end, v_user)
  returning id into v_season;
  insert into public.audit_events (group_id, actor, action, details)
  values (p_group, v_user, 'season_started', jsonb_build_object('season_id', v_season, 'weeks', p_weeks, 'goal_mode', p_goal_mode));
  return v_season;
end $$;

-- Same as v1, plus: body areas and points are stored; personal goals are only required in 'commitment' mode.
drop function public.log_activity(uuid, text, timestamptz, int, text, text);
create function public.log_activity(
  p_client_key uuid, p_type text, p_started_at timestamptz,
  p_duration_min int default null, p_note text default null, p_visibility text default 'group',
  p_muscles text[] default null, p_share_public boolean default false)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := private.require_user();
  v_activity uuid; v_existing boolean := false; v_points int;
  v_muscles text[] := case when p_muscles is null or cardinality(p_muscles) = 0 then private.default_muscles(p_type)
                           else private.clean_muscles(p_muscles) end;
  s record; v_local date; v_week int; v_reason text;
  v_results jsonb := '[]'::jsonb;
begin
  if p_started_at > now() + interval '5 minutes' then raise exception 'in_future'; end if;
  if p_started_at < now() - interval '48 hours' then raise exception 'too_old'; end if;
  v_points := private.activity_points(p_duration_min, v_muscles);

  insert into public.activities (user_id, client_key, activity_type, started_at, duration_min, note, visibility, muscles, points, share_public)
  values (v_user, p_client_key, p_type, p_started_at, p_duration_min, nullif(btrim(p_note), ''), p_visibility, v_muscles, v_points,
          coalesce(p_share_public, false) and p_visibility = 'group')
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

-- ---------------------------------------------------------------- read models (now with points and body areas)

drop function public.season_week_status(uuid);
drop function public.season_member_weeks(uuid);

create function public.season_member_weeks(p_season uuid)
returns table (user_id uuid, week int, counted int, commitment int, paused boolean, met boolean, points int, muscles text[])
language sql stable security definer set search_path = '' as $$
  with s as (select * from public.seasons where id = p_season and private.is_group_member(group_id)),
  members as (select m.user_id from public.group_members m join s on s.group_id = m.group_id where m.state = 'active'),
  weeks as (select generate_series(1, (select weeks from s)) as week),
  per_activity as (
    select l.user_id, l.week, l.activity_id, sum(l.delta)::int as net
    from public.season_ledger l join s on s.id = l.season_id group by l.user_id, l.week, l.activity_id),
  counts as (
    select p.user_id, p.week, sum(p.net)::int as counted,
           coalesce(sum(case when p.net > 0 then a.points else 0 end), 0)::int as points
    from per_activity p left join public.activities a on a.id = p.activity_id
    group by p.user_id, p.week),
  areas as (
    select p.user_id, p.week, array_agg(distinct x order by x) as muscles
    from per_activity p join public.activities a on a.id = p.activity_id cross join lateral unnest(a.muscles) x
    where p.net > 0 group by p.user_id, p.week)
  select m.user_id, w.week,
         coalesce(c.counted, 0),
         private.commitment_for(p_season, m.user_id, w.week),
         exists (select 1 from public.rest_weeks r where r.season_id = p_season and r.user_id = m.user_id and r.week = w.week),
         case when (select goal_mode from s) = 'commitment'
              then coalesce(c.counted, 0) >= coalesce(private.commitment_for(p_season, m.user_id, w.week), 2147483647)
              else coalesce(c.counted, 0) >= coalesce(private.commitment_for(p_season, m.user_id, w.week), 1) end,
         coalesce(c.points, 0),
         coalesce(ar.muscles, '{}'::text[])
  from members m cross join weeks w
  left join counts c on c.user_id = m.user_id and c.week = w.week
  left join areas ar on ar.user_id = m.user_id and ar.week = w.week;
$$;

-- Per week: expected, met, paused, strong, full, plus the group's points and combined body areas.
-- Strong week: commitment mode = threshold of members met their goal; points mode = weekly target reached;
-- body mode = enough areas covered together. Full week = strong and everyone expected did their part.
create function public.season_week_status(p_season uuid)
returns table (week int, expected int, met int, paused int, strong boolean, full_week boolean, points int, muscles text[])
language sql stable security definer set search_path = '' as $$
  with s as (select goal_mode, threshold_pct, weekly_points, body_target from public.seasons where id = p_season),
  mw as (select * from public.season_member_weeks(p_season)),
  agg as (
    select mw.week,
      count(*) filter (where not mw.paused and ((select goal_mode from s) <> 'commitment' or mw.commitment is not null))::int as expected,
      count(*) filter (where not mw.paused and mw.met)::int as met,
      count(*) filter (where mw.paused)::int as paused,
      coalesce(sum(mw.points), 0)::int as points
    from mw group by mw.week),
  areas as (
    select mw.week, array_agg(distinct x order by x) as muscles from mw cross join lateral unnest(mw.muscles) x group by mw.week),
  judged as (
    select a.*, coalesce(ar.muscles, '{}'::text[]) as muscles,
      case (select goal_mode from s)
        when 'points' then a.expected > 0 and a.points >= (select weekly_points from s)
        when 'body' then a.expected > 0 and cardinality(coalesce(ar.muscles, '{}'::text[])) >= (select body_target from s)
        else a.expected > 0 and a.met * 100 >= (select threshold_pct from s) * a.expected end as strong
    from agg a left join areas ar on ar.week = a.week)
  select j.week, j.expected, j.met, j.paused, j.strong, j.strong and j.met = j.expected, j.points, j.muscles
  from judged j order by j.week;
$$;

-- ---------------------------------------------------------------- RLS and grants

alter table public.group_messages enable row level security;
create policy group_messages_read on public.group_messages for select to authenticated
  using (deleted_at is null and private.is_group_member(group_id));
revoke all on public.group_messages from anon, authenticated;
grant select on public.group_messages to authenticated;

revoke all on function private.default_muscles(text), private.clean_muscles(text[]), private.activity_points(int, text[]),
  private.shares_private_group(uuid, uuid), private.can_see_photo(text, uuid) from public, anon;
grant execute on function private.shares_private_group(uuid, uuid), private.can_see_photo(text, uuid) to authenticated;

revoke all on function
  public.create_group(text, int, text, text, text), public.update_group_profile(uuid, text, text, text),
  public.discover_groups(text, text), public.join_public_group(uuid), public.group_points(uuid),
  public.post_message(uuid, text), public.delete_message(uuid),
  public.start_season(uuid, text, text, date, int, int, int, int, text, text, int, int),
  public.log_activity(uuid, text, timestamptz, int, text, text, text[], boolean),
  public.season_member_weeks(uuid), public.season_week_status(uuid)
  from public, anon;
grant execute on function
  public.create_group(text, int, text, text, text), public.update_group_profile(uuid, text, text, text),
  public.discover_groups(text, text), public.join_public_group(uuid), public.group_points(uuid),
  public.post_message(uuid, text), public.delete_message(uuid),
  public.start_season(uuid, text, text, date, int, int, int, int, text, text, int, int),
  public.log_activity(uuid, text, timestamptz, int, text, text, text[], boolean),
  public.season_member_weeks(uuid), public.season_week_status(uuid)
  to authenticated;

-- Photos: read access follows the check-in, not the person.
do $$
begin
  if exists (select 1 from pg_namespace where nspname = 'storage') then
    execute 'drop policy if exists checkin_photos_read on storage.objects';
    execute $p$create policy checkin_photos_read on storage.objects for select to authenticated
      using (bucket_id = 'checkin-photos' and ((storage.foldername(name))[1] = (select auth.uid())::text or private.can_see_photo(name)))$p$;
  end if;
end $$;
