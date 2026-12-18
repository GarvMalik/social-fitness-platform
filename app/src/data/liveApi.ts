import { supabase } from '@/lib/supabase';
import type { Api, FeedFilter, MyStats } from './api';
import { COMEBACK_LOOKBACK_DAYS, isComeback } from './api';
import { currentWeek } from './season';
import type {
  ActivityType, CheckInInput, Profile, CheckInOutcome, Comment, FeedItem, GroupDetail, GroupSummary, Invite, Member, MemberWeek,
  ReactionKind, ReactionSummary, Role, Season, SeasonResult, StartSeasonInput, Visibility, WeekStatus,
} from './types';

const BUCKET = 'checkin-photos';
const ROLE_ORDER = { owner: 0, admin: 1, member: 2 } as const;
const REACTION_ORDER: ReactionKind[] = ['clap', 'strong', 'heart', 'smile'];
const SEASON_COLS = 'id, group_id, name, timezone, starts_on, weeks, min_minutes, threshold_pct, target_strong_weeks, mode, max_rest_weeks, status';

function check<T>(res: { data: T; error: unknown }): T {
  if (res.error) throw res.error;
  return res.data;
}

async function rpc<T>(fn: string, args: Record<string, unknown> = {}): Promise<T> {
  const { data, error } = await supabase.rpc(fn, args);
  if (error) throw error;
  return data as T;
}

type MemberRow = { group_id: string; user_id: string; role: Role; profiles: { display_name: string; color_index: number } | null };
const toMember = (m: MemberRow): Member => ({ user_id: m.user_id, role: m.role, display_name: m.profiles?.display_name ?? '—', color_index: m.profiles?.color_index ?? 0 });
const sortMembers = (a: Member, b: Member) => ROLE_ORDER[a.role] - ROLE_ORDER[b.role] || a.display_name.localeCompare(b.display_name);

type ActivityRow = { id: string; user_id: string; activity_type: ActivityType; started_at: string; duration_min: number | null; note: string | null; visibility: Visibility; created_at: string; photo_path: string | null };

export function createLiveApi(userId: string): Api {
  async function seasonData(season: Season) {
    const [memberWeeks, weeks] = await Promise.all([
      rpc<MemberWeek[]>('season_member_weeks', { p_season: season.id }),
      rpc<WeekStatus[]>('season_week_status', { p_season: season.id }),
    ]);
    return { memberWeeks: memberWeeks ?? [], weeks: weeks ?? [] };
  }

  async function hydrate(rows: ActivityRow[]): Promise<FeedItem[]> {
    if (rows.length === 0) return [];
    const ids = rows.map((r) => r.id);
    const authors = [...new Set(rows.map((r) => r.user_id))];
    const paths = rows.map((r) => r.photo_path).filter((p): p is string => !!p);
    const oldest = rows.reduce((m, r) => (r.started_at < m ? r.started_at : m), rows[0]!.started_at);
    const since = new Date(Date.parse(oldest) - COMEBACK_LOOKBACK_DAYS * 86_400_000).toISOString();
    const [profiles, reactions, comments, ledger, signed, history] = await Promise.all([
      supabase.from('profiles').select('id, display_name, color_index').in('id', authors).then(check),
      supabase.from('reactions').select('activity_id, user_id, kind').in('activity_id', ids).then(check),
      supabase.from('comments').select('activity_id').in('activity_id', ids).then(check),
      supabase.from('season_ledger').select('activity_id, season_id, week, delta').in('activity_id', ids).then(check),
      paths.length ? supabase.storage.from(BUCKET).createSignedUrls(paths, 3600).then((r) => r.data ?? []) : Promise.resolve([]),
      supabase.from('activities').select('user_id, started_at').in('user_id', authors).gte('started_at', since).order('started_at', { ascending: false }).limit(1000).then(check),
    ]);
    const reactorIds = [...new Set((reactions ?? []).map((r: { user_id: string }) => r.user_id))].filter((id) => !authors.includes(id));
    const extra = reactorIds.length ? check(await supabase.from('profiles').select('id, display_name, color_index').in('id', reactorIds)) : [];
    const people = new Map([...(profiles ?? []), ...(extra ?? [])].map((p: { id: string; display_name: string; color_index: number }) => [p.id, { name: p.display_name, colorIndex: p.color_index }]));

    const seasonIds = [...new Set((ledger ?? []).map((l: { season_id: string }) => l.season_id))];
    const seasons = seasonIds.length ? check(await supabase.from('seasons').select('id, group_id, groups(name)').in('id', seasonIds)) : [];
    const seasonGroup = new Map(((seasons ?? []) as unknown as { id: string; group_id: string; groups: { name: string } | null }[]).map((s) => [s.id, { group_id: s.group_id, group_name: s.groups?.name ?? '' }]));
    const urlByPath = new Map((signed as { path: string | null; signedUrl: string }[]).filter((s) => s.path).map((s) => [s.path!, s.signedUrl]));

    return rows.map((r) => {
      const counted = new Map<string, { group_id: string; group_name: string; week: number; total: number }>();
      for (const l of (ledger ?? []) as { activity_id: string; season_id: string; week: number; delta: number }[]) {
        if (l.activity_id !== r.id) continue;
        const g = seasonGroup.get(l.season_id);
        if (!g) continue;
        const cur = counted.get(l.season_id) ?? { ...g, week: l.week, total: 0 };
        cur.total += l.delta;
        counted.set(l.season_id, cur);
      }
      const mine = (reactions ?? []).filter((x: { activity_id: string }) => x.activity_id === r.id) as { user_id: string; kind: ReactionKind }[];
      const summary: ReactionSummary[] = REACTION_ORDER.map((kind) => {
        const of = mine.filter((x) => x.kind === kind);
        return { kind, count: of.length, mine: of.some((x) => x.user_id === userId), people: of.map((x) => people.get(x.user_id) ?? { name: '—', colorIndex: 0 }) };
      }).filter((x) => x.count > 0);
      const comeback = isComeback(r.started_at, ((history ?? []) as { user_id: string; started_at: string }[]).filter((h) => h.user_id === r.user_id).map((h) => h.started_at));
      return {
        id: r.id, user_id: r.user_id, author: people.get(r.user_id) ?? { name: '—', colorIndex: 0 }, activity_type: r.activity_type,
        started_at: r.started_at, duration_min: r.duration_min, note: r.note, visibility: r.visibility, created_at: r.created_at,
        photo: r.photo_path && urlByPath.get(r.photo_path) ? { uri: urlByPath.get(r.photo_path)! } : null,
        counted: [...counted.values()].filter((c) => c.total > 0).map(({ group_id, group_name, week }) => ({ group_id, group_name, week })),
        reactions: summary,
        comment_count: (comments ?? []).filter((c: { activity_id: string }) => c.activity_id === r.id).length,
        comeback,
      };
    });
  }

  const ACTIVITY_COLS = 'id, user_id, activity_type, started_at, duration_min, note, visibility, created_at, photo_path';

  const api: Api = {
    mode: 'live',
    userId,

    async me() {
      return check(await supabase.from('profiles').select('id, display_name, color_index').eq('id', userId).maybeSingle()) as Profile | null;
    },
    async updateProfile(name, colorIndex) {
      await rpc('upsert_profile', { p_display_name: name.trim(), p_color_index: colorIndex });
    },

    async myStats(): Promise<MyStats> {
      const monthStart = new Date(); monthStart.setDate(1); monthStart.setHours(0, 0, 0, 0);
      const [all, month, first, groups] = await Promise.all([
        supabase.from('activities').select('id', { count: 'exact', head: true }).eq('user_id', userId),
        supabase.from('activities').select('id', { count: 'exact', head: true }).eq('user_id', userId).gte('started_at', monthStart.toISOString()),
        supabase.from('activities').select('started_at').eq('user_id', userId).order('started_at').limit(1),
        api.listGroups(),
      ]);
      let weeksMet = 0;
      for (const g of groups) {
        if (!g.season) continue;
        const mw = await rpc<MemberWeek[]>('season_member_weeks', { p_season: g.season.id });
        weeksMet += (mw ?? []).filter((m) => m.user_id === userId && m.met && !m.paused).length;
      }
      return { checkInsTotal: all.count ?? 0, checkInsThisMonth: month.count ?? 0, weeksMet, groups: groups.length, firstCheckIn: first.data?.[0]?.started_at ?? null };
    },

    async listGroups() {
      const mine = check(await supabase.from('group_members').select('role, groups(id, name, color_index)').eq('user_id', userId).eq('state', 'active')) as unknown as { role: Role; groups: { id: string; name: string; color_index: number } | null }[];
      const rows = (mine ?? []).filter((r) => r.groups);
      if (rows.length === 0) return [];
      const ids = rows.map((r) => r.groups!.id);
      const [members, seasons] = await Promise.all([
        supabase.from('group_members').select('group_id, user_id, role, profiles(display_name, color_index)').eq('state', 'active').in('group_id', ids).then(check),
        supabase.from('seasons').select(SEASON_COLS).eq('status', 'active').in('group_id', ids).order('created_at', { ascending: false }).then(check),
      ]);
      const out: GroupSummary[] = await Promise.all(rows.map(async (r) => {
        const g = r.groups!;
        const gm = ((members ?? []) as unknown as MemberRow[]).filter((m) => m.group_id === g.id).map(toMember).sort(sortMembers);
        const season = ((seasons ?? []) as Season[]).find((s) => s.group_id === g.id) ?? null;
        let thisWeek: WeekStatus | null = null; let myWeek: MemberWeek | null = null; let strongWeeks = 0; let cw: number | null = null; let now: MemberWeek[] = []; let allMw: MemberWeek[] = []; let allW: WeekStatus[] = [];
        if (season) {
          cw = currentWeek(season);
          const d = await seasonData(season);
          thisWeek = d.weeks.find((w) => w.week === cw) ?? null;
          now = d.memberWeeks.filter((m) => m.week === cw);
          myWeek = now.find((m) => m.user_id === userId) ?? null;
          strongWeeks = d.weeks.filter((w) => w.strong && w.week <= (cw ?? 0)).length;
          allMw = d.memberWeeks; allW = d.weeks;
        }
        return { id: g.id, name: g.name, color_index: g.color_index, role: r.role, member_count: gm.length, season, currentWeek: cw, thisWeek, myWeek, strongWeeks, members: gm, memberWeeksNow: now, memberWeeks: allMw, weeks: allW };
      }));
      return out.sort((a, b) => a.name.localeCompare(b.name));
    },

    async getGroup(id): Promise<GroupDetail> {
      const [group, members, seasons] = await Promise.all([
        supabase.from('groups').select('id, name, color_index').eq('id', id).maybeSingle().then(check),
        supabase.from('group_members').select('group_id, user_id, role, profiles(display_name, color_index)').eq('group_id', id).eq('state', 'active').then(check),
        supabase.from('seasons').select(SEASON_COLS).eq('group_id', id).order('starts_on', { ascending: false }).then(check),
      ]);
      if (!group) throw new Error('not_allowed');
      const list = ((members ?? []) as unknown as MemberRow[]).map(toMember).sort(sortMembers);
      const all = (seasons ?? []) as Season[];
      const season = all.find((s) => s.status === 'active') ?? null;
      let memberWeeks: MemberWeek[] = []; let weeks: WeekStatus[] = []; let restWeeks: { user_id: string; week: number }[] = [];
      if (season) {
        const [d, rw] = await Promise.all([seasonData(season), supabase.from('rest_weeks').select('user_id, week').eq('season_id', season.id).then(check)]);
        memberWeeks = d.memberWeeks; weeks = d.weeks; restWeeks = (rw ?? []) as { user_id: string; week: number }[];
      }
      return {
        group: group as GroupDetail['group'], members: list, myRole: list.find((m) => m.user_id === userId)?.role ?? 'member',
        season, currentWeek: season ? currentWeek(season) : null, memberWeeks, weeks, restWeeks,
        pastSeasons: all.filter((s) => s.status === 'ended').map((s) => ({ id: s.id, name: s.name, weeks: s.weeks, starts_on: s.starts_on })),
      };
    },

    async createGroup(name, colorIndex) {
      return rpc<string>('create_group', { p_name: name.trim(), p_color_index: colorIndex });
    },
    async updateGroup(id, name, colorIndex) {
      await rpc('update_group', { p_group: id, p_name: name.trim(), p_color_index: colorIndex });
    },
    async leaveGroup(id) { await rpc('leave_group', { p_group: id }); },

    async previewInvite(code) {
      const rows = await rpc<{ group_name: string; member_count: number }[]>('preview_invite', { p_code: code });
      return rows?.[0] ?? null;
    },
    async joinGroup(code) { return rpc<string>('join_group', { p_code: code }); },
    async createInvite(groupId) {
      const code = await rpc<string>('create_invite', { p_group: groupId });
      const row = check(await supabase.from('invitations').select('code, expires_at, max_uses, use_count, revoked_at').eq('code', code).maybeSingle());
      return (row as Invite) ?? { code, expires_at: new Date(Date.now() + 7 * 86_400_000).toISOString(), max_uses: 20, use_count: 0, revoked_at: null };
    },
    async listInvites(groupId) {
      const rows = check(await supabase.from('invitations').select('code, expires_at, max_uses, use_count, revoked_at')
        .eq('group_id', groupId).is('revoked_at', null).gt('expires_at', new Date().toISOString()).order('created_at', { ascending: false }));
      return ((rows ?? []) as Invite[]).filter((i) => i.use_count < i.max_uses);
    },
    async revokeInvite(code) { await rpc('revoke_invite', { p_code: code }); },

    async setRole(groupId, user, role) { await rpc('set_member_role', { p_group: groupId, p_user: user, p_role: role }); },
    async removeMember(groupId, user) { await rpc('remove_member', { p_group: groupId, p_user: user }); },
    async transferOwnership(groupId, user) { await rpc('transfer_ownership', { p_group: groupId, p_user: user }); },

    async startSeason(i: StartSeasonInput) {
      return rpc<string>('start_season', {
        p_group: i.groupId, p_name: i.name.trim(), p_timezone: i.timezone, p_starts_on: i.startsOn, p_weeks: i.weeks,
        p_target_strong_weeks: i.targetStrongWeeks, p_min_minutes: i.minMinutes, p_threshold_pct: i.thresholdPct,
      });
    },
    async endSeason(seasonId) { await rpc('end_season', { p_season: seasonId }); },
    async setCommitment(seasonId, sessions) { return rpc<number>('set_commitment', { p_season: seasonId, p_sessions: sessions }); },
    async setRestWeek(seasonId, week, rest) { await rpc('set_rest_week', { p_season: seasonId, p_week: week, p_rest: rest }); },

    async feed(filter: FeedFilter = {}) {
      let q = supabase.from('activities').select(ACTIVITY_COLS).order('started_at', { ascending: false }).limit(filter.limit ?? 40);
      if (filter.userId) q = q.eq('user_id', filter.userId);
      if (filter.groupId) {
        const ids = check(await supabase.from('group_members').select('user_id').eq('group_id', filter.groupId).eq('state', 'active'));
        q = q.in('user_id', (ids ?? []).map((r: { user_id: string }) => r.user_id)).eq('visibility', 'group');
      }
      return hydrate(check(await q) as ActivityRow[]);
    },

    async getActivity(id) {
      const row = check(await supabase.from('activities').select(ACTIVITY_COLS).eq('id', id).maybeSingle()) as ActivityRow | null;
      if (!row) return null;
      const [[item], rows] = await Promise.all([
        hydrate([row]),
        supabase.from('comments').select('id, user_id, body, created_at').eq('activity_id', id).order('created_at').then(check),
      ]);
      const cr = (rows ?? []) as { id: string; user_id: string; body: string; created_at: string }[];
      const ids = [...new Set(cr.map((c) => c.user_id))];
      const ps = ids.length ? check(await supabase.from('profiles').select('id, display_name, color_index').in('id', ids)) : [];
      const pm = new Map((ps ?? []).map((p: { id: string; display_name: string; color_index: number }) => [p.id, { name: p.display_name, colorIndex: p.color_index }]));
      const comments: Comment[] = cr.map((c) => ({ ...c, author: pm.get(c.user_id) ?? { name: 'Former member', colorIndex: 0 } }));
      return item ? { item, comments } : null;
    },

    async logActivity(input: CheckInInput): Promise<CheckInOutcome> {
      const prev = check(await supabase.from('activities').select('started_at').eq('user_id', userId).lt('started_at', input.startedAt.toISOString()).order('started_at', { ascending: false }).limit(1));
      const last = (prev as { started_at: string }[] | null)?.[0];
      const comeback = !!last && isComeback(input.startedAt.toISOString(), [last.started_at]);
      const res = await rpc<{ activity_id: string; duplicate: boolean; seasons: { season_id: string; group_id: string; week: number; result: SeasonResult }[] }>('log_activity', {
        p_client_key: input.clientKey, p_type: input.type, p_started_at: input.startedAt.toISOString(),
        p_duration_min: input.durationMin, p_note: input.note.trim() || null, p_visibility: input.visibility,
      });
      let photoFailed = false;
      if (input.photoUri && !res.duplicate) {
        try {
          const path = `${userId}/${res.activity_id}.jpg`;
          const body = await (await fetch(input.photoUri)).arrayBuffer();
          const up = await supabase.storage.from(BUCKET).upload(path, body, { contentType: 'image/jpeg', upsert: true });
          if (up.error) throw up.error;
          await rpc('attach_activity_photo', { p_activity: res.activity_id, p_path: path });
        } catch { photoFailed = true; }
      }
      const gids = [...new Set(res.seasons.map((s) => s.group_id))];
      const names = gids.length ? check(await supabase.from('groups').select('id, name').in('id', gids)) : [];
      const nm = new Map((names ?? []).map((g: { id: string; name: string }) => [g.id, g.name]));
      return {
        activityId: res.activity_id, duplicate: res.duplicate, comeback, photoFailed,
        results: res.seasons.map((s) => ({ ...s, group_name: nm.get(s.group_id) ?? '' })),
      };
    },

    async deleteActivity(id) { await rpc('delete_activity', { p_activity: id }); },
    async toggleReaction(activityId, kind) { return rpc<boolean>('toggle_reaction', { p_activity: activityId, p_kind: kind }); },
    async addComment(activityId, body) { await rpc('add_comment', { p_activity: activityId, p_body: body }); },
    async deleteComment(commentId) { await rpc('delete_comment', { p_comment: commentId }); },
    async report(type, targetId, reason, details, groupId) {
      await rpc('report_content', { p_type: type, p_target: targetId, p_reason: reason, p_details: details || null, p_group: groupId ?? null });
    },

    async exportData() {
      const [profile, memberships, activities, commitments, restWeeks, comments, reactions] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', userId).maybeSingle().then(check),
        supabase.from('group_members').select('group_id, role, state, joined_at, groups(name)').eq('user_id', userId).then(check),
        supabase.from('activities').select('*').eq('user_id', userId).then(check),
        supabase.from('commitments').select('*').eq('user_id', userId).then(check),
        supabase.from('rest_weeks').select('*').eq('user_id', userId).then(check),
        supabase.from('comments').select('*').eq('user_id', userId).then(check),
        supabase.from('reactions').select('*').eq('user_id', userId).then(check),
      ]);
      return { exported_at: new Date().toISOString(), profile, memberships, activities, commitments, rest_weeks: restWeeks, comments, reactions };
    },
    async requestDeletion() { await rpc('request_account_deletion'); },
    async deletionRequested() {
      const rows = check(await supabase.from('deletion_requests').select('user_id').eq('user_id', userId));
      return (rows ?? []).length > 0;
    },
  };
  return api;
}
