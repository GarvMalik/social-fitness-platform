// In-memory backend with sample data, so the whole app can be explored without an account.
// It follows the same rules as the database: public.log_activity, season_member_weeks, season_week_status,
// private.activity_points and private.can_see_activity. Change both together.
import type { Api, FeedFilter } from './api';
import { findExercise, type Exercise } from './exercises';
import type { Routine, RoutineExercise } from './routines';
import { MAX_CHEERS, type LiveCheer, type LiveMate, type LiveState } from './live';
import { summarize, weekRange, type TrainingInput } from './groupTraining';
import type { WorkoutRecord } from './workout';
import { isComeback } from './api';
import { randomAvatar } from '@/characters/avatar';
import { addDays, currentWeek, localDate, mondayOf, seasonWeek } from './season';
import { badges, cleanMuscles, defaultMuscles, muscleHeat, pointsFor, suggestedWeeklyPoints, type GoalMode, type GroupFocus, type Muscle } from './game';
import type {
  ActivityType, CheckInOutcome, Comment, FeedItem, GroupDetail, GroupInfo, GroupSummary, GroupVisibility, Invite, Member,
  MemberWeek, Message, PhotoSource, PublicGroup, ReactionKind, Role, Season, SeasonResult, Visibility, WeekStatus,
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
  muscles: Muscle[]; points: number; share_public: boolean; distance_m?: number | null;
};
// joined_at: the database writes the season ledger when a check-in is logged, so check-ins from before joining never count.
type GroupRow = GroupInfo & { members: { user_id: string; role: Role; joined_at?: string }[]; removed: string[]; bonusPoints: number };
type MessageRow = { id: string; group_id: string; user_id: string; body: string; created_at: string; deleted: boolean };

let seq = 0;
const uid = (p: string) => `${p}-${Date.now().toString(36)}-${(seq++).toString(36)}`;
const wait = <T>(v: T, ms = 120) => new Promise<T>((r) => setTimeout(() => r(v), ms));
const fail = (code: string) => Promise.reject(new Error(code));

// Gym splits used by the sample people, so the body maps have something to show.
const SPLITS: Muscle[][] = [['arms', 'chest', 'shoulders'], ['back', 'arms'], ['core', 'glutes', 'legs'], ['back', 'chest', 'core'], ['legs', 'glutes']];
const NAME_POOL = ['Ville', 'Kaisa', 'Jere', 'Ella', 'Timo', 'Satu', 'Onni', 'Iida', 'Juho', 'Linnea', 'Eetu', 'Aada', 'Niko', 'Venla', 'Matias', 'Siiri', 'Lauri', 'Helmi', 'Pekka', 'Oona'];

type GroupTemplate = {
  id: string; name: string; color: number; focus: GroupFocus; visibility: GroupVisibility; description: string | null;
  size: number; season: { name: string; goal: GoalMode; bodyTarget?: number } | null; messages: string[];
};

/** Groups that exist "out there" in demo mode: the SAUNA234 invite and the public groups in Discover. */
const TEMPLATES: GroupTemplate[] = [
  { id: 'g-sauna', name: 'Sauna Sundays', color: 2, focus: 'mixed', visibility: 'private', description: null, size: 5,
    season: { name: 'Full body December', goal: 'body', bodyTarget: 6 }, messages: ['Sauna after the Sunday session?', 'Always.'] },
  { id: 'pub-lifters', name: 'Helsinki morning lifters', color: 0, focus: 'gym', visibility: 'public', size: 9,
    description: 'Before-work strength sessions, all levels. We share splits and cheer each other on.',
    season: { name: 'Full body winter', goal: 'body', bodyTarget: 7 }, messages: ['Welcome to everyone new this week!', 'Who has legs left for Friday?'] },
  { id: 'pub-run', name: 'Kallio run club', color: 5, focus: 'running', visibility: 'public', size: 11,
    description: 'Easy social runs, 5–10 km. Walk breaks welcome. Thursdays from Karhupuisto.',
    season: { name: 'Winter kilometres', goal: 'points' }, messages: ['Thursday 18:00 from the park as usual.', 'Headlamps on, it is dark!'] },
  { id: 'pub-yoga', name: 'Beginner yoga together', color: 3, focus: 'yoga', visibility: 'public', size: 6,
    description: 'Gentle sessions at home or in a studio. No experience needed.',
    season: { name: 'Calm December', goal: 'commitment' }, messages: ['Any favourite videos for 20-minute sessions?'] },
  { id: 'pub-climb', name: 'Bouldering buddies', color: 6, focus: 'outdoors', visibility: 'public', size: 7,
    description: 'Indoor bouldering in Helsinki and Espoo. Find partners for sessions.', season: null, messages: ['Anyone going to Kalasatama on Saturday?'] },
  { id: 'pub-steps', name: 'Lunchtime steps', color: 4, focus: 'walking', visibility: 'public', size: 8,
    description: 'A walk at lunch, every workday you can. Office workers welcome.',
    season: { name: 'Steps before spring', goal: 'points' }, messages: ['Sun is out at 12, go go go'] },
];

const FOCUS_TYPES: Record<GroupFocus, ActivityType[]> = {
  mixed: ['gym', 'run', 'walk', 'swim'], gym: ['gym', 'gym', 'gym', 'run'], running: ['run', 'run', 'run', 'walk'],
  cycling: ['cycle', 'cycle', 'run'], walking: ['walk', 'walk', 'walk', 'run'], yoga: ['yoga', 'yoga', 'walk'],
  outdoors: ['climb', 'climb', 'walk'], sport: ['sport', 'sport', 'run'],
};

export function createDemoApi(): Api {
  const today = localDate(TZ);
  const monday = mondayOf(today);
  const todayDow = Math.round((Date.parse(today) - Date.parse(monday)) / 86_400_000); // 0 = Monday
  const seasonStart = addDays(monday, -14); // so this is week 3

  // Some sample people have made an avatar and some haven't, so both looks show. You start with your initial.
  const people: Record<string, { display_name: string; color_index: number; avatar?: unknown }> = {
    [ME]: { display_name: 'Garv', color_index: 0, avatar: null },
    aino: { display_name: 'Aino', color_index: 1, avatar: randomAvatar(11) },
    mikko: { display_name: 'Mikko', color_index: 2, avatar: randomAvatar(23) },
    sanna: { display_name: 'Sanna', color_index: 3 },
    leo: { display_name: 'Leo', color_index: 5, avatar: randomAvatar(47) },
    emil: { display_name: 'Emil', color_index: 6 },
    noora: { display_name: 'Noora', color_index: 7, avatar: randomAvatar(5) },
  };

  const groups: GroupRow[] = [
    { id: 'g-gym', name: 'Thursday gym crew', color_index: 0, visibility: 'private', focus: 'gym', description: 'Friends from the climbing wall who moved to lifting.', removed: [], bonusPoints: 640, members: [
      { user_id: 'aino', role: 'owner' }, { user_id: ME, role: 'admin' }, { user_id: 'mikko', role: 'member' }, { user_id: 'sanna', role: 'member' }, { user_id: 'leo', role: 'member' },
    ] },
    { id: 'g-walk', name: 'Lunch walkers', color_index: 4, visibility: 'private', focus: 'walking', description: null, removed: [], bonusPoints: 0, members: [
      { user_id: ME, role: 'owner' }, { user_id: 'aino', role: 'member' }, { user_id: 'emil', role: 'member' }, { user_id: 'noora', role: 'member' },
    ] },
  ];

  const seasons: Season[] = [{
    id: 's-winter', group_id: 'g-gym', name: 'Winter season', timezone: TZ, starts_on: seasonStart, weeks: 6, min_minutes: 20,
    threshold_pct: 75, target_strong_weeks: 4, mode: 'together', max_rest_weeks: 2, status: 'active',
    goal_mode: 'body', weekly_points: null, body_target: 8,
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

  const activities: Activity[] = [];
  const at = (date: string, hour: number) => new Date(`${date}T${String(hour).padStart(2, '0')}:00:00`).toISOString();
  let split = 0;
  function addActivity(user: string, type: ActivityType, startedAt: string, minutes: number | null, extra: Partial<Activity> = {}) {
    const muscles = extra.muscles ?? (type === 'gym' ? SPLITS[split++ % SPLITS.length]! : defaultMuscles(type));
    const a: Activity = {
      id: uid('a'), user_id: user, client_key: uid('k'), activity_type: type, started_at: startedAt, duration_min: minutes, note: null,
      visibility: 'group', created_at: startedAt, deleted: false, photo: null, share_public: false, ...extra,
      muscles, points: pointsFor(minutes, muscles, type, extra.distance_m).total,
    };
    activities.push(a);
    return a;
  }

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
  for (const [user, week, day, hour, type, min, note, photo] of seeds) {
    if (week === 3 && day > todayDow) continue;
    if (week === 3 && day === todayDow && user === ME) continue; // leave today's check-in to the person exploring
    const date = addDays(seasonStart, (week - 1) * 7 + day);
    const started = at(date, Math.min(hour, week === 3 && day === todayDow ? Math.max(6, new Date().getHours() - 1) : hour));
    const muscles = note === 'Leg day. Stairs are hard now.' ? (['core', 'glutes', 'legs'] as Muscle[]) : undefined;
    addActivity(user, type, started, min, { note: note ?? null, photo: photo ? PHOTOS[photo] : null, ...(muscles ? { muscles } : {}) });
  }
  // Emil comes back after a long break (comeback welcome, M9).
  addActivity('emil', 'walk', at(addDays(today, -30), 12), 30);
  addActivity('emil', 'walk', at(addDays(today, todayDow > 0 ? -1 : 0), 12), 40, { note: 'Lunch walk, finally' });
  const sortActivities = () => activities.sort((a, b) => b.started_at.localeCompare(a.started_at));
  sortActivities();

  // Strength workouts behind your own gym check-ins, so PREVIOUS, records and Recent have something to show.
  type W = [string, [number, number][]][];
  const WORKOUTS: W[] = [
    [['bench-press_barbell', [[60, 10], [65, 8], [70, 6]]], ['lat-pulldown_cable', [[50, 12], [50, 10], [50, 10]]],
      ['seated-shoulder-press_dumbbell', [[18, 10], [18, 9]]], ['triceps-pushdown_cable', [[25, 12], [25, 12]]]],
    [['squat_barbell', [[70, 8], [80, 6], [80, 6]]], ['romanian-deadlift_barbell', [[60, 10], [60, 10]]],
      ['leg-press_machine', [[120, 12], [140, 10]]], ['standing-calf-raise_machine', [[60, 15], [60, 15]]]],
    [['incline-bench-press_dumbbell', [[22, 10], [24, 8]]], ['seated-cable-row_cable', [[50, 12], [55, 10], [55, 10]]],
      ['lateral-raise_dumbbell', [[8, 15], [8, 12], [8, 12]]], ['biceps-curl_dumbbell', [[12, 12], [14, 10]]], ['close-grip-lat-pulldown_cable', [[50, 12]]]],
    [['deadlift_barbell', [[100, 5], [120, 3], [130, 1]]], ['bent-over-row_barbell', [[50, 10], [55, 8]]],
      ['hammer-curl_dumbbell', [[14, 12], [14, 10]]], ['hanging-leg-raise_bodyweight', [[0, 12], [0, 10]]]],
    [['squat_barbell', [[75, 8], [85, 6], [85, 5]]], ['bulgarian-split-squat_dumbbell', [[14, 10], [14, 10]]],
      ['lying-leg-curl_machine', [[40, 12], [45, 10]]], ['hip-thrust_barbell', [[80, 10], [90, 8]]]],
  ];
  const workouts: (WorkoutRecord & { activityId: string })[] = [];
  activities.filter((a) => a.user_id === ME && a.activity_type === 'gym').reverse().forEach((a, i) => {
    const w = WORKOUTS[i % WORKOUTS.length]!;
    const exercises = w.map(([exerciseId, sets]) => ({ exerciseId, sets: sets.map(([kg, reps]) => ({ kg, reps })) }));
    workouts.push({ id: uid('w'), activityId: a.id, startedAt: a.started_at, exercises });
    a.muscles = cleanMuscles(exercises.flatMap((e) => findExercise(e.exerciseId).primary));
    a.points = pointsFor(a.duration_min, a.muscles, 'gym').total;
  });
  const customExercises: Exercise[] = [];

  // Training together: friends' logged workouts for this week and the three before (demo). Aino and Mikko get a
  // little stronger each week, so they show personal bests; Mikko overlaps Aino on Monday, Leo on Thursday.
  const friendTraining: TrainingInput[] = (() => {
    type T = [user: string, day: number, hour: number, min: number, dur: number, ex: [id: string, kg: number, reps: number, sets: number][]];
    const plan: T[] = [
      ['aino', 0, 18, 0, 60, [['squat_barbell', 70, 5, 3], ['romanian-deadlift_barbell', 60, 8, 3]]],
      ['mikko', 0, 18, 15, 55, [['bench-press_barbell', 62.5, 6, 3], ['overhead-press_barbell', 37.5, 6, 3], ['pull-up_bodyweight', 0, 6, 3]]],
      ['sanna', 1, 7, 0, 45, [['hip-thrust_barbell', 80, 10, 3], ['squat_barbell', 50, 8, 3]]],
      ['leo', 3, 17, 30, 50, [['overhead-press_barbell', 30, 8, 3], ['lat-pulldown_cable', 45, 10, 3], ['bench-press_barbell', 50, 8, 2]]],
      ['aino', 3, 18, 0, 60, [['bench-press_barbell', 40, 8, 3], ['pull-up_bodyweight', 0, 4, 3], ['squat_barbell', 65, 6, 2]]],
      ['mikko', 5, 10, 0, 40, [['squat_barbell', 80, 5, 3], ['bench-press_barbell', 60, 8, 2]]],
    ];
    const progress = new Set(['aino', 'mikko']);
    const out: TrainingInput[] = [];
    for (let week = -3; week <= 0; week++) {
      const { from } = weekRange(new Date(), week);
      for (const [user, day, hour, min, dur, ex] of plan) {
        const start = new Date(from.getFullYear(), from.getMonth(), from.getDate() + day, hour, min);
        if (start.getTime() > Date.now() - dur * 60_000) continue;
        const bump = progress.has(user) ? (week + 3) * 2.5 : 0;
        out.push({ userId: user, startedAt: start.toISOString(), durationMin: dur, exercises: ex.map(([id, kg, reps, n]) => {
          const e = findExercise(id);
          return { exerciseId: id, name: e.name, muscles: e.primary, sets: Array.from({ length: n }, () => ({ kg: kg > 0 ? kg + bump : 0, reps })) };
        }) });
      }
    }
    return out;
  })();

  // Lift together live: two friends are training right now (demo).
  const liveOthers = [
    { user_id: 'aino', started_at: new Date(Date.now() - 18 * 60_000).toISOString(), exercise: 'Romanian deadlift' },
    { user_id: 'mikko', started_at: new Date(Date.now() - 6 * 60_000).toISOString(), exercise: 'Bench press' },
  ];
  let myLive: { state: LiveState; since: number } | null = null;
  const sentCheers: { to: string; kind: ReactionKind; session: string }[] = [];
  const cheersToMe: LiveCheer[] = [];
  const pendingCheers: { from: string; kind: ReactionKind; at: number }[] = [];

  // Routines: two of yours, and one Aino shared with the gym crew.
  const plan = (rows: [string, number, number][]): RoutineExercise[] => rows.map(([exerciseId, sets, restSec]) => {
    const x = findExercise(exerciseId);
    return { exerciseId, name: x.name, equipment: x.equipment, sets, restSec, superset: null };
  });
  const routines: (Omit<Routine, 'owner'> & { user_id: string; deleted: boolean })[] = [
    { id: 'r-push', user_id: ME, name: 'Push day', shared: false, deleted: false, updatedAt: addDays(today, -3) + 'T18:00:00Z',
      exercises: plan([['bench-press_barbell', 3, 120], ['seated-shoulder-press_dumbbell', 3, 90], ['triceps-pushdown_cable', 2, 60]]) },
    { id: 'r-legs', user_id: ME, name: 'Leg day', shared: true, deleted: false, updatedAt: addDays(today, -6) + 'T18:00:00Z',
      exercises: plan([['squat_barbell', 3, 150], ['romanian-deadlift_barbell', 2, 120], ['leg-press_machine', 2, 90], ['standing-calf-raise_machine', 2, 60]]) },
    { id: 'r-aino', user_id: 'aino', name: 'Core and cardio finisher', shared: true, deleted: false, updatedAt: addDays(today, -2) + 'T07:00:00Z',
      exercises: plan([['hanging-leg-raise_bodyweight', 3, 60], ['russian-twist_other', 3, 45], ['burpee_bodyweight', 3, 60]]) },
  ];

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
  react((a) => a.note === 'Forest loop with the dog', [['aino', 'heart'], [ME, 'heart']]);
  react((a) => a.note === 'Lunch walk, finally', [[ME, 'clap'], ['noora', 'heart']]);
  comment((a) => a.note === 'Lunch walk, finally', [['noora', 'Same time tomorrow?']]);

  const ago = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString();
  const messages: MessageRow[] = [
    { id: uid('m'), group_id: 'g-gym', user_id: 'aino', body: 'Thursday 18:00 as usual? I booked the squat rack.', created_at: ago(60 * 26), deleted: false },
    { id: uid('m'), group_id: 'g-gym', user_id: 'mikko', body: 'In. Can someone spot me on bench?', created_at: ago(60 * 25), deleted: false },
    { id: uid('m'), group_id: 'g-gym', user_id: 'sanna', body: 'Yes! Also yoga on Saturday at 10 if anyone wants to stretch after.', created_at: ago(60 * 5), deleted: false },
    { id: uid('m'), group_id: 'g-gym', user_id: 'leo', body: 'Back from my rest week. Who is in for shoulders on Thursday?', created_at: ago(40), deleted: false },
    { id: uid('m'), group_id: 'g-walk', user_id: 'noora', body: 'Lunch walk at 12:15 from the lobby?', created_at: ago(90), deleted: false },
  ];

  const invites: (Invite & { group_id: string })[] = [];
  let deletionRequested = false;

  // ---------------------------------------------------------------- groups that come from outside (invite, Discover)

  let poolIndex = 0;
  function spawn(t: GroupTemplate): GroupRow {
    const existing = groups.find((g) => g.id === t.id);
    if (existing) return existing;
    const ids: string[] = [];
    for (let i = 0; i < t.size; i++) {
      const name = NAME_POOL[poolIndex % NAME_POOL.length]!;
      const id = `p-${t.id}-${i}`;
      people[id] = { display_name: poolIndex >= NAME_POOL.length ? `${name} ${String.fromCharCode(65 + Math.floor(poolIndex / NAME_POOL.length) - 1)}.` : name, color_index: (poolIndex + 1) % 8 };
      poolIndex++;
      ids.push(id);
    }
    const g: GroupRow = { id: t.id, name: t.name, color_index: t.color, visibility: t.visibility, focus: t.focus, description: t.description,
      removed: [], bonusPoints: 120 * t.size, members: ids.map((u, i) => ({ user_id: u, role: (i === 0 ? 'owner' : 'member') as Role })) };
    groups.push(g);
    if (t.season) {
      const start = addDays(monday, -7);
      seasons.push({ id: `s-${t.id}`, group_id: t.id, name: t.season.name, timezone: TZ, starts_on: start, weeks: 4, min_minutes: 20,
        threshold_pct: 75, target_strong_weeks: 3, mode: 'together', max_rest_weeks: 2, status: 'active', goal_mode: t.season.goal,
        weekly_points: t.season.goal === 'points' ? suggestedWeeklyPoints(t.size + 1) : null, body_target: t.season.goal === 'body' ? t.season.bodyTarget ?? 7 : null });
      if (t.season.goal === 'commitment') ids.forEach((u, i) => commitments.push({ season_id: `s-${t.id}`, user_id: u, effective_week: 1, sessions: 2 + (i % 2) }));
      // A believable, deterministic spread of sessions over last week and this week so far.
      const types = FOCUS_TYPES[t.focus];
      ids.forEach((u, i) => {
        for (let d = 0; d < 7 + todayDow; d++) {
          if ((i * 7 + d * 3) % 5 > 1) continue;
          const type = types[(i + d) % types.length]!;
          addActivity(u, type, at(addDays(start, d), 7 + ((i + d) % 11)), 30 + ((i * 13 + d * 7) % 50), { share_public: t.visibility === 'public' && i % 3 !== 0 });
        }
      });
      sortActivities();
    }
    t.messages.forEach((body, i) => messages.push({ id: uid('m'), group_id: t.id, user_id: ids[i % ids.length]!, body, created_at: ago(180 - i * 50), deleted: false }));
    return g;
  }
  // Public groups exist from the start so Discover has something to show.
  TEMPLATES.filter((t) => t.visibility === 'public').forEach(spawn);

  // ---------------------------------------------------------------- season engine (mirrors the SQL)
  const groupOf = (gid: string) => groups.find((g) => g.id === gid);
  const isActiveMember = (gid: string, user: string) => groupOf(gid)?.members.some((m) => m.user_id === user) ?? false;
  const commitmentFor = (sid: string, user: string, week: number) =>
    commitments.filter((c) => c.season_id === sid && c.user_id === user && c.effective_week <= week).sort((a, b) => b.effective_week - a.effective_week)[0]?.sessions ?? null;

  function ledger(season: Season) {
    const countedIds = new Set<string>();
    const days = new Set<string>();
    const byUserWeek = new Map<string, Activity[]>();
    const g = groupOf(season.group_id);
    // First logged wins the day, as in the database (ledger rows are written in arrival order).
    for (const a of [...activities].sort((x, y) => x.created_at.localeCompare(y.created_at))) {
      if (a.deleted || a.visibility !== 'group' || !g?.members.some((m) => m.user_id === a.user_id && (!m.joined_at || m.joined_at <= a.created_at))) continue;
      const local = localDate(season.timezone, new Date(a.started_at));
      const week = seasonWeek(season.starts_on, local);
      if (week < 1 || week > season.weeks) continue;
      if (a.duration_min !== null && a.duration_min < season.min_minutes) continue;
      if (season.goal_mode === 'commitment' && commitmentFor(season.id, a.user_id, week) === null) continue;
      if (days.has(`${a.user_id}:${local}`)) continue;
      days.add(`${a.user_id}:${local}`);
      countedIds.add(a.id);
      const k = `${a.user_id}:${week}`;
      byUserWeek.set(k, [...(byUserWeek.get(k) ?? []), a]);
    }
    return { countedIds, byUserWeek };
  }

  function memberWeeks(season: Season): MemberWeek[] {
    const { byUserWeek } = ledger(season);
    const g = groupOf(season.group_id)!;
    const out: MemberWeek[] = [];
    for (const m of g.members) for (let w = 1; w <= season.weeks; w++) {
      const list = byUserWeek.get(`${m.user_id}:${w}`) ?? [];
      const commitment = commitmentFor(season.id, m.user_id, w);
      const goal = season.goal_mode === 'commitment' ? commitment : commitment ?? 1;
      out.push({
        user_id: m.user_id, week: w, counted: list.length, commitment,
        paused: restWeeks.some((r) => r.season_id === season.id && r.user_id === m.user_id && r.week === w),
        met: goal !== null && list.length >= goal,
        points: list.reduce((s, a) => s + a.points, 0),
        muscles: cleanMuscles(list.flatMap((a) => a.muscles)),
      });
    }
    return out;
  }

  function weekStatus(season: Season, mws: MemberWeek[]): WeekStatus[] {
    return Array.from({ length: season.weeks }, (_, i) => {
      const w = i + 1;
      const rows = mws.filter((m) => m.week === w);
      const expected = rows.filter((m) => !m.paused && (season.goal_mode !== 'commitment' || m.commitment !== null)).length;
      const met = rows.filter((m) => !m.paused && m.met).length;
      const points = rows.reduce((s, m) => s + m.points, 0);
      const muscles = cleanMuscles(rows.flatMap((m) => m.muscles));
      const strong = expected > 0 && (season.goal_mode === 'points' ? points >= (season.weekly_points ?? 0)
        : season.goal_mode === 'body' ? muscles.length >= (season.body_target ?? 8)
        : met * 100 >= season.threshold_pct * expected);
      return { week: w, expected, met, paused: rows.filter((m) => m.paused).length, strong, full_week: strong && met === expected, points, muscles };
    });
  }

  const totalPoints = (gid: string) => (groupOf(gid)?.bonusPoints ?? 0) + seasons.filter((s) => s.group_id === gid)
    .reduce((sum, s) => sum + [...ledger(s).countedIds].reduce((x, id) => x + (activities.find((a) => a.id === id)?.points ?? 0), 0), 0);

  const toMembers = (g: GroupRow): Member[] => {
    const order = { owner: 0, admin: 1, member: 2 } as const;
    return g.members.map((m) => ({ user_id: m.user_id, role: m.role, display_name: people[m.user_id]?.display_name ?? '—', color_index: people[m.user_id]?.color_index ?? 0, avatar: people[m.user_id]?.avatar ?? null }))
      .sort((a, b) => order[a.role] - order[b.role] || a.display_name.localeCompare(b.display_name));
  };
  const info = (g: GroupRow): GroupInfo => ({ id: g.id, name: g.name, color_index: g.color_index, visibility: g.visibility, description: g.description, focus: g.focus });
  const activeSeason = (gid: string) => seasons.find((s) => s.group_id === gid && s.status === 'active') ?? null;
  const myGroup = (gid: string) => { const g = groups.find((x) => x.id === gid && x.members.some((m) => m.user_id === ME)); if (!g) throw new Error('not_allowed'); return g; };
  const myRole = (gid: string) => myGroup(gid).members.find((m) => m.user_id === ME)!.role;
  const myGroups = () => groups.filter((g) => g.members.some((m) => m.user_id === ME));
  const sharesGroup = (user: string, privateOnly: boolean) => user === ME || myGroups().some((g) => (!privateOnly || g.visibility === 'private') && g.members.some((m) => m.user_id === user));
  // Same rule as private.can_see_activity.
  const canSee = (a: Activity) => !a.deleted && (a.user_id === ME || (a.visibility === 'group' && (sharesGroup(a.user_id, true) || (a.share_public && sharesGroup(a.user_id, false)))));
  const person = (id: string) => ({ name: people[id]?.display_name ?? 'Former member', colorIndex: people[id]?.color_index ?? 0, avatar: people[id]?.avatar ?? null });

  function toItem(a: Activity): FeedItem {
    const counted: FeedItem['counted'] = [];
    for (const s of seasons.filter((x) => x.status === 'active' && isActiveMember(x.group_id, ME))) {
      if (ledger(s).countedIds.has(a.id)) counted.push({ group_id: s.group_id, group_name: groupOf(s.group_id)?.name ?? '', week: seasonWeek(s.starts_on, localDate(s.timezone, new Date(a.started_at))) });
    }
    const rs = reactions.filter((r) => r.activity_id === a.id);
    const kinds: ReactionKind[] = ['clap', 'strong', 'heart', 'smile'];
    return {
      id: a.id, user_id: a.user_id, author: person(a.user_id), activity_type: a.activity_type, started_at: a.started_at, duration_min: a.duration_min,
      note: a.note, visibility: a.visibility, created_at: a.created_at, photo: a.photo, counted, muscles: a.muscles, points: a.points, share_public: a.share_public, distance_m: a.distance_m ?? null,
      reactions: kinds.map((k) => { const of = rs.filter((r) => r.kind === k); return { kind: k, count: of.length, mine: of.some((r) => r.user_id === ME), people: of.map((r) => person(r.user_id)) }; }).filter((r) => r.count > 0),
      comment_count: comments.filter((c) => c.activity_id === a.id && !c.deleted).length,
      comeback: isComeback(a.started_at, activities.filter((o) => o.user_id === a.user_id && !o.deleted).map((o) => o.started_at)),
    };
  }

  function summary(g: GroupRow): GroupSummary {
    const season = activeSeason(g.id);
    const members = toMembers(g);
    const base = { ...info(g), role: myRole(g.id), member_count: members.length, totalPoints: totalPoints(g.id), members };
    if (!season) return { ...base, season: null, currentWeek: null, thisWeek: null, myWeek: null, strongWeeks: 0, memberWeeksNow: [], memberWeeks: [], weeks: [] };
    const cw = currentWeek(season);
    const mws = memberWeeks(season);
    const ws = weekStatus(season, mws);
    const now = mws.filter((m) => m.week === cw);
    return { ...base, season: { ...season }, currentWeek: cw, thisWeek: ws.find((w) => w.week === cw) ?? null, myWeek: now.find((m) => m.user_id === ME) ?? null, strongWeeks: ws.filter((w) => w.strong && w.week <= cw).length, memberWeeksNow: now, memberWeeks: mws, weeks: ws };
  }

  /** The first group check-in of each day this week, as the database counts points. */
  function myCountedThisWeek(): Activity[] {
    const seen = new Set<string>();
    return activities.filter((a) => a.user_id === ME && !a.deleted && a.visibility === 'group')
      .sort((x, y) => x.created_at.localeCompare(y.created_at))
      .filter((a) => {
        const d = localDate(TZ, new Date(a.started_at));
        if (mondayOf(d) !== monday || seen.has(d)) return false;
        seen.add(d); return true;
      });
  }

  const randomCode = () => Array.from({ length: 8 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]).join('');

  const api: Api = {
    mode: 'demo',
    userId: ME,

    async me() { return wait({ id: ME, ...people[ME]! }, 30); },
    async updateProfile(name, colorIndex) { people[ME] = { ...people[ME], display_name: name.trim(), color_index: colorIndex }; return wait(undefined); },
    async setAvatar(avatar) { people[ME] = { ...people[ME]!, avatar }; return wait(undefined); },
    async myStats() {
      const mine = activities.filter((a) => a.user_id === ME && !a.deleted);
      const month = today.slice(0, 7);
      let weeksMet = 0;
      for (const s of seasons.filter((x) => x.status === 'active' && isActiveMember(x.group_id, ME))) {
        const cw = currentWeek(s);
        weeksMet += memberWeeks(s).filter((m) => m.user_id === ME && m.met && !m.paused && m.week <= cw).length;
      }
      return wait({ checkInsTotal: mine.length + 14, checkInsThisMonth: mine.filter((a) => localDate(TZ, new Date(a.started_at)).startsWith(month)).length, weeksMet: weeksMet + 4, groups: myGroups().length, firstCheckIn: addDays(seasonStart, -50) });
    },
    async myProgress() {
      const week = myCountedThisWeek();
      const mine = activities.filter((a) => a.user_id === ME && !a.deleted);
      let strongWeeksPart = 3; // from the autumn season
      for (const s of seasons.filter((x) => isActiveMember(x.group_id, ME))) {
        const mws = memberWeeks(s); const ws = weekStatus(s, mws);
        strongWeeksPart += ws.filter((w) => w.strong && mws.some((m) => m.week === w.week && m.user_id === ME && m.met)).length;
      }
      return wait({
        weekPoints: week.reduce((s, a) => s + a.points, 0),
        weekHeat: muscleHeat(week.map((a) => a.muscles)),
        badges: badges({
          activities: mine.map((a) => ({ type: a.activity_type, startedAt: a.started_at, muscles: a.muscles, photo: !!a.photo, comeback: isComeback(a.started_at, mine.map((o) => o.started_at)) })),
          reactionsGiven: reactions.filter((r) => r.user_id === ME).length + 3,
          strongWeeksPart,
          seasonsFinished: pastSeasons.filter((s) => isActiveMember(s.group_id, ME)).length,
          restedAndBack: false,
        }),
      });
    },

    async listGroups() { return wait(myGroups().map(summary).sort((a, b) => a.name.localeCompare(b.name))); },
    async getGroup(id): Promise<GroupDetail> {
      const g = myGroup(id);
      const season = activeSeason(id);
      const mws = season ? memberWeeks(season) : [];
      return wait({
        group: info(g), totalPoints: totalPoints(id), members: toMembers(g), myRole: myRole(id), season: season ? { ...season } : null,
        currentWeek: season ? currentWeek(season) : null, memberWeeks: mws, weeks: season ? weekStatus(season, mws) : [],
        restWeeks: season ? restWeeks.filter((r) => r.season_id === season.id).map(({ user_id, week }) => ({ user_id, week })) : [],
        pastSeasons: [...pastSeasons, ...seasons.filter((s) => s.status === 'ended')].filter((s) => s.group_id === id).map(({ id: sid, name, weeks, starts_on }) => ({ id: sid, name, weeks, starts_on })),
      });
    },
    async createGroup(i) {
      const id = uid('g');
      groups.push({ id, name: i.name.trim(), color_index: i.colorIndex, visibility: i.visibility, description: i.description.trim() || null, focus: i.focus, removed: [], bonusPoints: 0, members: [{ user_id: ME, role: 'owner' }] });
      return wait(id);
    },
    async updateGroup(id, name, colorIndex) {
      if (myRole(id) === 'member') return fail('not_allowed');
      Object.assign(myGroup(id), { name: name.trim(), color_index: colorIndex });
      return wait(undefined);
    },
    async updateGroupProfile(id, p) {
      const g = myGroup(id); const role = myRole(id);
      if (role === 'member') return fail('not_allowed');
      if (p.visibility !== g.visibility && role !== 'owner') return fail('owner_only');
      Object.assign(g, { description: p.description.trim() || null, focus: p.focus, visibility: p.visibility });
      return wait(undefined);
    },
    async discoverGroups(query, focus) {
      const q = query.trim().toLowerCase();
      const list: PublicGroup[] = groups
        .filter((g) => g.visibility === 'public' && !g.removed.includes(ME) && g.members.length > 0)
        .filter((g) => !focus || g.focus === focus)
        .filter((g) => !q || g.name.toLowerCase().includes(q) || (g.description ?? '').toLowerCase().includes(q))
        .map((g) => { const s = activeSeason(g.id); return { id: g.id, name: g.name, description: g.description, focus: g.focus, color_index: g.color_index, member_count: g.members.length, season_name: s?.name ?? null, goal_mode: s?.goal_mode ?? null, is_member: g.members.some((m) => m.user_id === ME) }; })
        .sort((a, b) => b.member_count - a.member_count);
      return wait(list, 200);
    },
    async joinPublicGroup(id) {
      const g = groupOf(id);
      if (!g || g.visibility !== 'public' || g.removed.includes(ME)) return fail('not_allowed');
      if (g.members.length >= 50) return fail('group_full');
      if (!g.members.some((m) => m.user_id === ME)) g.members.push({ user_id: ME, role: 'member', joined_at: new Date().toISOString() });
      return wait(g.id);
    },
    async leaveGroup(id) {
      const g = myGroup(id);
      if (myRole(id) === 'owner' && g.members.length > 1) return fail('transfer_ownership_first');
      g.members = g.members.filter((m) => m.user_id !== ME);
      return wait(undefined);
    },

    async previewInvite(code) {
      const inv = invites.find((i) => i.code === code && !i.revoked_at);
      if (inv) { const g = groupOf(inv.group_id)!; return wait({ group_name: g.name, member_count: g.members.length }); }
      if (code === 'SAUNA234') return wait({ group_name: 'Sauna Sundays', member_count: groupOf('g-sauna')?.members.length ?? 5 });
      return wait(null);
    },
    async joinGroup(code) {
      const inv = invites.find((i) => i.code === code && !i.revoked_at);
      if (inv) { const g = groupOf(inv.group_id)!; if (!g.members.some((m) => m.user_id === ME)) g.members.push({ user_id: ME, role: 'member', joined_at: new Date().toISOString() }); return wait(g.id); }
      if (code !== 'SAUNA234') return fail('invite_invalid');
      const g = spawn(TEMPLATES[0]!);
      if (!g.members.some((m) => m.user_id === ME)) g.members.push({ user_id: ME, role: 'member', joined_at: new Date().toISOString() });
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
      g.members = g.members.filter((m) => m.user_id !== user); g.removed.push(user); return wait(undefined);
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
      seasons.push({ id, group_id: i.groupId, name: i.name.trim(), timezone: i.timezone, starts_on: i.startsOn, weeks: i.weeks, min_minutes: i.minMinutes,
        threshold_pct: i.thresholdPct, target_strong_weeks: i.targetStrongWeeks, mode: 'together', max_rest_weeks: 2, status: 'active',
        goal_mode: i.goalMode, weekly_points: i.goalMode === 'points' ? i.weeklyPoints : null, body_target: i.goalMode === 'body' ? i.bodyTarget : null });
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
      const a = activities.filter(canSee).find((x) => x.id === id);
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
      const muscles = input.muscles.length ? cleanMuscles(input.muscles) : defaultMuscles(input.type);
      const a: Activity = dup ?? addActivity(ME, input.type, input.startedAt.toISOString(), input.durationMin, {
        client_key: input.clientKey, note: input.note.trim() || null, visibility: input.visibility, created_at: new Date().toISOString(),
        photo: input.photoUri ? { uri: input.photoUri } : null, muscles, share_public: input.sharePublic && input.visibility === 'group',
        distance_m: input.distanceM ? Math.round(input.distanceM) : null,
      });
      if (!dup) sortActivities();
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
        else if (s.goal_mode === 'commitment' && commitmentFor(s.id, ME, week) === null) result = 'no_commitment';
        else result = 'daily_cap';
        results.push({ group_id: s.group_id, group_name: groupOf(s.group_id)?.name ?? '', season_id: s.id, week, result });
      }
      return wait({ activityId: a.id, duplicate: !!dup, comeback, photoFailed: false, points: a.points, muscles: a.muscles, results }, 400);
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

    async workoutHistory() {
      const live = workouts.filter((w) => activities.some((a) => a.id === w.activityId && !a.deleted));
      return wait(live.sort((a, b) => b.startedAt.localeCompare(a.startedAt)).map(({ activityId: _a, ...w }) => w), 60);
    },
    async customExercises() { return wait([...customExercises], 40); },
    async createCustomExercise(input) {
      const name = input.name.trim();
      if (!name || name.length > 60 || input.primary.length === 0) return fail('invalid_exercise');
      if (customExercises.length >= 200) return fail('too_many_exercises');
      const existing = customExercises.find((c) => c.name.toLowerCase() === name.toLowerCase() && c.equipment === input.equipment);
      if (existing) return wait(existing);
      const primary = cleanMuscles(input.primary);
      const ex: Exercise = { id: `custom:${uid('x')}`, name, equipment: input.equipment, primary, secondary: cleanMuscles(input.secondary).filter((m) => !primary.includes(m)), custom: true };
      customExercises.push(ex);
      return wait(ex);
    },
    async saveWorkout(input) {
      if (input.exercises.length === 0 || input.exercises.length > 40 || input.exercises.some((e) => e.sets.length === 0 || e.sets.length > 50)) return fail('invalid_workout');
      const outcome = await api.logActivity({
        clientKey: input.clientKey, type: 'gym', startedAt: input.startedAt, durationMin: input.durationMin, note: input.note,
        visibility: input.visibility, photoUri: null, muscles: input.muscles, sharePublic: input.sharePublic,
      });
      if (!workouts.some((w) => w.activityId === outcome.activityId)) {
        workouts.push({ id: uid('w'), activityId: outcome.activityId, startedAt: input.startedAt.toISOString(),
          exercises: input.exercises.map((e) => ({ exerciseId: e.exerciseId, sets: e.sets.map((x) => ({ kg: x.kg, reps: x.reps })) })) });
      }
      return outcome;
    },

    async routines() {
      const visible = routines.filter((r) => !r.deleted && (r.user_id === ME || (r.shared && myGroups().some((g) => g.members.some((m) => m.user_id === r.user_id)))));
      const toRoutine = ({ user_id, deleted: _d, ...r }: (typeof routines)[number]): Routine => ({
        ...r, exercises: r.exercises.map((e) => ({ ...e })),
        owner: user_id === ME ? null : { id: user_id, name: people[user_id]?.display_name ?? 'Former member', colorIndex: people[user_id]?.color_index ?? 0 },
      });
      const byDate = (a: Routine, b: Routine) => b.updatedAt.localeCompare(a.updatedAt);
      const list = visible.map(toRoutine);
      return wait([...list.filter((r) => !r.owner).sort(byDate), ...list.filter((r) => r.owner).sort(byDate)], 50);
    },
    async saveRoutine(input) {
      const name = input.name.trim();
      if (!name || name.length > 60 || input.exercises.length === 0 || input.exercises.length > 40
        || input.exercises.some((e) => e.sets < 1 || e.sets > 20 || e.restSec < 0 || e.restSec > 600)) return fail('invalid_routine');
      const exercises = input.exercises.map((e) => ({ exerciseId: e.exerciseId, name: e.name, equipment: e.equipment, sets: e.sets, restSec: e.restSec, superset: e.superset }));
      const updatedAt = new Date().toISOString();
      if (input.id) {
        const r = routines.find((x) => x.id === input.id && x.user_id === ME && !x.deleted);
        if (!r) return fail('not_allowed');
        Object.assign(r, { name, exercises, shared: input.shared, updatedAt });
        return wait(r.id);
      }
      if (routines.filter((r) => r.user_id === ME && !r.deleted).length >= 50) return fail('too_many_routines');
      const id = uid('r');
      routines.push({ id, user_id: ME, name, exercises, shared: input.shared, updatedAt, deleted: false });
      return wait(id);
    },
    async deleteRoutine(id) {
      const r = routines.find((x) => x.id === id && x.user_id === ME && !x.deleted);
      if (!r) return fail('not_allowed');
      r.deleted = true; r.shared = false;
      return wait(undefined);
    },

    async groupTraining(groupId, from, to) {
      const g = myGroup(groupId);
      const ids = new Set(g.members.map((m) => m.user_id));
      const mine: TrainingInput[] = workouts.flatMap((w) => {
        const a = activities.find((x) => x.id === w.activityId);
        if (!a || a.deleted || a.visibility !== 'group' || (g.visibility === 'public' && !a.share_public)) return [];
        return [{ userId: ME, startedAt: w.startedAt, durationMin: a.duration_min ?? 45, exercises: w.exercises.map((e) => {
          const x = findExercise(e.exerciseId, customExercises);
          return { exerciseId: e.exerciseId, name: x.name, muscles: x.primary, sets: e.sets };
        }) }];
      });
      const all = [...friendTraining.filter((w) => ids.has(w.userId) && g.visibility === 'private'), ...mine];
      const t = (w: TrainingInput) => Date.parse(w.startedAt);
      return wait(summarize(all.filter((w) => t(w) >= from.getTime() && t(w) < to.getTime()), all.filter((w) => t(w) < from.getTime())), 90);
    },
    async liveMates() {
      const friends = new Set(myGroups().filter((g) => g.visibility === 'private').flatMap((g) => g.members.map((m) => m.user_id)));
      return wait(liveOthers.filter((l) => l.user_id !== ME && friends.has(l.user_id)).map((l): LiveMate => ({
        userId: l.user_id, name: people[l.user_id]!.display_name, colorIndex: people[l.user_id]!.color_index, startedAt: l.started_at, exercise: l.exercise,
        sent: sentCheers.filter((c) => c.to === l.user_id && c.session === l.started_at).map((c) => c.kind),
      })), 60);
    },
    async setLive(state) {
      if (!state) { myLive = null; return wait(undefined, 30); }
      if (!myLive || myLive.state.startedAt !== state.startedAt) {
        myLive = { state, since: Date.now() };
        cheersToMe.length = 0;
        // A friend notices you're training and cheers a little later (demo only).
        pendingCheers.push({ from: 'aino', kind: 'strong', at: Date.now() + 20_000 });
      } else myLive.state = state;
      return wait(undefined, 30);
    },
    async sendCheer(userId, kind) {
      const l = liveOthers.find((x) => x.user_id === userId);
      if (userId === ME) return fail('not_allowed');
      if (!l) return fail('not_live');
      if (sentCheers.filter((c) => c.to === userId && c.session === l.started_at).length >= MAX_CHEERS) return fail('too_many_cheers');
      sentCheers.push({ to: userId, kind, session: l.started_at });
      if (myLive && !pendingCheers.some((p) => p.from === userId)) pendingCheers.push({ from: userId, kind: 'clap', at: Date.now() + 8_000 });
      return wait(undefined, 60);
    },
    async myCheers() {
      if (!myLive) return wait([], 30);
      const now = Date.now();
      for (const p of pendingCheers.filter((x) => x.at <= now)) {
        cheersToMe.push({ id: uid('c'), from: { userId: p.from, ...person(p.from) }, kind: p.kind, createdAt: new Date(p.at).toISOString() });
      }
      pendingCheers.splice(0, pendingCheers.length, ...pendingCheers.filter((x) => x.at > now));
      return wait([...cheersToMe], 30);
    },

    async messages(groupId) {
      myGroup(groupId);
      return wait(messages.filter((m) => m.group_id === groupId && !m.deleted).sort((a, b) => a.created_at.localeCompare(b.created_at))
        .map((m): Message => ({ id: m.id, user_id: m.user_id, author: person(m.user_id), body: m.body, created_at: m.created_at })), 80);
    },
    async postMessage(groupId, body) {
      myGroup(groupId);
      const text = body.trim();
      if (!text || text.length > 1000) return fail('invalid_message');
      if (messages.filter((m) => m.user_id === ME && Date.now() - Date.parse(m.created_at) < 60_000).length >= 20) return fail('rate_limited');
      messages.push({ id: uid('m'), group_id: groupId, user_id: ME, body: text, created_at: new Date().toISOString(), deleted: false });
      return wait(undefined, 60);
    },
    async deleteMessage(messageId) {
      const m = messages.find((x) => x.id === messageId && !x.deleted);
      if (!m || (m.user_id !== ME && myRole(m.group_id) === 'member')) return fail('not_allowed');
      m.deleted = true; return wait(undefined);
    },

    async exportData() {
      return wait({
        exported_at: new Date().toISOString(), note: 'Sample data from demo mode', profile: { id: ME, ...people[ME] },
        memberships: myGroups().map((g) => ({ group: g.name, role: myRole(g.id) })),
        activities: activities.filter((a) => a.user_id === ME && !a.deleted).map(({ photo: _p, ...a }) => a),
        commitments: commitments.filter((c) => c.user_id === ME), rest_weeks: restWeeks.filter((r) => r.user_id === ME),
        comments: comments.filter((c) => c.user_id === ME), reactions: reactions.filter((r) => r.user_id === ME),
        messages: messages.filter((m) => m.user_id === ME && !m.deleted),
        workouts, custom_exercises: customExercises, routines: routines.filter((r) => r.user_id === ME && !r.deleted),
      });
    },
    async requestDeletion() { deletionRequested = true; return wait(undefined); },
    async deletionRequested() { return wait(deletionRequested, 40); },
  };
  return api;
}
