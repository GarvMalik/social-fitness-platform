import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { supabase } from './supabase';

export type GroupSummary = { id: string; name: string; color_index: number; member_count: number; role: string };
export type Member = { user_id: string; role: 'owner' | 'admin' | 'member'; display_name: string; color_index: number };

/** Groups the signed-in user is an active member of. RLS limits rows to the caller's groups. */
export async function fetchMyGroups(userId: string): Promise<GroupSummary[]> {
  const { data: mine, error } = await supabase
    .from('group_members').select('role, groups(id, name, color_index)').eq('user_id', userId).eq('state', 'active');
  if (error) throw error;
  type Row = { role: string; groups: { id: string; name: string; color_index: number } | null };
  const rows = ((mine ?? []) as unknown as Row[]).filter((r) => r.groups);
  if (rows.length === 0) return [];
  const { data: all, error: e2 } = await supabase
    .from('group_members').select('group_id').eq('state', 'active').in('group_id', rows.map((r) => r.groups!.id));
  if (e2) throw e2;
  const counts = new Map<string, number>();
  for (const m of all ?? []) counts.set(m.group_id, (counts.get(m.group_id) ?? 0) + 1);
  return rows
    .map((r) => ({ ...r.groups!, role: r.role, member_count: counts.get(r.groups!.id) ?? 0 }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export async function fetchGroup(groupId: string) {
  const [{ data: group, error: e1 }, { data: members, error: e2 }] = await Promise.all([
    supabase.from('groups').select('id, name, color_index').eq('id', groupId).maybeSingle(),
    supabase.from('group_members').select('user_id, role, profiles(display_name, color_index)').eq('group_id', groupId).eq('state', 'active'),
  ]);
  if (e1 || e2) throw e1 ?? e2;
  type Row = { user_id: string; role: Member['role']; profiles: { display_name: string; color_index: number } | null };
  const order = { owner: 0, admin: 1, member: 2 } as const;
  const list: Member[] = ((members ?? []) as unknown as Row[])
    .map((m) => ({ user_id: m.user_id, role: m.role, display_name: m.profiles?.display_name ?? '—', color_index: m.profiles?.color_index ?? 0 }))
    .sort((a, b) => order[a.role] - order[b.role] || a.display_name.localeCompare(b.display_name));
  return { group, members: list };
}

/** Loads data whenever the screen gains focus; returns state plus a manual reload. */
export function useFocusedQuery<T>(load: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [loading, setLoading] = useState(true);
  const reload = useCallback(async () => {
    setLoading(true);
    try { setData(await load()); setError(null); } catch (e) { setError(e); } finally { setLoading(false); }
  }, [load]);
  useFocusEffect(useCallback(() => { reload(); }, [reload]));
  return { data, error, loading, reload };
}
