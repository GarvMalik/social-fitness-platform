import type {
  CheckInInput, CheckInOutcome, Comment, FeedItem, GroupDetail, GroupFocus, GroupSummary, GroupVisibility, Invite, Message,
  NewGroupInput, Profile, PublicGroup, ReactionKind, ReportReason, Role, StartSeasonInput,
} from './types';
import type { Badge, Muscle } from './game';
import type { AvatarConfig } from '@/characters/avatar';
import type { Routine, RoutineInput } from './routines';
import type { LiveCheer, LiveMate, LiveState } from './live';
import type { GroupTraining } from './groupTraining';
import type { Equipment, Exercise } from './exercises';
import type { WorkoutInput, WorkoutRecord } from './workout';

export type FeedFilter = { groupId?: string; userId?: string; limit?: number };

export type MyStats = { checkInsThisMonth: number; checkInsTotal: number; weeksMet: number; groups: number; firstCheckIn: string | null };

/** Your own game progress. Only ever shown to you. */
export type MyProgress = { weekPoints: number; weekHeat: Partial<Record<Muscle, number>>; badges: Badge[] };

export type CustomExerciseInput = { name: string; equipment: Equipment; primary: Muscle[]; secondary: Muscle[] };

export type ReportTarget = 'activity' | 'comment' | 'member' | 'message' | 'group';

/**
 * Everything the screens can ask of the backend. Two implementations: live (Supabase, RLS reads + RPC writes)
 * and demo (in memory, sample data) so the whole app can be explored without an account.
 */
export interface Api {
  readonly mode: 'live' | 'demo';
  readonly userId: string;

  me(): Promise<Profile | null>;
  updateProfile(name: string, colorIndex: number): Promise<void>;
  /** Save the caller's avatar config, or null to go back to the initial. */
  setAvatar(avatar: AvatarConfig | null): Promise<void>;
  myStats(): Promise<MyStats>;
  myProgress(): Promise<MyProgress>;

  listGroups(): Promise<GroupSummary[]>;
  getGroup(id: string): Promise<GroupDetail>;
  createGroup(input: NewGroupInput): Promise<string>;
  updateGroup(id: string, name: string, colorIndex: number): Promise<void>;
  updateGroupProfile(id: string, profile: { description: string; focus: GroupFocus; visibility: GroupVisibility }): Promise<void>;
  discoverGroups(query: string, focus: GroupFocus | null): Promise<PublicGroup[]>;
  joinPublicGroup(id: string): Promise<string>;
  leaveGroup(id: string): Promise<void>;

  previewInvite(code: string): Promise<{ group_name: string; member_count: number } | null>;
  joinGroup(code: string): Promise<string>;
  createInvite(groupId: string): Promise<Invite>;
  listInvites(groupId: string): Promise<Invite[]>;
  revokeInvite(code: string): Promise<void>;

  setRole(groupId: string, userId: string, role: Exclude<Role, 'owner'>): Promise<void>;
  removeMember(groupId: string, userId: string): Promise<void>;
  transferOwnership(groupId: string, userId: string): Promise<void>;

  startSeason(input: StartSeasonInput): Promise<string>;
  endSeason(seasonId: string): Promise<void>;
  setCommitment(seasonId: string, sessions: number): Promise<number>;
  setRestWeek(seasonId: string, week: number, rest: boolean): Promise<void>;

  feed(filter?: FeedFilter): Promise<FeedItem[]>;
  getActivity(id: string): Promise<{ item: FeedItem; comments: Comment[] } | null>;
  logActivity(input: CheckInInput): Promise<CheckInOutcome>;
  deleteActivity(id: string): Promise<void>;
  toggleReaction(activityId: string, kind: ReactionKind): Promise<boolean>;
  addComment(activityId: string, body: string): Promise<void>;
  deleteComment(commentId: string): Promise<void>;
  report(type: ReportTarget, targetId: string, reason: ReportReason, details: string, groupId?: string): Promise<void>;

  /** Your own finished workouts, newest first (for PREVIOUS, records and Recent). Only ever visible to you. */
  workoutHistory(): Promise<WorkoutRecord[]>;
  customExercises(): Promise<Exercise[]>;
  createCustomExercise(input: CustomExerciseInput): Promise<Exercise>;
  /** Saves a strength workout as a normal gym check-in (same season rules and points) plus its exercises and sets. */
  saveWorkout(input: WorkoutInput): Promise<CheckInOutcome>;
  /** Your routines first (newest first), then routines group mates shared. */
  routines(): Promise<Routine[]>;
  /** Creates (id null) or updates one of your routines; returns its id. */
  saveRoutine(input: RoutineInput): Promise<string>;
  deleteRoutine(id: string): Promise<void>;

  /** A group's logged strength training between two times (at most 8 days): totals only. Null when not available yet. */
  groupTraining(groupId: string, from: Date, to: Date): Promise<GroupTraining | null>;

  /** Friends (private groups only) training right now. */
  liveMates(): Promise<LiveMate[]>;
  /** Heartbeat while you train and share it; null ends it. */
  setLive(state: LiveState | null): Promise<void>;
  sendCheer(userId: string, kind: ReactionKind): Promise<void>;
  /** Cheers for your current session. */
  myCheers(): Promise<LiveCheer[]>;

  messages(groupId: string): Promise<Message[]>;
  postMessage(groupId: string, body: string): Promise<void>;
  deleteMessage(messageId: string): Promise<void>;

  exportData(): Promise<Record<string, unknown>>;
  requestDeletion(): Promise<void>;
  deletionRequested(): Promise<boolean>;
}

/** Days since the previous check-in that make the next one a "welcome back" (MVP M9). */
export const COMEBACK_DAYS = 14;
/** How far back we look for an earlier session when deciding a comeback (a first-ever check-in is not one). */
export const COMEBACK_LOOKBACK_DAYS = 60;

/** True when `at` follows a gap of COMEBACK_DAYS+ after an earlier session within the lookback window. */
export function isComeback(at: string, earlier: string[]): boolean {
  const t = Date.parse(at);
  const prev = earlier.map(Date.parse).filter((x) => x < t && t - x <= COMEBACK_LOOKBACK_DAYS * 86_400_000);
  if (prev.length === 0) return false;
  return t - Math.max(...prev) > COMEBACK_DAYS * 86_400_000;
}
