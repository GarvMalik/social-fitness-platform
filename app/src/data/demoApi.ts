// In-memory backend with sample data, so the whole app can be explored without an account.
// It follows the same counting rules as public.log_activity / season_member_weeks in the database.
import type { Api, FeedFilter } from './api';
import { isComeback } from './api';
import { addDays, currentWeek, localDate, mondayOf, seasonWeek } from './season';
import type {
  ActivityType, CheckInOutcome, Comment, FeedItem, GroupDetail, GroupSummary, Invite, Member, MemberWeek, PhotoSource,
  ReactionKind, Role, Season, SeasonResult, Visibility, WeekStatus,
} from './types';

const PHOTOS = {
  lake: require('../../assets/demo/lake.jpg') as PhotoSource,
  trail: require('../../assets/demo/trail.jpg') as PhotoSource,
  gym: require('../../assets/demo/gym.jpg') as PhotoSource,
  snow: require('../../assets/demo/snow.jpg') as PhotoSource,
};

const ME = 'demo-me';
const TZ = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Helsinki';

type Activity = {
  id: string; user_id: string; client_key: string; activity_type: ActivityType; started_at: string; duration_min: number | null;
  note: string | null; visibility: Visibility; created_at: string; deleted: boolean; photo: PhotoSource | null;
};
type GroupRow = { id: string; name: string; color_index: number; members: { user_id: string; role: Role }[] };

let seq = 0;
const uid = (p: string) => `${p}-${Date.now().toString(36)}-${(seq++).toString(36)}`;
const wait = <T>(v: T, ms = 120) => new Promise<T>((r) => setTimeout(() => r(v), ms));
const fail = (code: string) => Promise.reject(new Error(code));

export function createDemoApi(): Api {
  const today = localDate(TZ);
  const monday = mondayOf(today);
  const todayDow = Math.round((Date.parse(today) - Date.parse(monday)) / 86_400_000); // 0 = Monday
  const seasonStart = addDays(monday, -14); // so this is week 3

  const people: Record<string, { display_name: string; color_index: number }> = {
    [ME]: { display_name: 'Garv', color_index: 0 },
    aino: { display_name: 'Aino', color_index: 1 },
    mikko: { display_name: 'Mikko', color_index: 2 },
    sanna: { display_name: 'Sanna', color_index: 3 },
    leo: { display_name: 'Leo', color_index: 5 },
    emil: { display_name: 'Emil', color_index: 6 },
    noora: { display_name: 'Noora', color_index: 7 },
  };

  const groups: GroupRow[] = [
    { id: 'g-gym', name: 'Thursday gym crew', color_index: 0, members: [
      { user_id: 'aino', role: 'owner' }, { user_id: ME, role: 'admin' }, { user_id: 'mikko', role: 'member' }, { user_id: 'sanna', role: 'member' }, { user_id: 'leo', role: 'member' },
    ] },
    { id: 'g-walk', name: 'Lunch walkers', color_index: 4, members: [
      { user_id: ME, role: 'owner' }, { user_id: 'aino', role: 'member' }, { user_id: 'emil', role: 'member' }, { user_id: 'noora', role: 'member' },
    ] },
  ];

  const seasons: Season[] = [{
    id: 's-winter', group_id: 'g-gym', name: 'Winter season', timezone: TZ, starts_on: seasonStart, weeks: 6, min_minutes: 20,
    threshold_pct: 75, target_strong_weeks: 4, mode: 'together', max_rest_weeks: 2, status: 'active',
  }];
  const pastSeasons = [{ id: 's-autumn', group_id: 'g-gym', name: 'Autumn season', weeks: 6, starts_on: addDays(seasonStart, -56) }];

  const commitments: { season_id: string; user_id: string; effective_week: number; sessions: number }[] = [
    { season_id: 's-winter', user_id: ME, effective_week: 1, sessions: 3 },
    { season_id: 's-winter', user_id: 'aino', effective_week: 1, sessions: 3 },
    { season_id: 's-winter', user_id: 'mikko', effective_week: 1, sessions: 2 },
    { season_id: 's-winter', user_id: 'sanna', effective_week: 1, sessions: 4 },
    { season_id: 's-winter', user_id: 'leo', effective_week: 1, sessions: 2 },
  ];
  const restWeeks: { season_id: string; user_id: string; week: number }[] = [{ season_id: 's-winter', user_id: 'leo', week: 2 }];

  // [user, week (1-3), day (0 = Mon), hour, type, minutes, note, photo]
  type Seed = [string, number, number, number, ActivityType, number, (string | undefined)?, (keyof typeof PHOTOS)?];
  const seeds: Seed[] = [
    [ME, 1, 0, 18, 'gym', 60], [ME, 1, 2, 7, 'run', 30, 'Dark and icy, still went'], [ME, 1, 4, 18, 'gym', 55],
    ['aino', 1, 1, 6, 'run', 40], ['aino', 1, 3, 18, 'gym', 60], ['aino', 1, 5, 10, 'swim', 45],
    ['mikko', 1, 1, 17, 'cycle', 50], ['mikko', 1, 4, 18, 'gym', 60],
    ['sanna', 1, 0, 7, 'yoga', 30], ['sanna', 1, 1, 18, 'gym', 60], ['sanna', 1, 3, 18, 'gym', 60], ['sanna', 1, 5, 11, 'walk', 90],
    ['leo', 1, 2, 19, 'climb', 90], ['leo', 1, 6, 12, 'run', 35],
    [ME, 2, 0, 18, 'gym', 60], [ME, 2, 3, 18, 'gym', 65, 'New deadlift PR!'], [ME, 2, 6, 14, 'walk', 70],
    ['aino', 2, 2, 6, 'run', 45], ['aino', 2, 5, 9, 'run', 60, 'Long one by the lake', 'lake'],
    ['mikko', 2, 1, 17, 'cycle', 45], ['mikko', 2, 5, 11, 'walk', 80, 'Forest loop with the dog', 'trail'],
    ['sanna', 2, 0, 18, 'gym', 60], ['sanna', 2, 2, 7, 'yoga', 30], ['sanna', 2, 3, 18, 'gym', 60], ['sanna', 2, 6, 10, 'swim', 40],
    [ME, 3, 0, 18, 'gym', 60, 'Leg day. Stairs are hard now.'],
    ['aino', 3, 0, 6, 'run', 35, 'First snow run of the year', 'snow'], ['aino', 3, 1, 18, 'gym', 60], ['aino', 3, 3, 18, 'gym', 55],
    ['mikko', 3, 2, 17, 'cycle', 40],
    ['sanna', 3, 0, 18, 'gym', 60, undefined, 'gym'], ['sanna', 3, 2, 7, 'yoga', 30],
    ['leo', 3, 1, 19, 'climb', 80, 'Back after the rest week. Fingers remember nothing.'], ['leo', 3, 3, 12, 'run', 30],
  ];
  const activities: Activity[] = [];
  const at = (date: string, hour: number) => new Date(`${date}T${String(hour).padStart(2, '0')}:00:00`).toISOString();
  for (const [user, week, day, hour, type, min, note, photo] of seeds) {
    if (week === 3 && day > todayDow) continue;
    if (week === 3 && day === todayDow && user === ME) continue; // leave today's check-in to the person exploring
    const date = addDays(seasonStart, (week - 1) * 7 + day);
    const started = at(date, Math.min(hour, week === 3 && day === todayDow ? Math.max(6, new Date().getHours() - 1) : hour));
    activities.push({ id: uid('a'), user_id: user, client_key: uid('k'), activity_type: type, started_at: started, duration_min: min, note: note ?? null, visibility: 'group', created_at: started, deleted: false, photo: photo ? PHOTOS[photo] : null });
  }
  // Emil comes back after a long break (comeback welcome, M9).
  activities.push({ id: uid('a'), user_id: 'emil', client_key: uid('k'), activity_type: 'walk', started_at: at(addDays(today, -30), 12), duration_min: 30, note: null, visibility: 'group', created_at: at(addDays(today, -30), 12), deleted: false, photo: null });
  const emilBack = at(addDays(today, todayDow > 0 ? -1 : 0), 12);
  activities.push({ id: uid('a'), user_id: 'emil', client_key: uid('k'), activity_type: 'walk', started_at: emilBack, duration_min: 40, note: 'Lunch walk, finally', visibility: 'group', created_at: emilBack, deleted: false, photo: null });
  activities.sort((a, b) => b.started_at.localeCompare(a.started_at));

  const reactions: { activity_id: string; user_id: string; kind: ReactionKind }[] = [];
  const comments: { id: string; activity_id: string; user_id: string; body: string; created_at: string; deleted: boolean }[] = [];
  const react = (pred: (a: Activity) => boolean, list: [string, ReactionKind][]) => {
    const a = activities.find(pred); if (!a) return;
    for (const [u, k] of list) reactions.push({ activity_id: a.id, user_id: u, kind: k });
  };
  const comment = (pred: (a: Activity) => boolean, list: [string, string][]) => {
    const a = activities.find(pred); if (!a) return;
    list.forEach(([u, body], i) => comments.push({ id: uid('c'), activity_id: a.id, user_id: u, body, created_at: new Date(Date.parse(a.started_at) + (i + 1) * 3_600_000).toISOString(), deleted: false }));
  };
  react((a) => a.note === 'First snow run of the year', [[ME, 'heart'], ['sanna', 'clap'], ['leo', 'strong']]);
  comment((a) => a.note === 'First snow run of the year', [['sanna', 'How cold was it?'], ['aino', '-7. Worth it.']]);
  react((a) => a.user_id === 'leo' && a.activity_type === 'climb' && !!a.note, [[ME, 'clap'], ['aino', 'smile']]);
  comment((a) => a.user_id === 'leo' && a.activity_type === 'climb' && !!a.note, [[ME, 'Welcome back!']]);
  react((a) => a.note === 'New deadlift PR!', [['aino', 'strong'], ['mikko', 'strong'], ['sanna', 'clap'], ['leo', 'clap']]);
  react((a) => a.note === 'Forest loop with the dog', [['aino', 'heart']]);
  react((a) => a.note === 'Lunch walk, finally', [[ME, 'clap'], ['noora', 'heart']]);
  comment((a) => a.note === 'Lunch walk, finally', [['noora', 'Same time tomorrow?']]);

  const invites: (Invite & { group_id: string })[] = [];
  let deletionRequested = false;

  // ---------------------------------------------------------------- season engine (mirrors the SQL)
  const isActiveMember = (gid: string, user: string) => groups.find((g) => g.id === gid)?.members.some((m) => m.user_id === user) ?? false;
  const commitmentFor = (sid: string, user: string, week: number) =>
    commitments.filter((c) => c.season_id === sid && c.user_id === user && c.effective_week <= week).sort((a, b) => b.effective_week - a.effective_week)[0]?.sessions ?? null;

  function ledger(season: Season) {
    const counted = new Map<string, number>(); // `${user}:${week}` -> count
    const countedIds = new Set<string>();
    const days = new Set<string>();
    const g = groups.find((x) => x.id === season.group_id);
    // First logged wins the day, as in the database (ledger rows are written in arrival order).
    for (const a of [...activities].sort((x, y) => x.created_at.localeCompare(y.created_at))) {
      if (a.deleted || a.visibility !== 'group' || !g?.members.some((m) => m.user_id === a.user_id)) continue;
      const local = localDate(season.timezone, new Date(a.started_at));
      const week = seasonWeek(season.starts_on, local);
      if (week < 1 || week > season.weeks) continue;
      if (a.duration_min !== null && a.duration_min < season.min_minutes) continue;
      if (commitmentFor(season.id, a.user_id, week) === null) continue;
      if (days.has(`${a.user_id}:${local}`)) continue;
      days.add(`${a.user_id}:${local}`);
      countedIds.add(a.id);
      counted.set(`${a.user_id}:${week}`, (counted.get(`${a.user_id}:${week}`) ?? 0) + 1);
    }
    return { counted, countedIds };
  }

  function memberWeeks(season: Season): MemberWeek[] {
    const { counted } = ledger(season);
    const g = groups.find((x) => x.id === season.group_id)!;
    const out: MemberWeek[] = [];
    for (const m of g.members) for (let w = 1; w <= season.weeks; w++) {
      const c = counted.get(`${m.user_id}:${w}`) ?? 0;
      const commitment = commitmentFor(season.id, m.user_id, w);
      out.push({ user_id: m.user_id, week: w, counted: c, commitment, paused: restWeeks.some((r) => r.season_id === season.id && r.user_id === m.user_id && r.week === w), met: commitment !== null && c >= commitment });
    }
    return out;
  }

  function weekStatus(season: Season, mws: MemberWeek[]): WeekStatus[] {
    return Array.from({ length: season.weeks }, (_, i) => {
      const w = i + 1;
      const rows = mws.filter((m) => m.week === w);
      const expected = rows.filter((m) => !m.paused && m.commitment !== null).length;
      const met = rows.filter((m) => !m.paused && m.met).length;
      return { week: w, expected, met, paused: rows.filter((m) => m.paused).length, strong: expected > 0 && met * 100 >= season.threshold_pct * expected, full_week: expected > 0 && met === expected };
    });
  }

  const toMembers = (g: GroupRow): Member[] => {
    const order = { owner: 0, admin: 1, member: 2 } as const;
    return g.members.map((m) => ({ user_id: m.user_id, role: m.role, display_name: people[m.user_id]?.display_name ?? '—', color_index: people[m.user_id]?.color_index ?? 0 }))
      .sort((a, b) => order[a.role] - order[b.role] || a.display_name.localeCompare(b.display_name));
  };
  const activeSeason = (gid: string) => seasons.find((s) => s.group_id === gid && s.status === 'active') ?? null;
  const myGroup = (gid: string) => { const g = groups.find((x) => x.id === gid && x.members.some((m) => m.user_id === ME)); if (!g) throw new Error('not_allowed'); return g; };
  const myRole = (gid: string) => myGroup(gid).members.find((m) => m.user_id === ME)!.role;
  const sharesGroup = (user: string) => user === ME || groups.some((g) => g.members.some((m) => m.user_id === ME) && g.members.some((m) => m.user_id === user));
  const canSee = (a: Activity) => !a.deleted && (a.user_id === ME || (a.visibility === 'group' && sharesGroup(a.user_id)));
  const person = (id: string) => ({ name: people[id]?.display_name ?? 'Former member', colorIndex: people[id]?.color_index ?? 0 });

  function toItem(a: Activity): FeedItem {
    const counted: FeedItem['counted'] = [];
    for (const s of seasons.filter((x) => x.status === 'active')) {
      if (ledger(s).countedIds.has(a.id)) counted.push({ group_id: s.group_id, group_name: groups.find((g) => g.id === s.group_id)?.name ?? '', week: seasonWeek(s.starts_on, localDate(s.timezone, new Date(a.started_at))) });
    }
    const rs = reactions.filter((r) => r.activity_id === a.id);
    const kinds: ReactionKind[] = ['clap', 'strong', 'heart', 'smile'];
    return {
      id: a.id, user_id: a.user_id, author: person(a.user_id), activity_type: a.activity_type, started_at: a.started_at, duration_min: a.duration_min,
      note: a.note, visibility: a.visibility, created_at: a.created_at, photo: a.photo, counted,
      reactions: kinds.map((k) => { const of = rs.filter((r) => r.kind === k); return { kind: k, count: of.length, mine: of.some((r) => r.user_id === ME), people: of.map((r) => person(r.user_id)) }; }).filter((r) => r.count > 0),
      comment_count: comments.filter((c) => c.activity_id === a.id && !c.deleted).length,
      comeback: isComeback(a.started_at, activities.filter((o) => o.user_id === a.user_id && !o.deleted).map((o) => o.started_at)),
    };
  }

  function summary(g: GroupRow): GroupSummary {
    const season = activeSeason(g.id);
    const members = toMembers(g);
    if (!season) return { id: g.id, name: g.name, color_index: g.color_index, role: myRole(g.id), member_count: members.length, season: null, currentWeek: null, thisWeek: null, myWeek: null, strongWeeks: 0, members, memberWeeksNow: [], memberWeeks: [], weeks: [] };
    const cw = currentWeek(season);
    const mws = memberWeeks(season);
    const ws = weekStatus(season, mws);
    const now = mws.filter((m) => m.week === cw);
    return { id: g.id, name: g.name, color_index: g.color_index, role: myRole(g.id), member_count: members.length, season: { ...season }, currentWeek: cw, thisWeek: ws.find((w) => w.week === cw) ?? null, myWeek: now.find((m) => m.user_id === ME) ?? null, strongWeeks: ws.filter((w) => w.strong && w.week <= cw).length, members, memberWeeksNow: now, memberWeeks: mws, weeks: ws };
  }

  const randomCode = () => Array.from({ length: 8 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]).join('');

  const api: Api = {
    mode: 'demo',
    userId: ME,

    async me() { return wait({ id: ME, ...people[ME]! }, 30); },
    async updateProfile(name, colorIndex) { people[ME] = { display_name: name.trim(), color_index: colorIndex }; return wait(undefined); },
    async myStats() {
      const mine = activities.filter((a) => a.user_id === ME && !a.deleted);
      const month = today.slice(0, 7);
      let weeksMet = 0;
      for (const s of seasons.filter((x) => x.status === 'active' && isActiveMember(x.group_id, ME))) {
        const cw = currentWeek(s);
        weeksMet += memberWeeks(s).filter((m) => m.user_id === ME && m.met && !m.paused && m.week <= cw).length;
      }
      return wait({ checkInsTotal: mine.length + 14, checkInsThisMonth: mine.filter((a) => localDate(TZ, new Date(a.started_at)).startsWith(month)).length, weeksMet: weeksMet + 4, groups: groups.filter((g) => g.members.some((m) => m.user_id === ME)).length, firstCheckIn: addDays(seasonStart, -50) });
    },

    async listGroups() { return wait(groups.filter((g) => g.members.some((m) => m.user_id === ME)).map(summary).sort((a, b) => a.name.localeCompare(b.name))); },
    async getGroup(id): Promise<GroupDetail> {
      const g = myGroup(id);
      const season = activeSeason(id);
      const mws = season ? memberWeeks(season) : [];
      return wait({
        group: { id: g.id, name: g.name, color_index: g.color_index }, members: toMembers(g), myRole: myRole(id), season: season ? { ...season } : null,
        currentWeek: season ? currentWeek(season) : null, memberWeeks: mws, weeks: season ? weekStatus(season, mws) : [],
        restWeeks: season ? restWeeks.filter((r) => r.season_id === season.id).map(({ user_id, week }) => ({ user_id, week })) : [],
        pastSeasons: [...pastSeasons, ...seasons.filter((s) => s.status === 'ended')].filter((s) => s.group_id === id).map(({ id: sid, name, weeks, starts_on }) => ({ id: sid, name, weeks, starts_on })),
      });
    },
    async createGroup(name, colorIndex) {
      const id = uid('g');
      groups.push({ id, name: name.trim(), color_index: colorIndex, members: [{ user_id: ME, role: 'owner' }] });
      return wait(id);
    },
    async updateGroup(id, name, colorIndex) {
      if (myRole(id) === 'member') return fail('not_allowed');
      Object.assign(myGroup(id), { name: name.trim(), color_index: colorIndex });
      return wait(undefined);
    },
    async leaveGroup(id) {
      const g = myGroup(id);
      if (myRole(id) === 'owner' && g.members.length > 1) return fail('transfer_ownership_first');
      g.members = g.members.filter((m) => m.user_id !== ME);
      return wait(undefined);
    },

    async previewInvite(code) {
      const inv = invites.find((i) => i.code === code && !i.revoked_at);
      if (inv) { const g = groups.find((x) => x.id === inv.group_id)!; return wait({ group_name: g.name, member_count: g.members.length }); }
      if (code === 'SAUNA234') return wait({ group_name: 'Sauna Sundays', member_count: 6 });
      return wait(null);
    },
    async joinGroup(code) {
      const inv = invites.find((i) => i.code === code && !i.revoked_at);
      if (inv) { const g = groups.find((x) => x.id === inv.group_id)!; if (!g.members.some((m) => m.user_id === ME)) g.members.push({ user_id: ME, role: 'member' }); return wait(g.id); }
      if (code !== 'SAUNA234') return fail('invite_invalid');
      let g = groups.find((x) => x.id === 'g-sauna');
      if (!g) {
        for (const [id, n, c] of [['ville', 'Ville', 2], ['kaisa', 'Kaisa', 3], ['jere', 'Jere', 4], ['ella', 'Ella', 5], ['timo', 'Timo', 6]] as const) people[id] = { display_name: n, color_index: c };
        g = { id: 'g-sauna', name: 'Sauna Sundays', color_index: 2, members: ['ville', 'kaisa', 'jere', 'ella', 'timo'].map((u, i) => ({ user_id: u, role: i === 0 ? 'owner' : 'member' as Role })) };
        groups.push(g);
      }
      if (!g.members.some((m) => m.user_id === ME)) g.members.push({ user_id: ME, role: 'member' });
      return wait(g.id);
    },
    async createInvite(groupId) {
      if (myRole(groupId) === 'member') return fail('not_allowed');
      const inv = { code: randomCode(), expires_at: new Date(Date.now() + 7 * 86_400_000).toISOString(), max_uses: 20, use_count: 0, revoked_at: null, group_id: groupId };
      invites.unshift(inv);
      return wait({ ...inv });
    },
    async listInvites(groupId) { return wait(invites.filter((i) => i.group_id === groupId && !i.revoked_at).map((i) => ({ ...i }))); },
    async revokeInvite(code) { const i = invites.find((x) => x.code === code); if (i) i.revoked_at = new Date().toISOString(); return wait(undefined); },

    async setRole(groupId, user, role) {
      if (myRole(groupId) !== 'owner') return fail('not_allowed');
      const m = myGroup(groupId).members.find((x) => x.user_id === user && x.role !== 'owner');
      if (!m) return fail('not_a_member');
      m.role = role; return wait(undefined);
    },
    async removeMember(groupId, user) {
      const g = myGroup(groupId); const mine = myRole(groupId); const target = g.members.find((m) => m.user_id === user)?.role;
      if (mine === 'member' || !target || target === 'owner' || user === ME || (target === 'admin' && mine !== 'owner')) return fail('not_allowed');
      g.members = g.members.filter((m) => m.user_id !== user); return wait(undefined);
    },
    async transferOwnership(groupId, user) {
      const g = myGroup(groupId);
      if (myRole(groupId) !== 'owner') return fail('not_allowed');
      const t = g.members.find((m) => m.user_id === user); if (!t || user === ME) return fail('not_a_member');
      g.members.find((m) => m.user_id === ME)!.role = 'admin'; t.role = 'owner'; return wait(undefined);
    },

    async startSeason(i) {
      if (myRole(i.groupId) === 'member') return fail('not_allowed');
      if (activeSeason(i.groupId)) return fail('season_active');
      const id = uid('s');
      seasons.push({ id, group_id: i.groupId, name: i.name.trim(), timezone: i.timezone, starts_on: i.startsOn, weeks: i.weeks, min_minutes: i.minMinutes, threshold_pct: i.thresholdPct, target_strong_weeks: i.targetStrongWeeks, mode: 'together', max_rest_weeks: 2, status: 'active' });
      return wait(id);
    },
    async endSeason(seasonId) {
      const s = seasons.find((x) => x.id === seasonId && x.status === 'active');
      if (!s || myRole(s.group_id) === 'member') return fail('not_allowed');
      s.status = 'ended'; return wait(undefined);
    },
    async setCommitment(seasonId, sessions) {
      const s = seasons.find((x) => x.id === seasonId)!;
      const week = Math.max(1, currentWeek(s));
      const from = commitments.some((c) => c.season_id === seasonId && c.user_id === ME) ? week + 1 : week;
      if (from > s.weeks) return fail('season_over');
      const existing = commitments.find((c) => c.season_id === seasonId && c.user_id === ME && c.effective_week === from);
      if (existing) existing.sessions = sessions; else commitments.push({ season_id: seasonId, user_id: ME, effective_week: from, sessions });
      return wait(from);
    },
    async setRestWeek(seasonId, week, rest) {
      const s = seasons.find((x) => x.id === seasonId)!;
      if (week < Math.max(1, currentWeek(s)) || week > s.weeks) return fail('invalid_week');
      const mine = restWeeks.filter((r) => r.season_id === seasonId && r.user_id === ME);
      if (rest) {
        if (mine.length >= s.max_rest_weeks) return fail('no_rest_weeks_left');
        if (!mine.some((r) => r.week === week)) restWeeks.push({ season_id: seasonId, user_id: ME, week });
      } else {
        const i = restWeeks.findIndex((r) => r.season_id === seasonId && r.user_id === ME && r.week === week);
        if (i >= 0) restWeeks.splice(i, 1);
      }
      return wait(undefined);
    },

    async feed(filter: FeedFilter = {}) {
      let list = activities.filter(canSee);
      if (filter.userId) list = list.filter((a) => a.user_id === filter.userId);
      if (filter.groupId) { const g = myGroup(filter.groupId); list = list.filter((a) => a.visibility === 'group' && g.members.some((m) => m.user_id === a.user_id)); }
      list = list.slice(0, filter.limit ?? 40);
      return wait(list.map((a) => toItem(a)));
    },
    async getActivity(id) {
      const visible = activities.filter(canSee);
      const a = visible.find((x) => x.id === id);
      if (!a) return wait(null);
      const cs: Comment[] = comments.filter((c) => c.activity_id === id && !c.deleted).map((c) => ({ id: c.id, user_id: c.user_id, author: person(c.user_id), body: c.body, created_at: c.created_at }));
      return wait({ item: toItem(a), comments: cs });
    },
    async logActivity(input): Promise<CheckInOutcome> {
      const now = Date.now();
      if (input.startedAt.getTime() > now + 5 * 60_000) return fail('in_future');
      if (input.startedAt.getTime() < now - 48 * 3_600_000) return fail('too_old');
      const dup = activities.find((a) => a.user_id === ME && a.client_key === input.clientKey);
      const prev = activities.filter((a) => a.user_id === ME && !a.deleted && a.started_at < input.startedAt.toISOString()).sort((a, b) => b.started_at.localeCompare(a.started_at))[0];
      const comeback = !dup && !!prev && isComeback(input.startedAt.toISOString(), [prev.started_at]);
      const a: Activity = dup ?? {
        id: uid('a'), user_id: ME, client_key: input.clientKey, activity_type: input.type, started_at: input.startedAt.toISOString(), duration_min: input.durationMin,
        note: input.note.trim() || null, visibility: input.visibility, created_at: new Date().toISOString(), deleted: false, photo: input.photoUri ? { uri: input.photoUri } : null,
      };
      if (!dup) { activities.push(a); activities.sort((x, y) => y.started_at.localeCompare(x.started_at)); }
      const results: CheckInOutcome['results'] = [];
      for (const s of seasons.filter((x) => x.status === 'active' && isActiveMember(x.group_id, ME))) {
        const local = localDate(s.timezone, input.startedAt);
        const week = seasonWeek(s.starts_on, local);
        const counted = ledger(s).countedIds.has(a.id);
        let result: SeasonResult;
        if (counted) result = 'counted';
        else if (dup) result = 'not_counted';
        else if (week < 1 || week > s.weeks) result = 'outside_season';
        else if (input.visibility === 'private') result = 'private';
        else if (input.durationMin !== null && input.durationMin < s.min_minutes) result = 'too_short';
        else if (commitmentFor(s.id, ME, week) === null) result = 'no_commitment';
        else result = 'daily_cap';
        results.push({ group_id: s.group_id, group_name: groups.find((g) => g.id === s.group_id)?.name ?? '', season_id: s.id, week, result });
      }
      return wait({ activityId: a.id, duplicate: !!dup, comeback, photoFailed: false, results }, 400);
    },
    async deleteActivity(id) {
      const a = activities.find((x) => x.id === id && x.user_id === ME && !x.deleted);
      if (!a) return fail('not_allowed');
      a.deleted = true; a.note = null; return wait(undefined);
    },
    async toggleReaction(activityId, kind) {
      const a = activities.find((x) => x.id === activityId);
      if (!a || !canSee(a)) return fail('not_allowed');
      const i = reactions.findIndex((r) => r.activity_id === activityId && r.user_id === ME && r.kind === kind);
      if (i >= 0) { reactions.splice(i, 1); return wait(false, 60); }
      reactions.push({ activity_id: activityId, user_id: ME, kind }); return wait(true, 60);
    },
    async addComment(activityId, body) {
      const a = activities.find((x) => x.id === activityId);
      if (!a || !canSee(a)) return fail('not_allowed');
      comments.push({ id: uid('c'), activity_id: activityId, user_id: ME, body: body.trim(), created_at: new Date().toISOString(), deleted: false });
      return wait(undefined);
    },
    async deleteComment(commentId) {
      const c = comments.find((x) => x.id === commentId && !x.deleted);
      const a = c && activities.find((x) => x.id === c.activity_id);
      if (!c || (c.user_id !== ME && a?.user_id !== ME)) return fail('not_allowed');
      c.deleted = true; c.body = '[deleted]'; return wait(undefined);
    },
    async report() { return wait(undefined, 300); },

    async exportData() {
      return wait({
        exported_at: new Date().toISOString(), note: 'Sample data from demo mode', profile: { id: ME, ...people[ME] },
        memberships: groups.filter((g) => g.members.some((m) => m.user_id === ME)).map((g) => ({ group: g.name, role: myRole(g.id) })),
        activities: activities.filter((a) => a.user_id === ME && !a.deleted).map(({ photo: _p, ...a }) => a),
        commitments: commitments.filter((c) => c.user_id === ME), rest_weeks: restWeeks.filter((r) => r.user_id === ME),
        comments: comments.filter((c) => c.user_id === ME), reactions: reactions.filter((r) => r.user_id === ME),
      });
    },
    async requestDeletion() { deletionRequested = true; return wait(undefined); },
    async deletionRequested() { return wait(deletionRequested, 40); },
  };
  return api;
}
