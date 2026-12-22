import { supabase } from '@/lib/supabase';
import type { Api, FeedFilter, MyProgress, MyStats } from './api';
import type { Equipment, Exercise } from './exercises';
import type { WorkoutRecord } from './workout';
import type { Routine, RoutineExercise } from './routines';
import { recordFromInput } from './outbox';
import type { LiveCheer, LiveMate } from './live';
import { parseGroupTraining } from './groupTraining';
import { localWorkouts, mergeHistory } from './workoutLocal';
import { COMEBACK_LOOKBACK_DAYS, isComeback } from './api';
import { currentWeek, localDate, mondayOf } from './season';
import { badges, cleanMuscles, muscleHeat, type Muscle } from './game';
import type {
  ActivityType, CheckInInput, Profile, CheckInOutcome, Comment, FeedItem, GroupDetail, GroupInfo, GroupSummary, Invite, Member, MemberWeek,
  Message, PublicGroup, ReactionKind, ReactionSummary, Role, Season, SeasonResult, StartSeasonInput, Visibility, WeekStatus,
} from './types';

const BUCKET = 'checkin-photos';
/** Whether the database has activities.distance_m; set to false the first time a read says it doesn't. */
let distanceColumn = true;
/** Whether the database has profiles.avatar (migration 20261219175122_avatars); set to false the first time a read says it doesn't. */
let avatarColumn = true;
const profileCols = () => (avatarColumn ? 'id, display_name, color_index, avatar' : 'id, display_name, color_index');
const memberCols = () => `group_id, user_id, role, profiles(${avatarColumn ? 'display_name, color_index, avatar' : 'display_name, color_index'})`;
function isMissingColumn(e: unknown): boolean {
  const code = (e as { code?: string } | null)?.code ?? '';
  return code === '42703' || /column .*avatar.* does not exist/i.test(String((e as { message?: string } | null)?.message ?? ''));
}
/** Runs a read that names profile columns; if the avatar column isn't there yet, retries once without it. */
async function withProfiles<T>(run: () => PromiseLike<{ data: T; error: unknown }>): Promise<T> {
  const res = await run();
  if (res.error && avatarColumn && isMissingColumn(res.error)) { avatarColumn = false; return check(await run()); }
  return check(res);
}
type ProfileRow = { id: string; display_name: string; color_index: number; avatar?: unknown };
const toPerson = (p: ProfileRow) => ({ name: p.display_name, colorIndex: p.color_index, avatar: p.avatar ?? null });
const ROLE_ORDER = { owner: 0, admin: 1, member: 2 } as const;
const REACTION_ORDER: ReactionKind[] = ['clap', 'strong', 'heart', 'smile'];
const SEASON_COLS = 'id, group_id, name, timezone, starts_on, weeks, min_minutes, threshold_pct, target_strong_weeks, mode, max_rest_weeks, status, goal_mode, weekly_points, body_target';
const GROUP_COLS = 'id, name, color_index, visibility, description, focus';

function check<T>(res: { data: T; error: unknown }): T {
  if (res.error) throw res.error;
  return res.data;
}

async function rpc<T>(fn: string, args: Record<string, unknown> = {}): Promise<T> {
  const { data, error } = await supabase.rpc(fn, args);
  if (error) throw error;
  return data as T;
}

/** The workout tables or functions are not in the database yet (migration not applied). */
function isMissing(e: unknown): boolean {
  const code = (e as { code?: string } | null)?.code ?? '';
  const message = String((e as { message?: string } | null)?.message ?? '');
  return ['42P01', '42883', 'PGRST202', 'PGRST205', 'PGRST200'].includes(code) || /does not exist|could not find/i.test(message);
}
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
/** Workouts finished offline, waiting to be sent: they already count for PREVIOUS on this device. */
const pendingFor = (userId: string) => localWorkouts.outbox(userId).map((i) => recordFromInput(i.input));

/** A routine's exercises as stored (snake_case jsonb), skipping anything malformed. */
function parseRoutine(raw: unknown): RoutineExercise[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((e): RoutineExercise[] => {
    if (!e || typeof e !== 'object') return [];
    const x = e as Record<string, unknown>;
    if (typeof x.exercise_id !== 'string' || typeof x.name !== 'string' || typeof x.sets !== 'number') return [];
    return [{
      exerciseId: x.exercise_id, name: x.name, equipment: (typeof x.equipment === 'string' ? x.equipment : 'other') as Equipment,
      sets: x.sets, restSec: typeof x.rest_sec === 'number' ? x.rest_sec : 0, superset: typeof x.superset === 'number' ? x.superset : null,
    }];
  });
}

const localId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

type LogResult = { activity_id: string; duplicate: boolean; points: number; muscles: string[]; seasons: { season_id: string; group_id: string; week: number; result: SeasonResult }[] };

type MemberRow = { group_id: string; user_id: string; role: Role; profiles: { display_name: string; color_index: number; avatar?: unknown } | null };
const toMember = (m: MemberRow): Member => ({ user_id: m.user_id, role: m.role, display_name: m.profiles?.display_name ?? '—', color_index: m.profiles?.color_index ?? 0, avatar: m.profiles?.avatar ?? null });
const sortMembers = (a: Member, b: Member) => ROLE_ORDER[a.role] - ROLE_ORDER[b.role] || a.display_name.localeCompare(b.display_name);

type ActivityRow = {
  id: string; user_id: string; activity_type: ActivityType; started_at: string; duration_min: number | null; note: string | null;
  visibility: Visibility; created_at: string; photo_path: string | null; muscles: string[] | null; points: number; share_public: boolean;
  distance_m?: number | null;
};

export function createLiveApi(userId: string): Api {
  const pending = () => pendingFor(userId);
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
      withProfiles(() => supabase.from('profiles').select(profileCols()).in('id', authors)),
      supabase.from('reactions').select('activity_id, user_id, kind').in('activity_id', ids).then(check),
      supabase.from('comments').select('activity_id').in('activity_id', ids).then(check),
      supabase.from('season_ledger').select('activity_id, season_id, week, delta').in('activity_id', ids).then(check),
      paths.length ? supabase.storage.from(BUCKET).createSignedUrls(paths, 3600).then((r) => r.data ?? []) : Promise.resolve([]),
      supabase.from('activities').select('user_id, started_at').in('user_id', authors).gte('started_at', since).order('started_at', { ascending: false }).limit(1000).then(check),
    ]);
    const reactorIds = [...new Set((reactions ?? []).map((r: { user_id: string }) => r.user_id))].filter((id) => !authors.includes(id));
    const extra = reactorIds.length ? await withProfiles(() => supabase.from('profiles').select(profileCols()).in('id', reactorIds)) : [];
    const people = new Map(([...(profiles ?? []), ...(extra ?? [])] as unknown as ProfileRow[]).map((p) => [p.id, toPerson(p)]));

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
        comeback, muscles: cleanMuscles(r.muscles ?? []), points: r.points ?? 0, share_public: !!r.share_public, distance_m: r.distance_m ?? null,
      };
    });
  }

  const BASE_COLS = 'id, user_id, activity_type, started_at, duration_min, note, visibility, created_at, photo_path, muscles, points, share_public';
  // distance_m arrives with migration 20261219062655. Until a database has it, read without it instead of failing.
  const activityCols = () => (distanceColumn ? `${BASE_COLS}, distance_m` : BASE_COLS);
  async function readActivities<T>(run: (cols: string) => PromiseLike<{ data: T; error: unknown }>): Promise<T> {
    const res = await run(activityCols());
    if (res.error && distanceColumn && String((res.error as { message?: string }).message ?? '').includes('distance_m')) {
      distanceColumn = false;
      return check(await run(BASE_COLS));
    }
    return check(res);
  }
  const groupPoints = (id: string) => rpc<number>('group_points', { p_group: id }).then((n) => n ?? 0);

  async function comebackAt(startedAt: Date): Promise<boolean> {
    const prev = check(await supabase.from('activities').select('started_at').eq('user_id', userId).lt('started_at', startedAt.toISOString()).order('started_at', { ascending: false }).limit(1));
    const last = (prev as { started_at: string }[] | null)?.[0];
    return !!last && isComeback(startedAt.toISOString(), [last.started_at]);
  }

  async function outcome(res: LogResult, comeback: boolean, photoFailed: boolean): Promise<CheckInOutcome> {
    const gids = [...new Set(res.seasons.map((s) => s.group_id))];
    const names = gids.length ? check(await supabase.from('groups').select('id, name').in('id', gids)) : [];
    const nm = new Map((names ?? []).map((g: { id: string; name: string }) => [g.id, g.name]));
    return {
      activityId: res.activity_id, duplicate: res.duplicate, comeback, photoFailed, points: res.points ?? 0, muscles: cleanMuscles(res.muscles ?? []),
      results: res.seasons.map((s) => ({ ...s, group_name: nm.get(s.group_id) ?? '' })),
    };
  }

  const api: Api = {
    mode: 'live',
    userId,

    async me() {
      return (await withProfiles(() => supabase.from('profiles').select(profileCols()).eq('id', userId).maybeSingle())) as unknown as Profile | null;
    },
    async updateProfile(name, colorIndex) {
      await rpc('upsert_profile', { p_display_name: name.trim(), p_color_index: colorIndex });
    },
    async setAvatar(avatar) {
      await rpc('set_avatar', { p_avatar: avatar });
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

    async myProgress(): Promise<MyProgress> {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
      const monday = mondayOf(localDate(tz));
      const [rows, given, groups] = await Promise.all([
        supabase.from('activities').select('activity_type, started_at, created_at, muscles, points, visibility, photo_path')
          .eq('user_id', userId).order('started_at', { ascending: false }).limit(500).then(check),
        supabase.from('reactions').select('activity_id', { count: 'exact', head: true }).eq('user_id', userId),
        api.listGroups(),
      ]);
      type Row = { activity_type: ActivityType; started_at: string; created_at: string; muscles: string[] | null; points: number; visibility: Visibility; photo_path: string | null };
      const mine = (rows ?? []) as Row[];
      // The first group check-in of each day counts for points, as in the database.
      const seen = new Set<string>();
      const week = [...mine].sort((a, b) => a.created_at.localeCompare(b.created_at)).filter((a) => {
        const d = localDate(tz, new Date(a.started_at));
        if (a.visibility !== 'group' || mondayOf(d) !== monday || seen.has(d)) return false;
        seen.add(d); return true;
      });
      let strongWeeksPart = 0;
      for (const g of groups) strongWeeksPart += g.weeks.filter((w) => w.strong && g.memberWeeks.some((m) => m.week === w.week && m.user_id === userId && m.met)).length;
      const ended = groups.length ? await supabase.from('seasons').select('id', { count: 'exact', head: true }).eq('status', 'ended').in('group_id', groups.map((g) => g.id)) : { count: 0 };
      const starts = mine.map((a) => a.started_at);
      return {
        weekPoints: week.reduce((s, a) => s + (a.points ?? 0), 0),
        weekHeat: muscleHeat(week.map((a) => cleanMuscles(a.muscles ?? []))),
        badges: badges({
          activities: mine.map((a) => ({ type: a.activity_type, startedAt: a.started_at, muscles: cleanMuscles(a.muscles ?? []) as Muscle[], photo: !!a.photo_path, comeback: isComeback(a.started_at, starts) })),
          reactionsGiven: given.count ?? 0, strongWeeksPart, seasonsFinished: ended.count ?? 0, restedAndBack: false,
        }),
      };
    },

    async listGroups() {
      const mine = check(await supabase.from('group_members').select(`role, groups(${GROUP_COLS})`).eq('user_id', userId).eq('state', 'active')) as unknown as { role: Role; groups: GroupInfo | null }[];
      const rows = (mine ?? []).filter((r) => r.groups);
      if (rows.length === 0) return [];
      const ids = rows.map((r) => r.groups!.id);
      const [members, seasons] = await Promise.all([
        withProfiles(() => supabase.from('group_members').select(memberCols()).eq('state', 'active').in('group_id', ids)),
        supabase.from('seasons').select(SEASON_COLS).eq('status', 'active').in('group_id', ids).order('created_at', { ascending: false }).then(check),
      ]);
      const out: GroupSummary[] = await Promise.all(rows.map(async (r) => {
        const g = r.groups!;
        const gm = ((members ?? []) as unknown as MemberRow[]).filter((m) => m.group_id === g.id).map(toMember).sort(sortMembers);
        const season = ((seasons ?? []) as Season[]).find((s) => s.group_id === g.id) ?? null;
        const totalPoints = await groupPoints(g.id);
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
        return { ...g, role: r.role, member_count: gm.length, totalPoints, season, currentWeek: cw, thisWeek, myWeek, strongWeeks, members: gm, memberWeeksNow: now, memberWeeks: allMw, weeks: allW };
      }));
      return out.sort((a, b) => a.name.localeCompare(b.name));
    },

    async getGroup(id): Promise<GroupDetail> {
      const [group, members, seasons, totalPoints] = await Promise.all([
        supabase.from('groups').select(GROUP_COLS).eq('id', id).maybeSingle().then(check),
        withProfiles(() => supabase.from('group_members').select(memberCols()).eq('group_id', id).eq('state', 'active')),
        supabase.from('seasons').select(SEASON_COLS).eq('group_id', id).order('starts_on', { ascending: false }).then(check),
        groupPoints(id),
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
        group: group as GroupInfo, totalPoints, members: list, myRole: list.find((m) => m.user_id === userId)?.role ?? 'member',
        season, currentWeek: season ? currentWeek(season) : null, memberWeeks, weeks, restWeeks,
        pastSeasons: all.filter((s) => s.status === 'ended').map((s) => ({ id: s.id, name: s.name, weeks: s.weeks, starts_on: s.starts_on })),
      };
    },

    async createGroup(i) {
      return rpc<string>('create_group', { p_name: i.name.trim(), p_color_index: i.colorIndex, p_visibility: i.visibility, p_description: i.description.trim() || null, p_focus: i.focus });
    },
    async updateGroupProfile(id, p) {
      await rpc('update_group_profile', { p_group: id, p_description: p.description.trim() || null, p_focus: p.focus, p_visibility: p.visibility });
    },
    async discoverGroups(query, focus) {
      return (await rpc<PublicGroup[]>('discover_groups', { p_query: query.trim() || null, p_focus: focus })) ?? [];
    },
    async joinPublicGroup(id) { return rpc<string>('join_public_group', { p_group: id }); },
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
        p_goal_mode: i.goalMode, p_weekly_points: i.goalMode === 'points' ? i.weeklyPoints : null, p_body_target: i.goalMode === 'body' ? i.bodyTarget : null,
      });
    },
    async endSeason(seasonId) { await rpc('end_season', { p_season: seasonId }); },
    async setCommitment(seasonId, sessions) { return rpc<number>('set_commitment', { p_season: seasonId, p_sessions: sessions }); },
    async setRestWeek(seasonId, week, rest) { await rpc('set_rest_week', { p_season: seasonId, p_week: week, p_rest: rest }); },

    async feed(filter: FeedFilter = {}) {
      const members = filter.groupId
        ? (check(await supabase.from('group_members').select('user_id').eq('group_id', filter.groupId).eq('state', 'active')) ?? []).map((r: { user_id: string }) => r.user_id)
        : null;
      const rows = await readActivities((cols) => {
        let q = supabase.from('activities').select(cols).order('started_at', { ascending: false }).limit(filter.limit ?? 40);
        if (filter.userId) q = q.eq('user_id', filter.userId);
        if (members) q = q.in('user_id', members).eq('visibility', 'group');
        return q;
      });
      return hydrate(rows as unknown as ActivityRow[]);
    },

    async getActivity(id) {
      const row = (await readActivities((cols) => supabase.from('activities').select(cols).eq('id', id).maybeSingle())) as unknown as ActivityRow | null;
      if (!row) return null;
      const [[item], rows] = await Promise.all([
        hydrate([row]),
        supabase.from('comments').select('id, user_id, body, created_at').eq('activity_id', id).order('created_at').then(check),
      ]);
      const cr = (rows ?? []) as { id: string; user_id: string; body: string; created_at: string }[];
      const ids = [...new Set(cr.map((c) => c.user_id))];
      const ps = ids.length ? await withProfiles(() => supabase.from('profiles').select(profileCols()).in('id', ids)) : [];
      const pm = new Map(((ps ?? []) as unknown as ProfileRow[]).map((p) => [p.id, toPerson(p)]));
      const comments: Comment[] = cr.map((c) => ({ ...c, author: pm.get(c.user_id) ?? { name: 'Former member', colorIndex: 0 } }));
      return item ? { item, comments } : null;
    },

    async logActivity(input: CheckInInput): Promise<CheckInOutcome> {
      const comeback = await comebackAt(input.startedAt);
      const res = await rpc<LogResult>('log_activity', {
        p_client_key: input.clientKey, p_type: input.type, p_started_at: input.startedAt.toISOString(),
        p_duration_min: input.durationMin, p_note: input.note.trim() || null, p_visibility: input.visibility,
        p_muscles: input.muscles.length ? input.muscles : null, p_share_public: input.sharePublic && input.visibility === 'group',
        // Only sent with a distance, so check-ins keep working on a database without migration 20261219062655.
        ...(input.distanceM ? { p_distance_m: Math.round(input.distanceM) } : {}),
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
      return outcome(res, comeback, photoFailed);
    },

    async deleteActivity(id) { await rpc('delete_activity', { p_activity: id }); },
    async toggleReaction(activityId, kind) { return rpc<boolean>('toggle_reaction', { p_activity: activityId, p_kind: kind }); },
    async addComment(activityId, body) { await rpc('add_comment', { p_activity: activityId, p_body: body }); },
    async deleteComment(commentId) { await rpc('delete_comment', { p_comment: commentId }); },
    async report(type, targetId, reason, details, groupId) {
      await rpc('report_content', { p_type: type, p_target: targetId, p_reason: reason, p_details: details || null, p_group: groupId ?? null });
    },

    // Workouts: the detail is private to you (RLS: own rows only); writes go through log_workout. Until the workout
    // migration is applied these fall back to the plain check-in plus an on-device copy of the detail.
    async workoutHistory() {
      const local = localWorkouts.history(userId);
      try {
        const rows = check(await supabase.from('workouts')
          .select('id, started_at, workout_exercises(exercise_id, custom_exercise_id, position, workout_sets(weight_kg, reps, position))')
          .eq('user_id', userId).order('started_at', { ascending: false }).limit(100)) as {
            id: string; started_at: string;
            workout_exercises: { exercise_id: string; custom_exercise_id: string | null; position: number; workout_sets: { weight_kg: number | string; reps: number; position: number }[] }[];
          }[] | null;
        const remote: WorkoutRecord[] = (rows ?? []).map((w) => ({
          id: w.id, startedAt: w.started_at,
          exercises: [...w.workout_exercises].sort((a, b) => a.position - b.position).map((e) => ({
            exerciseId: e.custom_exercise_id ? `custom:${e.custom_exercise_id}` : e.exercise_id,
            sets: [...e.workout_sets].sort((a, b) => a.position - b.position).map((x) => ({ kg: Number(x.weight_kg), reps: x.reps })),
          })),
        }));
        return mergeHistory(mergeHistory(remote, local), pending());
      } catch {
        return mergeHistory(local, pending());
      }
    },
    async customExercises() {
      const local = localWorkouts.custom(userId);
      try {
        const rows = check(await supabase.from('custom_exercises').select('id, name, equipment, primary_muscles, secondary_muscles')
          .eq('user_id', userId).is('deleted_at', null).order('name')) as { id: string; name: string; equipment: Equipment; primary_muscles: string[]; secondary_muscles: string[] }[] | null;
        const remote: Exercise[] = (rows ?? []).map((r) => ({
          id: `custom:${r.id}`, name: r.name, equipment: r.equipment, primary: cleanMuscles(r.primary_muscles), secondary: cleanMuscles(r.secondary_muscles), custom: true,
        }));
        return [...remote, ...local];
      } catch {
        return local;
      }
    },
    async createCustomExercise(input) {
      const name = input.name.trim();
      const primary = cleanMuscles(input.primary);
      const secondary = cleanMuscles(input.secondary).filter((m) => !primary.includes(m));
      try {
        const id = await rpc<string>('create_custom_exercise', { p_name: name, p_equipment: input.equipment, p_primary: primary, p_secondary: secondary });
        return { id: `custom:${id}`, name, equipment: input.equipment, primary, secondary, custom: true };
      } catch (e) {
        if (!isMissing(e)) throw e;
        const ex: Exercise = { id: `local:${localId()}`, name, equipment: input.equipment, primary, secondary, custom: true };
        localWorkouts.addCustom(userId, ex);
        return ex;
      }
    },
    async saveWorkout(input) {
      const visibility = input.visibility;
      const sharePublic = input.sharePublic && visibility === 'group';
      const comeback = await comebackAt(input.startedAt);
      try {
        const res = await rpc<LogResult & { workout_id: string }>('log_workout', {
          p_client_key: input.clientKey, p_started_at: input.startedAt.toISOString(), p_duration_min: input.durationMin,
          p_note: input.note.trim() || null, p_visibility: visibility, p_muscles: input.muscles, p_share_public: sharePublic,
          p_title: input.title.trim() || null,
          p_exercises: input.exercises.map((e) => ({
            exercise_id: e.exerciseId, custom_id: e.customId && UUID.test(e.customId) ? e.customId : null, name: e.name, equipment: e.equipment,
            muscles: e.muscles, superset: e.superset, rest_sec: e.restSec, note: e.note || null, sets: e.sets.map((x) => ({ kg: x.kg, reps: x.reps })),
          })),
        });
        return await outcome(res, comeback, false);
      } catch (e) {
        if (!isMissing(e)) throw e;
        // Not deployed yet: the check-in still counts; the detail stays on this device.
        const out = await api.logActivity({
          clientKey: input.clientKey, type: 'gym', startedAt: input.startedAt, durationMin: input.durationMin, note: input.note,
          visibility, photoUri: null, muscles: input.muscles, sharePublic,
        });
        localWorkouts.addRecord(userId, {
          id: `local-${out.activityId}`, startedAt: input.startedAt.toISOString(),
          exercises: input.exercises.map((x) => ({ exerciseId: x.exerciseId, sets: x.sets })),
        });
        return out;
      }
    },

    // Routines: yours (RLS) plus those group mates shared. Until the routines migration is applied, yours live on
    // this device only.
    async routines() {
      const local = localWorkouts.routines(userId);
      try {
        const rows = check(await supabase.from('routines').select('id, user_id, name, exercises, shared, updated_at')
          .order('updated_at', { ascending: false }).limit(200)) as { id: string; user_id: string; name: string; exercises: unknown; shared: boolean; updated_at: string }[] | null;
        const others = [...new Set((rows ?? []).map((r) => r.user_id).filter((u) => u !== userId))];
        const ps = others.length ? check(await supabase.from('profiles').select('id, display_name, color_index').in('id', others)) : [];
        const pm = new Map((ps ?? []).map((p: { id: string; display_name: string; color_index: number }) => [p.id, p]));
        const list: Routine[] = (rows ?? []).map((r) => {
          const p = pm.get(r.user_id);
          return {
            id: r.id, name: r.name, shared: r.shared, updatedAt: r.updated_at, exercises: parseRoutine(r.exercises),
            owner: r.user_id === userId ? null : { id: r.user_id, name: p?.display_name ?? 'Former member', colorIndex: p?.color_index ?? 0 },
          };
        }).filter((r) => r.exercises.length > 0);
        return [...list.filter((r) => !r.owner), ...local, ...list.filter((r) => r.owner)];
      } catch {
        return local;
      }
    },
    async saveRoutine(input) {
      const exercises = input.exercises.map((e) => ({ exercise_id: e.exerciseId, name: e.name, equipment: e.equipment, sets: e.sets, rest_sec: e.restSec, superset: e.superset }));
      const isLocal = input.id?.startsWith('local:') ?? false;
      try {
        if (isLocal) throw Object.assign(new Error('local'), { code: 'LOCAL' });
        return await rpc<string>('save_routine', { p_id: input.id, p_name: input.name.trim(), p_exercises: exercises, p_shared: input.shared });
      } catch (e) {
        if (!isLocal && !isMissing(e)) throw e;
        const list = localWorkouts.routines(userId);
        const id = input.id ?? `local:${localId()}`;
        const r: Routine = { id, name: input.name.trim(), exercises: input.exercises, shared: false, updatedAt: new Date().toISOString(), owner: null };
        localWorkouts.saveRoutines(userId, [r, ...list.filter((x) => x.id !== id)].slice(0, 50));
        return id;
      }
    },
    async deleteRoutine(id) {
      if (id.startsWith('local:')) {
        localWorkouts.saveRoutines(userId, localWorkouts.routines(userId).filter((r) => r.id !== id));
        return;
      }
      await rpc('delete_routine', { p_id: id });
    },

    async groupTraining(groupId, from, to) {
      try {
        return parseGroupTraining(await rpc('group_training_summary', { p_group: groupId, p_from: from.toISOString(), p_to: to.toISOString() }));
      } catch (e) {
        if (isMissing(e)) return null;
        throw e;
      }
    },
    // Lift together live. Until the live migration is applied these return nothing and do nothing.
    async liveMates() {
      try {
        const rows = check(await supabase.from('live_sessions').select('user_id, started_at, exercise').neq('user_id', userId)) as { user_id: string; started_at: string; exercise: string | null }[] | null;
        const list = rows ?? [];
        if (list.length === 0) return [];
        const ids = list.map((r) => r.user_id);
        const [ps, sent] = await Promise.all([
          supabase.from('profiles').select('id, display_name, color_index').in('id', ids).then(check),
          supabase.from('live_cheers').select('to_user, kind, session_started').eq('from_user', userId).in('to_user', ids).then(check),
        ]) as [{ id: string; display_name: string; color_index: number }[] | null, { to_user: string; kind: ReactionKind; session_started: string }[] | null];
        const pm = new Map((ps ?? []).map((p) => [p.id, p]));
        return list.map((r): LiveMate => ({
          userId: r.user_id, name: pm.get(r.user_id)?.display_name ?? 'Friend', colorIndex: pm.get(r.user_id)?.color_index ?? 0,
          startedAt: r.started_at, exercise: r.exercise,
          sent: (sent ?? []).filter((c) => c.to_user === r.user_id && Date.parse(c.session_started) === Date.parse(r.started_at)).map((c) => c.kind),
        }));
      } catch {
        return [];
      }
    },
    async setLive(state) {
      try {
        if (state) await rpc('live_heartbeat', { p_started_at: state.startedAt, p_exercise: state.exercise });
        else await rpc('live_end', {});
      } catch (e) {
        if (!isMissing(e)) throw e;
      }
    },
    async sendCheer(to, kind) {
      await rpc('send_cheer', { p_to: to, p_kind: kind });
    },
    async myCheers() {
      try {
        const rows = check(await supabase.from('live_cheers').select('id, from_user, kind, created_at').eq('to_user', userId)
          .order('created_at').limit(100)) as { id: string; from_user: string; kind: ReactionKind; created_at: string }[] | null;
        const list = rows ?? [];
        const ids = [...new Set(list.map((r) => r.from_user))];
        const ps = ids.length ? check(await supabase.from('profiles').select('id, display_name, color_index').in('id', ids)) : [];
        const pm = new Map((ps ?? []).map((p: { id: string; display_name: string; color_index: number }) => [p.id, p]));
        return list.map((r): LiveCheer => ({
          id: r.id, kind: r.kind, createdAt: r.created_at,
          from: { userId: r.from_user, name: pm.get(r.from_user)?.display_name ?? 'Friend', colorIndex: pm.get(r.from_user)?.color_index ?? 0 },
        }));
      } catch {
        return [];
      }
    },

    async messages(groupId) {
      const rows = check(await supabase.from('group_messages').select('id, user_id, body, created_at').eq('group_id', groupId)
        .is('deleted_at', null).order('created_at', { ascending: false }).limit(100)) as { id: string; user_id: string; body: string; created_at: string }[] | null;
      const list = (rows ?? []).reverse();
      const ids = [...new Set(list.map((m) => m.user_id))];
      const ps = ids.length ? await withProfiles(() => supabase.from('profiles').select(profileCols()).in('id', ids)) : [];
      const pm = new Map(((ps ?? []) as unknown as ProfileRow[]).map((p) => [p.id, toPerson(p)]));
      return list.map((m): Message => ({ ...m, author: pm.get(m.user_id) ?? { name: 'Former member', colorIndex: 0 } }));
    },
    async postMessage(groupId, body) { await rpc('post_message', { p_group: groupId, p_body: body.trim() }); },
    async deleteMessage(messageId) { await rpc('delete_message', { p_message: messageId }); },

    async exportData() {
      const [profile, memberships, activities, commitments, restWeeks, comments, reactions, messages] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', userId).maybeSingle().then(check),
        supabase.from('group_members').select('group_id, role, state, joined_at, groups(name)').eq('user_id', userId).then(check),
        supabase.from('activities').select('*').eq('user_id', userId).then(check),
        supabase.from('commitments').select('*').eq('user_id', userId).then(check),
        supabase.from('rest_weeks').select('*').eq('user_id', userId).then(check),
        supabase.from('comments').select('*').eq('user_id', userId).then(check),
        supabase.from('reactions').select('*').eq('user_id', userId).then(check),
        supabase.from('group_messages').select('*').eq('user_id', userId).then(check),
      ]);
      // Workout tables may not be deployed yet: export what exists.
      const [workouts, customExercises] = await Promise.all([
        supabase.from('workouts').select('*, workout_exercises(*, workout_sets(*))').eq('user_id', userId).then((r) => r.data ?? localWorkouts.history(userId)),
        supabase.from('custom_exercises').select('*').eq('user_id', userId).then((r) => r.data ?? localWorkouts.custom(userId)),
      ]);
      return { exported_at: new Date().toISOString(), profile, memberships, activities, commitments, rest_weeks: restWeeks, comments, reactions, messages, workouts, custom_exercises: customExercises, routines: await supabase.from('routines').select('*').eq('user_id', userId).then((r) => r.data ?? localWorkouts.routines(userId), () => localWorkouts.routines(userId)) };
    },
    async requestDeletion() { await rpc('request_account_deletion'); },
    async deletionRequested() {
      const rows = check(await supabase.from('deletion_requests').select('user_id').eq('user_id', userId));
      return (rows ?? []).length > 0;
    },
  };
  return api;
}
