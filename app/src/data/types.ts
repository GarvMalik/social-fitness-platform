// Domain types shared by the live (Supabase) and demo data sources. They mirror the database read models.
import type { ActivityType } from '@/components/Icon';
import type { GoalMode, GroupFocus, Muscle } from './game';

export type { ActivityType, GoalMode, GroupFocus, Muscle };
export type GroupVisibility = 'private' | 'public';
export type Role = 'owner' | 'admin' | 'member';
export type Visibility = 'group' | 'private';
export type ReactionKind = 'clap' | 'strong' | 'heart' | 'smile';
export type SeasonMode = 'together' | 'together_standings' | 'teams';

/** A remote (signed URL) or bundled (demo) image. */
export type PhotoSource = { uri: string } | number;

/** avatar: a stored avatar config (part ids, see src/characters/avatar.ts) or null for the initial. Untrusted: narrow with asAvatarConfig. */
export type Profile = { id: string; display_name: string; color_index: number; avatar?: unknown };
export type Person = { name: string; colorIndex: number; avatar?: unknown };

export type Member = { user_id: string; role: Role; display_name: string; color_index: number; avatar?: unknown };

export type Season = {
  id: string; group_id: string; name: string; timezone: string; starts_on: string; weeks: number;
  min_minutes: number; threshold_pct: number; target_strong_weeks: number; mode: SeasonMode;
  max_rest_weeks: number; status: 'active' | 'ended';
  goal_mode: GoalMode; weekly_points: number | null; body_target: number | null;
};

/** One member in one week (public.season_member_weeks). `commitment` is null before they commit. */
export type MemberWeek = { user_id: string; week: number; counted: number; commitment: number | null; paused: boolean; met: boolean; points: number; muscles: Muscle[] };

/** One week for the whole group (public.season_week_status). */
export type WeekStatus = { week: number; expected: number; met: number; paused: number; strong: boolean; full_week: boolean; points: number; muscles: Muscle[] };

export type GroupInfo = { id: string; name: string; color_index: number; visibility: GroupVisibility; description: string | null; focus: GroupFocus };

export type GroupSummary = GroupInfo & {
  role: Role; member_count: number; totalPoints: number;
  season: Season | null; currentWeek: number | null; thisWeek: WeekStatus | null; myWeek: MemberWeek | null;
  strongWeeks: number; members: Member[]; memberWeeksNow: MemberWeek[];
  /** Whole season, for the mini weave. */
  memberWeeks: MemberWeek[]; weeks: WeekStatus[];
};

export type GroupDetail = {
  group: GroupInfo; totalPoints: number;
  members: Member[]; myRole: Role; season: Season | null; currentWeek: number | null;
  memberWeeks: MemberWeek[]; weeks: WeekStatus[]; restWeeks: { user_id: string; week: number }[];
  pastSeasons: { id: string; name: string; weeks: number; starts_on: string }[];
};

export type ReactionSummary = { kind: ReactionKind; count: number; mine: boolean; people: Person[] };

export type FeedItem = {
  id: string; user_id: string; author: Person; activity_type: ActivityType; started_at: string;
  duration_min: number | null; note: string | null; visibility: Visibility; created_at: string; photo: PhotoSource | null;
  muscles: Muscle[]; points: number; share_public: boolean;
  /** GPS distance of a tracked walk, run or ride. */
  distance_m?: number | null;
  counted: { group_id: string; group_name: string; week: number }[];
  reactions: ReactionSummary[]; comment_count: number; comeback: boolean;
};

export type Comment = { id: string; user_id: string; author: Person; body: string; created_at: string };

export type CheckInInput = {
  clientKey: string; type: ActivityType; startedAt: Date; durationMin: number | null; note: string;
  visibility: Visibility; photoUri: string | null; muscles: Muscle[]; sharePublic: boolean;
  /** GPS distance, for a tracked walk, run or ride. */
  distanceM?: number | null;
};

export type SeasonResult = 'counted' | 'not_counted' | 'outside_season' | 'private' | 'too_short' | 'no_commitment' | 'daily_cap';

export type CheckInOutcome = {
  activityId: string; duplicate: boolean; comeback: boolean; photoFailed: boolean; points: number; muscles: Muscle[];
  results: { group_id: string; group_name: string; season_id: string; week: number; result: SeasonResult }[];
};

export type Invite = { code: string; expires_at: string; max_uses: number; use_count: number; revoked_at: string | null };

export type StartSeasonInput = {
  groupId: string; name: string; timezone: string; startsOn: string; weeks: number; targetStrongWeeks: number;
  minMinutes: number; thresholdPct: number; goalMode: GoalMode; weeklyPoints: number | null; bodyTarget: number | null;
};

export type NewGroupInput = { name: string; colorIndex: number; visibility: GroupVisibility; description: string; focus: GroupFocus };

/** A public group as Discover shows it: nothing about members beyond the count. */
export type PublicGroup = {
  id: string; name: string; description: string | null; focus: GroupFocus; color_index: number; member_count: number;
  season_name: string | null; goal_mode: GoalMode | null; is_member: boolean;
};

export type Message = { id: string; user_id: string; author: Person; body: string; created_at: string };

export type ReportReason = 'spam' | 'harassment' | 'inappropriate' | 'other';
