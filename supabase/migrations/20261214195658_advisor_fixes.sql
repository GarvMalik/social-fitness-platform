-- Fixes from the Supabase database advisors after the first deploy (2026-12-14).

-- 0011 function_search_path_mutable: pin search_path like every other function.
alter function private.season_week(date, date) set search_path = '';

-- 0003 auth_rls_initplan: evaluate auth.uid() once per query, not once per row.
drop policy activities_read on public.activities;
create policy activities_read on public.activities for select to authenticated
  using (deleted_at is null and (user_id = (select auth.uid()) or (visibility = 'group' and private.shares_group(user_id))));

-- 0001 unindexed_foreign_keys, for the two that are queried by group or activity:
-- the invitations RLS policy and cascades filter by group_id; delete_activity and
-- the activities FK (on delete set null) look up ledger rows by activity_id.
create index invitations_group on public.invitations (group_id);
create index season_ledger_activity on public.season_ledger (activity_id);
