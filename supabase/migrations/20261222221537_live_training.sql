-- Lift together live: see that a friend is training right now and send them a cheer.
-- Opt-in on the device; while on, the app sends a heartbeat about once a minute with the time the workout
-- started and the exercise it is on. Nothing else (no weights, reps or place) is shared. A session counts as
-- live while its heartbeat is under 3 minutes old, so a closed or crashed app simply drops off.
-- Visible only to people who share a *private* group with you: strangers in public groups never see it.

create table public.live_sessions (
  user_id     uuid primary key references auth.users (id) on delete cascade,
  started_at  timestamptz not null,
  exercise    text check (exercise is null or char_length(exercise) between 1 and 60),
  updated_at  timestamptz not null default now()
);

create table public.live_cheers (
  id               uuid primary key default gen_random_uuid(),
  to_user          uuid not null references auth.users (id) on delete cascade,
  -- Which session of theirs the cheer was for (their started_at), for the per-session limit.
  session_started  timestamptz not null,
  from_user        uuid not null references auth.users (id) on delete cascade,
  kind             text not null check (kind in ('clap','strong','heart','smile')),
  created_at       timestamptz not null default now()
);
create index live_cheers_to on public.live_cheers (to_user, created_at desc);
create index live_cheers_limit on public.live_cheers (to_user, from_user, session_started);

-- ---------------------------------------------------------------- writes

create or replace function public.live_heartbeat(p_started_at timestamptz, p_exercise text default null)
returns void language plpgsql security definer set search_path = '' as $$
declare v_user uuid := private.require_user();
begin
  if p_started_at is null or p_started_at > now() + interval '5 minutes' or p_started_at < now() - interval '12 hours' then
    raise exception 'invalid_live';
  end if;
  insert into public.live_sessions (user_id, started_at, exercise, updated_at)
  values (v_user, p_started_at, nullif(left(btrim(coalesce(p_exercise, '')), 60), ''), now())
  on conflict (user_id) do update
    set started_at = excluded.started_at, exercise = excluded.exercise, updated_at = now();
  -- Cheers from earlier sessions are no longer needed.
  delete from public.live_cheers where to_user = v_user and session_started <> p_started_at;
end $$;

create or replace function public.live_end()
returns void language plpgsql security definer set search_path = '' as $$
declare v_user uuid := private.require_user();
begin
  delete from public.live_sessions where user_id = v_user;
end $$;

-- Up to 3 cheers from one person per session, only while it is live and only between private-group friends.
create or replace function public.send_cheer(p_to uuid, p_kind text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := private.require_user();
  v_started timestamptz;
begin
  if p_kind is null or p_kind not in ('clap','strong','heart','smile') then raise exception 'invalid_cheer'; end if;
  if p_to = v_user then raise exception 'not_allowed' using errcode = '42501'; end if;
  select started_at into v_started from public.live_sessions
  where user_id = p_to and updated_at > now() - interval '3 minutes';
  if v_started is null or not private.shares_private_group(p_to, v_user) then raise exception 'not_live'; end if;
  if (select count(*) from public.live_cheers where to_user = p_to and from_user = v_user and session_started = v_started) >= 3 then
    raise exception 'too_many_cheers';
  end if;
  insert into public.live_cheers (to_user, session_started, from_user, kind) values (p_to, v_started, v_user, p_kind);
end $$;

-- ---------------------------------------------------------------- reads

alter table public.live_sessions enable row level security;
alter table public.live_cheers enable row level security;

create policy live_sessions_read on public.live_sessions for select to authenticated
  using (updated_at > now() - interval '3 minutes'
         and (user_id = (select auth.uid()) or private.shares_private_group(user_id)));

create policy live_cheers_read on public.live_cheers for select to authenticated
  using (to_user = (select auth.uid()) or from_user = (select auth.uid()));

revoke all on public.live_sessions, public.live_cheers from anon, authenticated;
grant select on public.live_sessions, public.live_cheers to authenticated;

revoke all on function public.live_heartbeat(timestamptz, text), public.live_end(), public.send_cheer(uuid, text) from public, anon;
grant execute on function public.live_heartbeat(timestamptz, text), public.live_end(), public.send_cheer(uuid, text) to authenticated;
