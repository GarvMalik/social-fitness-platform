-- Talkoot core schema v1: profiles, groups, invites, seasons, commitments, check-ins, ledger, audit.
-- Principles (DECISION_LOG D-011): clients can READ their groups' data through RLS, but every write that
-- changes membership, scoring or seasons goes through SECURITY DEFINER functions below. The ledger is append-only.

create extension if not exists pgcrypto;

-- Helpers used by RLS policies live in a schema the Data API does not expose,
-- so they cannot be called as RPC to probe other people's memberships.
create schema if not exists private;

-- ---------------------------------------------------------------- tables

create table public.profiles (
  id            uuid primary key references auth.users (id) on delete cascade,
  display_name  text not null check (char_length(btrim(display_name)) between 1 and 40),
  color_index   smallint not null default 0 check (color_index between 0 and 7),
  created_at    timestamptz not null default now()
);

create table public.groups (
  id            uuid primary key default gen_random_uuid(),
  name          text not null check (char_length(btrim(name)) between 1 and 50),
  color_index   smallint not null default 0 check (color_index between 0 and 7),
  created_by    uuid not null references auth.users (id),
  created_at    timestamptz not null default now()
);

create table public.group_members (
  group_id   uuid not null references public.groups (id) on delete cascade,
  user_id    uuid not null references public.profiles (id) on delete cascade, -- a profile is required before joining
  role       text not null default 'member' check (role in ('owner', 'admin', 'member')),
  state      text not null default 'active' check (state in ('active', 'left', 'removed')),
  joined_at  timestamptz not null default now(),
  primary key (group_id, user_id)
);
create unique index one_active_owner_per_group on public.group_members (group_id) where role = 'owner' and state = 'active';
create index group_members_user on public.group_members (user_id) where state = 'active';

create table public.invitations (
  id          uuid primary key default gen_random_uuid(),
  group_id    uuid not null references public.groups (id) on delete cascade,
  code        text not null unique check (code ~ '^[A-HJ-NP-Z2-9]{8}$'),
  created_by  uuid not null references auth.users (id),
  expires_at  timestamptz not null,
  max_uses    int not null default 20 check (max_uses between 1 and 100),
  use_count   int not null default 0,
  revoked_at  timestamptz,
  created_at  timestamptz not null default now()
);

create table public.seasons (
  id                   uuid primary key default gen_random_uuid(),
  group_id             uuid not null references public.groups (id) on delete cascade,
  name                 text not null check (char_length(btrim(name)) between 1 and 60),
  timezone             text not null,
  starts_on            date not null check (extract(isodow from starts_on) = 1), -- always a Monday
  weeks                smallint not null check (weeks between 4 and 8),
  min_minutes          smallint not null default 20 check (min_minutes between 0 and 180),
  threshold_pct        smallint not null default 75 check (threshold_pct between 50 and 100),
  target_strong_weeks  smallint not null check (target_strong_weeks >= 1),
  mode                 text not null default 'together' check (mode in ('together', 'together_standings', 'teams')),
  max_rest_weeks       smallint not null default 2 check (max_rest_weeks between 0 and 4),
  status               text not null default 'active' check (status in ('active', 'ended')),
  created_by           uuid not null references auth.users (id),
  created_at           timestamptz not null default now(),
  check (target_strong_weeks <= weeks)
);
create unique index one_active_season_per_group on public.seasons (group_id) where status = 'active';

-- A commitment applies from effective_week onward, until a later row replaces it.
create table public.commitments (
  season_id          uuid not null references public.seasons (id) on delete cascade,
  user_id            uuid not null references auth.users (id) on delete cascade,
  effective_week     smallint not null check (effective_week >= 1),
  sessions_per_week  smallint not null check (sessions_per_week between 1 and 7),
  created_at         timestamptz not null default now(),
  primary key (season_id, user_id, effective_week)
);

-- Planned rest ("Paused") weeks. The reason is deliberately NOT stored (health-data minimisation, D-013).
create table public.rest_weeks (
  season_id  uuid not null references public.seasons (id) on delete cascade,
  user_id    uuid not null references auth.users (id) on delete cascade,
  week       smallint not null check (week >= 1),
  primary key (season_id, user_id, week)
);

create table public.activities (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references auth.users (id) on delete cascade,
  client_key     uuid not null,                      -- idempotency key generated on the device
  activity_type  text not null check (activity_type in ('gym','run','walk','cycle','swim','yoga','sport','climb','other')),
  started_at     timestamptz not null,
  duration_min   smallint check (duration_min between 1 and 600),
  note           text check (char_length(note) <= 280),
  visibility     text not null default 'group' check (visibility in ('group', 'private')),
  created_at     timestamptz not null default now(),
  deleted_at     timestamptz,
  unique (user_id, client_key)
);
create index activities_user_time on public.activities (user_id, started_at desc);

-- Append-only ledger of counted sessions. +1 counts a session, -1 reverses it. Never updated or deleted.
create table public.season_ledger (
  id           bigint generated always as identity primary key,
  season_id    uuid not null references public.seasons (id) on delete cascade,
  user_id      uuid not null references auth.users (id) on delete cascade,
  activity_id  uuid references public.activities (id) on delete set null,
  week         smallint not null,
  local_date   date not null,
  delta        smallint not null check (delta in (1, -1)),
  reason       text not null,
  actor        uuid not null references auth.users (id),
  created_at   timestamptz not null default now()
);
create unique index ledger_one_credit_per_activity on public.season_ledger (season_id, activity_id) where delta = 1;
create unique index ledger_one_reversal_per_activity on public.season_ledger (season_id, activity_id) where delta = -1;
create index ledger_season_user_week on public.season_ledger (season_id, user_id, week);

create table public.audit_events (
  id          bigint generated always as identity primary key,
  group_id    uuid not null references public.groups (id) on delete cascade,
  actor       uuid references auth.users (id) on delete set null,
  action      text not null,
  details     jsonb not null default '{}'::jsonb,
  created_at  timestamptz not null default now()
);
create index audit_events_group on public.audit_events (group_id, created_at desc);

-- ---------------------------------------------------------------- helpers

create or replace function private.is_group_member(p_group uuid, p_user uuid default auth.uid())
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.group_members m
                 where m.group_id = p_group and m.user_id = p_user and m.state = 'active');
$$;

create or replace function private.is_group_admin(p_group uuid, p_user uuid default auth.uid())
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.group_members m
                 where m.group_id = p_group and m.user_id = p_user and m.state = 'active' and m.role in ('owner','admin'));
$$;

create or replace function private.shares_group(p_other uuid, p_user uuid default auth.uid())
returns boolean language sql stable security definer set search_path = '' as $$
  select p_other = p_user or exists (
    select 1 from public.group_members a join public.group_members b on a.group_id = b.group_id
    where a.user_id = p_user and b.user_id = p_other and a.state = 'active' and b.state = 'active');
$$;

create or replace function private.require_user() returns uuid language plpgsql stable set search_path = '' as $$
declare v uuid := auth.uid();
begin
  if v is null then raise exception 'not_authenticated' using errcode = '28000'; end if;
  return v;
end $$;

-- Week number (1-based) of a local date within a season; may be < 1 or > weeks when outside it.
create or replace function private.season_week(p_starts_on date, p_local date)
returns int language sql immutable as $$ select ((p_local - p_starts_on) / 7) + 1 $$;

create or replace function private.commitment_for(p_season uuid, p_user uuid, p_week int)
returns int language sql stable security definer set search_path = '' as $$
  select c.sessions_per_week from public.commitments c
  where c.season_id = p_season and c.user_id = p_user and c.effective_week <= p_week
  order by c.effective_week desc limit 1;
$$;

-- ---------------------------------------------------------------- write API (RPC)

create or replace function public.upsert_profile(p_display_name text, p_color_index int default 0)
returns void language plpgsql security definer set search_path = '' as $$
declare v_user uuid := private.require_user();
begin
  insert into public.profiles (id, display_name, color_index) values (v_user, btrim(p_display_name), p_color_index)
  on conflict (id) do update set display_name = excluded.display_name, color_index = excluded.color_index;
end $$;

create or replace function public.create_group(p_name text, p_color_index int default 0)
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_user uuid := private.require_user(); v_group uuid;
begin
  if (select count(*) from public.group_members where user_id = v_user and role = 'owner' and state = 'active') >= 20 then
    raise exception 'too_many_groups';
  end if;
  insert into public.groups (name, color_index, created_by) values (btrim(p_name), p_color_index, v_user) returning id into v_group;
  insert into public.group_members (group_id, user_id, role) values (v_group, v_user, 'owner');
  insert into public.audit_events (group_id, actor, action) values (v_group, v_user, 'group_created');
  return v_group;
end $$;

create or replace function public.create_invite(p_group uuid, p_valid_days int default 7, p_max_uses int default 20)
returns text language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := private.require_user();
  v_alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; -- no 0/O/1/I to avoid misreading
  v_code text; v_bytes bytea; i int;
begin
  if not private.is_group_admin(p_group, v_user) then raise exception 'not_allowed' using errcode = '42501'; end if;
  if p_valid_days not between 1 and 30 then raise exception 'invalid_validity'; end if;
  loop
    v_bytes := extensions.gen_random_bytes(8);
    v_code := '';
    for i in 0..7 loop v_code := v_code || substr(v_alphabet, (get_byte(v_bytes, i) % 32) + 1, 1); end loop;
    exit when not exists (select 1 from public.invitations where code = v_code);
  end loop;
  insert into public.invitations (group_id, code, created_by, expires_at, max_uses)
  values (p_group, v_code, v_user, now() + make_interval(days => p_valid_days), p_max_uses);
  insert into public.audit_events (group_id, actor, action, details) values (p_group, v_user, 'invite_created', jsonb_build_object('max_uses', p_max_uses));
  return v_code;
end $$;

create or replace function public.revoke_invite(p_code text)
returns void language plpgsql security definer set search_path = '' as $$
declare v_user uuid := private.require_user(); v_group uuid;
begin
  select group_id into v_group from public.invitations where code = upper(p_code);
  if v_group is null or not private.is_group_admin(v_group, v_user) then raise exception 'not_allowed' using errcode = '42501'; end if;
  update public.invitations set revoked_at = now() where code = upper(p_code) and revoked_at is null;
  insert into public.audit_events (group_id, actor, action) values (v_group, v_user, 'invite_revoked');
end $$;

-- Minimal preview so an invitee can see what they are joining. Reveals only the group name and member count.
create or replace function public.preview_invite(p_code text)
returns table (group_name text, member_count int) language sql stable security definer set search_path = '' as $$
  select g.name, (select count(*)::int from public.group_members m where m.group_id = g.id and m.state = 'active')
  from public.invitations i join public.groups g on g.id = i.group_id
  where i.code = upper(btrim(p_code)) and i.revoked_at is null and i.expires_at > now() and i.use_count < i.max_uses;
$$;

create or replace function public.join_group(p_code text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_user uuid := private.require_user(); v_inv public.invitations;
begin
  select * into v_inv from public.invitations where code = upper(btrim(p_code)) for update;
  if v_inv.id is null or v_inv.revoked_at is not null or v_inv.expires_at <= now() or v_inv.use_count >= v_inv.max_uses then
    raise exception 'invite_invalid';
  end if;
  if private.is_group_member(v_inv.group_id, v_user) then return v_inv.group_id; end if; -- idempotent
  if exists (select 1 from public.group_members where group_id = v_inv.group_id and user_id = v_user and state = 'removed') then
    raise exception 'invite_invalid'; -- removed members cannot rejoin via link
  end if;
  if (select count(*) from public.group_members where group_id = v_inv.group_id and state = 'active') >= 30 then
    raise exception 'group_full';
  end if;
  insert into public.group_members (group_id, user_id, role, state) values (v_inv.group_id, v_user, 'member', 'active')
  on conflict (group_id, user_id) do update set state = 'active', role = 'member', joined_at = now();
  update public.invitations set use_count = use_count + 1 where id = v_inv.id;
  insert into public.audit_events (group_id, actor, action) values (v_inv.group_id, v_user, 'member_joined');
  return v_inv.group_id;
end $$;

create or replace function public.leave_group(p_group uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare v_user uuid := private.require_user();
begin
  if exists (select 1 from public.group_members where group_id = p_group and user_id = v_user and role = 'owner' and state = 'active')
     and (select count(*) from public.group_members where group_id = p_group and state = 'active') > 1 then
    raise exception 'transfer_ownership_first';
  end if;
  update public.group_members set state = 'left' where group_id = p_group and user_id = v_user and state = 'active';
  if not found then raise exception 'not_allowed' using errcode = '42501'; end if;
  insert into public.audit_events (group_id, actor, action) values (p_group, v_user, 'member_left');
end $$;

create or replace function public.start_season(
  p_group uuid, p_name text, p_timezone text, p_starts_on date, p_weeks int,
  p_target_strong_weeks int, p_min_minutes int default 20, p_threshold_pct int default 75, p_mode text default 'together')
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_user uuid := private.require_user(); v_season uuid;
begin
  if not private.is_group_admin(p_group, v_user) then raise exception 'not_allowed' using errcode = '42501'; end if;
  if not exists (select 1 from pg_catalog.pg_timezone_names where name = p_timezone) then raise exception 'invalid_timezone'; end if;
  if p_starts_on < (now() at time zone p_timezone)::date - 6 then raise exception 'start_in_past'; end if;
  insert into public.seasons (group_id, name, timezone, starts_on, weeks, target_strong_weeks, min_minutes, threshold_pct, mode, created_by)
  values (p_group, btrim(p_name), p_timezone, p_starts_on, p_weeks, p_target_strong_weeks, p_min_minutes, p_threshold_pct, p_mode, v_user)
  returning id into v_season;
  insert into public.audit_events (group_id, actor, action, details)
  values (p_group, v_user, 'season_started', jsonb_build_object('season_id', v_season, 'weeks', p_weeks, 'threshold_pct', p_threshold_pct, 'min_minutes', p_min_minutes));
  return v_season;
end $$;

-- Sets the caller's weekly commitment. The first commitment applies from the current week;
-- later changes apply from next week, so nobody can lower the bar for a week already in progress.
create or replace function public.set_commitment(p_season uuid, p_sessions int)
returns int language plpgsql security definer set search_path = '' as $$
declare v_user uuid := private.require_user(); s public.seasons; v_week int; v_from int;
begin
  select * into s from public.seasons where id = p_season;
  if s.id is null or not private.is_group_member(s.group_id, v_user) or s.status <> 'active' then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  v_week := greatest(1, private.season_week(s.starts_on, (now() at time zone s.timezone)::date));
  v_from := case when exists (select 1 from public.commitments where season_id = p_season and user_id = v_user) then v_week + 1 else v_week end;
  if v_from > s.weeks then raise exception 'season_over'; end if;
  insert into public.commitments (season_id, user_id, effective_week, sessions_per_week) values (p_season, v_user, v_from, p_sessions)
  on conflict (season_id, user_id, effective_week) do update set sessions_per_week = excluded.sessions_per_week, created_at = now();
  return v_from;
end $$;

create or replace function public.set_rest_week(p_season uuid, p_week int, p_rest boolean)
returns void language plpgsql security definer set search_path = '' as $$
declare v_user uuid := private.require_user(); s public.seasons; v_current int;
begin
  select * into s from public.seasons where id = p_season;
  if s.id is null or not private.is_group_member(s.group_id, v_user) then raise exception 'not_allowed' using errcode = '42501'; end if;
  v_current := private.season_week(s.starts_on, (now() at time zone s.timezone)::date);
  if p_week < greatest(v_current, 1) or p_week > s.weeks then raise exception 'invalid_week'; end if;
  if p_rest then
    if (select count(*) from public.rest_weeks where season_id = p_season and user_id = v_user) >= s.max_rest_weeks then
      raise exception 'no_rest_weeks_left';
    end if;
    insert into public.rest_weeks values (p_season, v_user, p_week) on conflict do nothing;
  else
    delete from public.rest_weeks where season_id = p_season and user_id = v_user and week = p_week;
  end if;
end $$;

-- Logs a check-in and decides, per active season the user belongs to, whether it counts.
-- Idempotent on (user, client_key): a retry returns the original outcome.
create or replace function public.log_activity(
  p_client_key uuid, p_type text, p_started_at timestamptz,
  p_duration_min int default null, p_note text default null, p_visibility text default 'group')
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := private.require_user();
  v_activity uuid; v_existing boolean := false;
  s record; v_local date; v_week int; v_reason text;
  v_results jsonb := '[]'::jsonb;
begin
  if p_started_at > now() + interval '5 minutes' then raise exception 'in_future'; end if;
  if p_started_at < now() - interval '48 hours' then raise exception 'too_old'; end if;

  insert into public.activities (user_id, client_key, activity_type, started_at, duration_min, note, visibility)
  values (v_user, p_client_key, p_type, p_started_at, p_duration_min, nullif(btrim(p_note), ''), p_visibility)
  on conflict (user_id, client_key) do nothing
  returning id into v_activity;

  if v_activity is null then
    select id into v_activity from public.activities where user_id = v_user and client_key = p_client_key;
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
    elsif private.commitment_for(s.id, v_user, v_week) is null then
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

  return jsonb_build_object('activity_id', v_activity, 'duplicate', v_existing, 'seasons', v_results);
end $$;

create or replace function public.delete_activity(p_activity uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare v_user uuid := private.require_user(); l record;
begin
  update public.activities set deleted_at = now(), note = null where id = p_activity and user_id = v_user and deleted_at is null;
  if not found then raise exception 'not_allowed' using errcode = '42501'; end if;
  for l in select * from public.season_ledger where activity_id = p_activity and delta = 1 loop
    insert into public.season_ledger (season_id, user_id, activity_id, week, local_date, delta, reason, actor)
    values (l.season_id, l.user_id, l.activity_id, l.week, l.local_date, -1, 'deleted_by_owner', v_user)
    on conflict do nothing;
  end loop;
end $$;

-- ---------------------------------------------------------------- read models

-- Per member, per week: counted sessions, commitment, paused, and whether the commitment was met.
create or replace function public.season_member_weeks(p_season uuid)
returns table (user_id uuid, week int, counted int, commitment int, paused boolean, met boolean)
language sql stable security definer set search_path = '' as $$
  with s as (select * from public.seasons where id = p_season and private.is_group_member(group_id)),
  members as (select m.user_id from public.group_members m join s on s.group_id = m.group_id where m.state = 'active'),
  weeks as (select generate_series(1, (select weeks from s)) as week),
  counts as (
    select l.user_id, l.week, sum(l.delta)::int as counted
    from public.season_ledger l join s on s.id = l.season_id group by l.user_id, l.week)
  select m.user_id, w.week,
         coalesce(c.counted, 0),
         private.commitment_for(p_season, m.user_id, w.week),
         exists (select 1 from public.rest_weeks r where r.season_id = p_season and r.user_id = m.user_id and r.week = w.week),
         coalesce(c.counted, 0) >= coalesce(private.commitment_for(p_season, m.user_id, w.week), 2147483647)
  from members m cross join weeks w
  left join counts c on c.user_id = m.user_id and c.week = w.week;
$$;

-- Per week: how many members were expected, how many met their commitment, and whether it was a strong/full week.
create or replace function public.season_week_status(p_season uuid)
returns table (week int, expected int, met int, paused int, strong boolean, full_week boolean)
language sql stable security definer set search_path = '' as $$
  with mw as (select * from public.season_member_weeks(p_season)),
       s as (select threshold_pct from public.seasons where id = p_season)
  select mw.week,
         count(*) filter (where not mw.paused and mw.commitment is not null)::int as expected,
         count(*) filter (where not mw.paused and mw.met)::int as met,
         count(*) filter (where mw.paused)::int as paused,
         count(*) filter (where not mw.paused and mw.commitment is not null) > 0
           and count(*) filter (where not mw.paused and mw.met) * 100
               >= (select threshold_pct from s) * count(*) filter (where not mw.paused and mw.commitment is not null),
         count(*) filter (where not mw.paused and mw.commitment is not null) > 0
           and count(*) filter (where not mw.paused and mw.met) = count(*) filter (where not mw.paused and mw.commitment is not null)
  from mw group by mw.week order by mw.week;
$$;

-- ---------------------------------------------------------------- row level security (read-only for clients)

alter table public.profiles       enable row level security;
alter table public.groups         enable row level security;
alter table public.group_members  enable row level security;
alter table public.invitations    enable row level security;
alter table public.seasons        enable row level security;
alter table public.commitments    enable row level security;
alter table public.rest_weeks     enable row level security;
alter table public.activities     enable row level security;
alter table public.season_ledger  enable row level security;
alter table public.audit_events   enable row level security;

create policy profiles_read on public.profiles for select to authenticated using (private.shares_group(id));
create policy groups_read on public.groups for select to authenticated using (private.is_group_member(id));
create policy members_read on public.group_members for select to authenticated using (private.is_group_member(group_id));
create policy invitations_read on public.invitations for select to authenticated using (private.is_group_admin(group_id));
create policy seasons_read on public.seasons for select to authenticated using (private.is_group_member(group_id));
create policy commitments_read on public.commitments for select to authenticated
  using (exists (select 1 from public.seasons s where s.id = season_id and private.is_group_member(s.group_id)));
create policy rest_weeks_read on public.rest_weeks for select to authenticated
  using (exists (select 1 from public.seasons s where s.id = season_id and private.is_group_member(s.group_id)));
create policy activities_read on public.activities for select to authenticated
  using (deleted_at is null and (user_id = auth.uid() or (visibility = 'group' and private.shares_group(user_id))));
create policy ledger_read on public.season_ledger for select to authenticated
  using (exists (select 1 from public.seasons s where s.id = season_id and private.is_group_member(s.group_id)));
create policy audit_read on public.audit_events for select to authenticated using (private.is_group_member(group_id));

-- No insert/update/delete policies exist: all writes go through the functions above.
revoke all on all tables in schema public from anon, authenticated;
grant select on all tables in schema public to authenticated;
revoke all on all functions in schema public from public, anon;
revoke all on all functions in schema private from public, anon;
grant usage on schema private to authenticated;
grant execute on function private.is_group_member(uuid, uuid), private.is_group_admin(uuid, uuid), private.shares_group(uuid, uuid)
  to authenticated;
grant execute on function
  public.upsert_profile(text, int), public.create_group(text, int), public.create_invite(uuid, int, int),
  public.revoke_invite(text), public.preview_invite(text), public.join_group(text), public.leave_group(uuid),
  public.start_season(uuid, text, text, date, int, int, int, int, text), public.set_commitment(uuid, int),
  public.set_rest_week(uuid, int, boolean), public.log_activity(uuid, text, timestamptz, int, text, text),
  public.delete_activity(uuid), public.season_member_weeks(uuid), public.season_week_status(uuid)
  to authenticated;
