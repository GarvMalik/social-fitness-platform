-- Slice 2 backend: reactions, comments, reports, photo check-ins, admin actions, season end and
-- account-deletion requests. Same rules as the core schema: clients read through RLS, every write
-- goes through a SECURITY DEFINER function that checks the caller.

-- ---------------------------------------------------------------- helpers

-- True when the caller may see this check-in: their own, or a group-visible one from someone they share a group with.
create or replace function private.can_see_activity(p_activity uuid, p_user uuid default auth.uid())
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.activities a
                 where a.id = p_activity and a.deleted_at is null
                   and (a.user_id = p_user or (a.visibility = 'group' and private.shares_group(a.user_id, p_user))));
$$;

-- Storage read check: does the caller share a group with the owner of this photo folder? Compares as
-- text, so a folder name that is not a user id simply returns false instead of failing a cast.
create or replace function private.can_see_photo_folder(p_folder text, p_user uuid default auth.uid())
returns boolean language sql stable security definer set search_path = '' as $$
  select p_folder = p_user::text or exists (
    select 1 from public.group_members a join public.group_members b on a.group_id = b.group_id
    where a.user_id = p_user and b.user_id::text = p_folder and a.state = 'active' and b.state = 'active');
$$;

-- ---------------------------------------------------------------- tables

alter table public.activities add column photo_path text check (photo_path is null or char_length(photo_path) <= 200);

-- A small, fixed reaction set (no counts on profiles, gamification framework section 7).
create table public.reactions (
  activity_id  uuid not null references public.activities (id) on delete cascade,
  user_id      uuid not null references auth.users (id) on delete cascade,
  kind         text not null check (kind in ('clap', 'strong', 'heart', 'smile')),
  created_at   timestamptz not null default now(),
  primary key (activity_id, user_id, kind)
);
create index reactions_user on public.reactions (user_id);

create table public.comments (
  id           uuid primary key default gen_random_uuid(),
  activity_id  uuid not null references public.activities (id) on delete cascade,
  user_id      uuid not null references auth.users (id) on delete cascade,
  body         text not null check (char_length(btrim(body)) between 1 and 500),
  created_at   timestamptz not null default now(),
  deleted_at   timestamptz
);
create index comments_activity on public.comments (activity_id, created_at);
create index comments_user on public.comments (user_id);

-- Reports go to the moderation queue (DSA Arts. 16-17). Never readable by clients.
create table public.reports (
  id           uuid primary key default gen_random_uuid(),
  reporter     uuid not null references auth.users (id) on delete cascade,
  target_type  text not null check (target_type in ('activity', 'comment', 'member')),
  target_id    uuid not null,
  group_id     uuid references public.groups (id) on delete set null,
  reason       text not null check (reason in ('spam', 'harassment', 'inappropriate', 'other')),
  details      text check (char_length(details) <= 500),
  status       text not null default 'open' check (status in ('open', 'actioned', 'dismissed')),
  created_at   timestamptz not null default now()
);
create index reports_reporter on public.reports (reporter);
create index reports_group on public.reports (group_id);

-- In-app deletion request; support completes it within 30 days (GDPR Art. 17, store rules).
create table public.deletion_requests (
  user_id       uuid primary key references auth.users (id) on delete cascade,
  requested_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------- write API (RPC)

create or replace function public.toggle_reaction(p_activity uuid, p_kind text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare v_user uuid := private.require_user();
begin
  if not private.can_see_activity(p_activity, v_user) then raise exception 'not_allowed' using errcode = '42501'; end if;
  delete from public.reactions where activity_id = p_activity and user_id = v_user and kind = p_kind;
  if found then return false; end if;
  insert into public.reactions (activity_id, user_id, kind) values (p_activity, v_user, p_kind);
  return true;
end $$;

create or replace function public.add_comment(p_activity uuid, p_body text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_user uuid := private.require_user(); v_id uuid;
begin
  if not private.can_see_activity(p_activity, v_user) then raise exception 'not_allowed' using errcode = '42501'; end if;
  if (select count(*) from public.comments where user_id = v_user and created_at > now() - interval '1 minute') >= 10 then
    raise exception 'rate_limited';
  end if;
  insert into public.comments (activity_id, user_id, body) values (p_activity, v_user, btrim(p_body)) returning id into v_id;
  return v_id;
end $$;

-- Authors can delete their comments; the check-in owner can remove comments on their own check-in.
create or replace function public.delete_comment(p_comment uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare v_user uuid := private.require_user();
begin
  update public.comments c set deleted_at = now(), body = '[deleted]'
  where c.id = p_comment and c.deleted_at is null
    and (c.user_id = v_user or exists (select 1 from public.activities a where a.id = c.activity_id and a.user_id = v_user));
  if not found then raise exception 'not_allowed' using errcode = '42501'; end if;
end $$;

create or replace function public.report_content(p_type text, p_target uuid, p_reason text, p_details text default null, p_group uuid default null)
returns void language plpgsql security definer set search_path = '' as $$
declare v_user uuid := private.require_user();
begin
  if p_group is not null and not private.is_group_member(p_group, v_user) then raise exception 'not_allowed' using errcode = '42501'; end if;
  if (select count(*) from public.reports where reporter = v_user and created_at > now() - interval '1 hour') >= 20 then
    raise exception 'rate_limited';
  end if;
  insert into public.reports (reporter, target_type, target_id, group_id, reason, details)
  values (v_user, p_type, p_target, p_group, p_reason, nullif(btrim(p_details), ''));
end $$;

-- Photos are uploaded to storage at <user id>/<activity id>.jpg, then attached here.
create or replace function public.attach_activity_photo(p_activity uuid, p_path text)
returns void language plpgsql security definer set search_path = '' as $$
declare v_user uuid := private.require_user();
begin
  if p_path is not null and p_path <> v_user::text || '/' || p_activity::text || '.jpg' then raise exception 'invalid_path'; end if;
  update public.activities set photo_path = p_path where id = p_activity and user_id = v_user and deleted_at is null;
  if not found then raise exception 'not_allowed' using errcode = '42501'; end if;
end $$;

create or replace function public.update_group(p_group uuid, p_name text, p_color_index int)
returns void language plpgsql security definer set search_path = '' as $$
declare v_user uuid := private.require_user();
begin
  if not private.is_group_admin(p_group, v_user) then raise exception 'not_allowed' using errcode = '42501'; end if;
  update public.groups set name = btrim(p_name), color_index = p_color_index where id = p_group;
  insert into public.audit_events (group_id, actor, action) values (p_group, v_user, 'group_updated');
end $$;

create or replace function public.transfer_ownership(p_group uuid, p_user uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare v_user uuid := private.require_user();
begin
  if not exists (select 1 from public.group_members where group_id = p_group and user_id = v_user and role = 'owner' and state = 'active') then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  if p_user = v_user or not private.is_group_member(p_group, p_user) then raise exception 'not_a_member'; end if;
  update public.group_members set role = 'admin' where group_id = p_group and user_id = v_user;
  update public.group_members set role = 'owner' where group_id = p_group and user_id = p_user;
  insert into public.audit_events (group_id, actor, action, details) values (p_group, v_user, 'ownership_transferred', jsonb_build_object('to', p_user));
end $$;

-- Owner only: make a member an admin or back to a member.
create or replace function public.set_member_role(p_group uuid, p_user uuid, p_role text)
returns void language plpgsql security definer set search_path = '' as $$
declare v_user uuid := private.require_user();
begin
  if p_role not in ('admin', 'member') then raise exception 'invalid_role'; end if;
  if not exists (select 1 from public.group_members where group_id = p_group and user_id = v_user and role = 'owner' and state = 'active') then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  update public.group_members set role = p_role where group_id = p_group and user_id = p_user and state = 'active' and role <> 'owner';
  if not found then raise exception 'not_a_member'; end if;
  insert into public.audit_events (group_id, actor, action, details) values (p_group, v_user, 'role_changed', jsonb_build_object('user', p_user, 'role', p_role));
end $$;

-- Admins remove members; only the owner removes admins; nobody removes the owner.
create or replace function public.remove_member(p_group uuid, p_user uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare v_user uuid := private.require_user(); v_role text; v_target text;
begin
  select role into v_role from public.group_members where group_id = p_group and user_id = v_user and state = 'active';
  select role into v_target from public.group_members where group_id = p_group and user_id = p_user and state = 'active';
  if v_role is null or v_role = 'member' or v_target is null or v_target = 'owner' or p_user = v_user
     or (v_target = 'admin' and v_role <> 'owner') then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  update public.group_members set state = 'removed' where group_id = p_group and user_id = p_user;
  insert into public.audit_events (group_id, actor, action, details) values (p_group, v_user, 'member_removed', jsonb_build_object('user', p_user));
end $$;

create or replace function public.end_season(p_season uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare v_user uuid := private.require_user(); v_group uuid;
begin
  select group_id into v_group from public.seasons where id = p_season and status = 'active';
  if v_group is null or not private.is_group_admin(v_group, v_user) then raise exception 'not_allowed' using errcode = '42501'; end if;
  update public.seasons set status = 'ended' where id = p_season;
  insert into public.audit_events (group_id, actor, action, details) values (v_group, v_user, 'season_ended', jsonb_build_object('season_id', p_season));
end $$;

create or replace function public.request_account_deletion()
returns void language plpgsql security definer set search_path = '' as $$
declare v_user uuid := private.require_user();
begin
  insert into public.deletion_requests (user_id) values (v_user) on conflict (user_id) do nothing;
end $$;

-- ---------------------------------------------------------------- row level security

alter table public.reactions          enable row level security;
alter table public.comments           enable row level security;
alter table public.reports            enable row level security;
alter table public.deletion_requests  enable row level security;

create policy reactions_read on public.reactions for select to authenticated using (private.can_see_activity(activity_id));
create policy comments_read on public.comments for select to authenticated using (deleted_at is null and private.can_see_activity(activity_id));
create policy deletion_requests_read on public.deletion_requests for select to authenticated using (user_id = (select auth.uid()));
-- reports: no policy, so nobody can read them through the API.

revoke all on public.reactions, public.comments, public.reports, public.deletion_requests from anon, authenticated;
grant select on public.reactions, public.comments, public.deletion_requests to authenticated;

revoke all on function private.can_see_activity(uuid, uuid), private.can_see_photo_folder(text, uuid) from public, anon;
grant execute on function private.can_see_activity(uuid, uuid), private.can_see_photo_folder(text, uuid) to authenticated;

revoke all on function
  public.toggle_reaction(uuid, text), public.add_comment(uuid, text), public.delete_comment(uuid),
  public.report_content(text, uuid, text, text, uuid), public.attach_activity_photo(uuid, text),
  public.update_group(uuid, text, int), public.transfer_ownership(uuid, uuid), public.set_member_role(uuid, uuid, text),
  public.remove_member(uuid, uuid), public.end_season(uuid), public.request_account_deletion()
  from public, anon;
grant execute on function
  public.toggle_reaction(uuid, text), public.add_comment(uuid, text), public.delete_comment(uuid),
  public.report_content(text, uuid, text, text, uuid), public.attach_activity_photo(uuid, text),
  public.update_group(uuid, text, int), public.transfer_ownership(uuid, uuid), public.set_member_role(uuid, uuid, text),
  public.remove_member(uuid, uuid), public.end_season(uuid), public.request_account_deletion()
  to authenticated;

-- ---------------------------------------------------------------- photo storage (Supabase only)
-- Private bucket. Path <owner id>/<activity id>.jpg. Owners write their own folder; anyone who shares a
-- group with the owner can read. Skipped where the storage schema does not exist (local PGlite tests).
do $$
begin
  if exists (select 1 from pg_namespace where nspname = 'storage') then
    insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    values ('checkin-photos', 'checkin-photos', false, 5242880, array['image/jpeg'])
    on conflict (id) do nothing;
    execute $p$create policy checkin_photos_insert on storage.objects for insert to authenticated
      with check (bucket_id = 'checkin-photos' and (storage.foldername(name))[1] = (select auth.uid())::text)$p$;
    execute $p$create policy checkin_photos_update on storage.objects for update to authenticated
      using (bucket_id = 'checkin-photos' and (storage.foldername(name))[1] = (select auth.uid())::text)
      with check (bucket_id = 'checkin-photos' and (storage.foldername(name))[1] = (select auth.uid())::text)$p$;
    execute $p$create policy checkin_photos_delete on storage.objects for delete to authenticated
      using (bucket_id = 'checkin-photos' and (storage.foldername(name))[1] = (select auth.uid())::text)$p$;
    execute $p$create policy checkin_photos_read on storage.objects for select to authenticated
      using (bucket_id = 'checkin-photos' and private.can_see_photo_folder((storage.foldername(name))[1]))$p$;
  end if;
end $$;
