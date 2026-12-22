// The built-in exercise library for the strength logger. Pure data and helpers (no React Native imports), so
// node:test can check it. Body areas use the app's own eight (game.ts MUSCLES): trapezius counts as back,
// biceps, triceps and forearms as arms, hamstrings, quads and calves as legs.
import { MUSCLES, type Muscle } from './game.ts';

export const EQUIPMENT = ['barbell', 'dumbbell', 'cable', 'machine', 'bodyweight', 'band', 'kettlebell', 'other'] as const;
export type Equipment = (typeof EQUIPMENT)[number];

export type Exercise = {
  /** Stable id. Built-in: `name_equipment` in kebab case. Custom: `custom:<uuid>` (or `local:<id>` before it syncs). */
  id: string;
  name: string;
  equipment: Equipment;
  /** Counted in the muscle distribution and sent with the check-in. */
  primary: Muscle[];
  /** Also worked; shown in the library, not counted. */
  secondary: Muscle[];
  custom?: boolean;
};

type Row = [name: string, equipment: Equipment, primary: string, secondary?: string];

// prettier-ignore
const ROWS: Row[] = [
  // chest
  ['Bench press', 'barbell', 'chest', 'arms shoulders'],
  ['Incline bench press', 'barbell', 'chest', 'shoulders arms'],
  ['Decline bench press', 'barbell', 'chest', 'arms'],
  ['Bench press', 'dumbbell', 'chest', 'arms shoulders'],
  ['Incline bench press', 'dumbbell', 'chest', 'shoulders arms'],
  ['Chest fly', 'dumbbell', 'chest', 'shoulders'],
  ['Chest fly', 'machine', 'chest', 'shoulders'],
  ['Chest press', 'machine', 'chest', 'arms shoulders'],
  ['Smith machine bench press', 'machine', 'chest', 'arms shoulders'],
  ['Cable crossover', 'cable', 'chest', 'shoulders'],
  ['Low-to-high cable fly', 'cable', 'chest', 'shoulders'],
  ['Push-up', 'bodyweight', 'chest', 'arms shoulders core'],
  ['Incline push-up', 'bodyweight', 'chest', 'arms shoulders'],
  ['Chest dip', 'bodyweight', 'chest', 'arms shoulders'],
  ['Pullover', 'dumbbell', 'chest back', 'arms'],
  // back
  ['Deadlift', 'barbell', 'back glutes legs', 'core arms'],
  ['Bent-over row', 'barbell', 'back', 'arms shoulders'],
  ['T-bar row', 'barbell', 'back', 'arms'],
  ['One-arm row', 'dumbbell', 'back', 'arms'],
  ['Chest-supported row', 'dumbbell', 'back', 'arms shoulders'],
  ['Lat pulldown', 'cable', 'back', 'arms'],
  ['Close-grip lat pulldown', 'cable', 'back', 'arms'],
  ['Seated cable row', 'cable', 'back', 'arms'],
  ['Wide-grip seated row', 'cable', 'back', 'shoulders arms'],
  ['Straight-arm pulldown', 'cable', 'back', 'core'],
  ['Seated row', 'machine', 'back', 'arms'],
  ['Assisted pull-up', 'machine', 'back', 'arms'],
  ['Pull-up', 'bodyweight', 'back', 'arms'],
  ['Chin-up', 'bodyweight', 'back arms'],
  ['Inverted row', 'bodyweight', 'back', 'arms core'],
  ['Back extension', 'bodyweight', 'back', 'glutes legs'],
  ['Good morning', 'barbell', 'legs back', 'glutes'],
  ['Shrug', 'barbell', 'back', 'arms'],
  ['Shrug', 'dumbbell', 'back', 'arms'],
  ['Lat pulldown', 'band', 'back', 'arms'],
  // shoulders
  ['Overhead press', 'barbell', 'shoulders', 'arms core'],
  ['Seated shoulder press', 'dumbbell', 'shoulders', 'arms'],
  ['Arnold press', 'dumbbell', 'shoulders', 'arms'],
  ['Shoulder press', 'machine', 'shoulders', 'arms'],
  ['Lateral raise', 'dumbbell', 'shoulders'],
  ['Lateral raise', 'cable', 'shoulders'],
  ['Lateral raise', 'machine', 'shoulders'],
  ['Front raise', 'dumbbell', 'shoulders', 'chest'],
  ['Rear delt fly', 'dumbbell', 'shoulders', 'back'],
  ['Rear delt fly', 'machine', 'shoulders', 'back'],
  ['Face pull', 'cable', 'shoulders', 'back'],
  ['Upright row', 'barbell', 'shoulders', 'back arms'],
  ['Landmine press', 'barbell', 'shoulders', 'chest core'],
  ['Pike push-up', 'bodyweight', 'shoulders', 'arms'],
  ['Pull-apart', 'band', 'shoulders', 'back'],
  // arms
  ['Biceps curl', 'barbell', 'arms'],
  ['Biceps curl', 'dumbbell', 'arms'],
  ['Biceps curl', 'cable', 'arms'],
  ['Biceps curl', 'band', 'arms'],
  ['Hammer curl', 'dumbbell', 'arms'],
  ['Preacher curl', 'barbell', 'arms'],
  ['Preacher curl', 'machine', 'arms'],
  ['Incline curl', 'dumbbell', 'arms'],
  ['Concentration curl', 'dumbbell', 'arms'],
  ['Reverse curl', 'barbell', 'arms'],
  ['Wrist curl', 'dumbbell', 'arms'],
  ['Triceps pushdown', 'cable', 'arms'],
  ['Overhead triceps extension', 'cable', 'arms'],
  ['Overhead triceps extension', 'dumbbell', 'arms'],
  ['Skull crusher', 'barbell', 'arms'],
  ['Triceps kickback', 'dumbbell', 'arms'],
  ['Close-grip bench press', 'barbell', 'arms', 'chest shoulders'],
  ['Triceps dip', 'bodyweight', 'arms', 'chest shoulders'],
  ['Triceps dip', 'machine', 'arms', 'chest'],
  // legs
  ['Squat', 'barbell', 'legs glutes', 'core back'],
  ['Front squat', 'barbell', 'legs', 'glutes core'],
  ['Goblet squat', 'kettlebell', 'legs glutes', 'core'],
  ['Goblet squat', 'dumbbell', 'legs glutes', 'core'],
  ['Smith machine squat', 'machine', 'legs', 'glutes'],
  ['Leg press', 'machine', 'legs', 'glutes'],
  ['Hack squat', 'machine', 'legs', 'glutes'],
  ['Leg extension', 'machine', 'legs'],
  ['Lying leg curl', 'machine', 'legs'],
  ['Seated leg curl', 'machine', 'legs'],
  ['Romanian deadlift', 'barbell', 'legs glutes', 'back'],
  ['Romanian deadlift', 'dumbbell', 'legs glutes', 'back'],
  ['Sumo deadlift', 'barbell', 'legs glutes', 'back'],
  ['Trap bar deadlift', 'other', 'legs glutes', 'back'],
  ['Bulgarian split squat', 'dumbbell', 'legs glutes', 'core'],
  ['Lunge', 'dumbbell', 'legs glutes'],
  ['Walking lunge', 'bodyweight', 'legs glutes'],
  ['Step-up', 'dumbbell', 'legs glutes'],
  ['Bodyweight squat', 'bodyweight', 'legs glutes'],
  ['Standing calf raise', 'machine', 'legs'],
  ['Seated calf raise', 'machine', 'legs'],
  ['Box jump', 'bodyweight', 'legs', 'glutes cardio'],
  ['Hip adduction', 'machine', 'legs'],
  // glutes
  ['Hip thrust', 'barbell', 'glutes', 'legs'],
  ['Hip thrust', 'machine', 'glutes', 'legs'],
  ['Glute bridge', 'bodyweight', 'glutes', 'legs core'],
  ['Glute kickback', 'cable', 'glutes', 'legs'],
  ['Cable pull-through', 'cable', 'glutes', 'legs back'],
  ['Hip abduction', 'machine', 'glutes'],
  ['Lateral walk', 'band', 'glutes'],
  ['Kettlebell swing', 'kettlebell', 'glutes legs', 'back core cardio'],
  // core
  ['Crunch', 'bodyweight', 'core'],
  ['Sit-up', 'bodyweight', 'core'],
  ['Cable crunch', 'cable', 'core'],
  ['Hanging leg raise', 'bodyweight', 'core', 'arms'],
  ['Lying leg raise', 'bodyweight', 'core'],
  ['Dead bug', 'bodyweight', 'core'],
  ['Russian twist', 'other', 'core'],
  ['Ab wheel rollout', 'other', 'core', 'shoulders back'],
  ['Pallof press', 'cable', 'core'],
  ['Mountain climber', 'bodyweight', 'core', 'cardio shoulders'],
  ['Turkish get-up', 'kettlebell', 'shoulders core', 'legs glutes'],
  // full body
  ['Burpee', 'bodyweight', 'cardio', 'chest legs core'],
  ['Thruster', 'barbell', 'legs shoulders', 'glutes core'],
  ['Power clean', 'barbell', 'legs back glutes', 'shoulders'],
  ['Clean and press', 'kettlebell', 'shoulders legs', 'glutes core'],
  ['Ball slam', 'other', 'core shoulders', 'cardio'],
];

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const areas = (s: string | undefined): Muscle[] => (s ? s.split(' ').filter((m): m is Muscle => (MUSCLES as readonly string[]).includes(m)) : []);

export const EXERCISES: readonly Exercise[] = ROWS.map(([name, equipment, primary, secondary]) => ({
  id: `${slug(name)}_${equipment}`, name, equipment, primary: areas(primary), secondary: areas(secondary),
}));

const BY_ID = new Map(EXERCISES.map((e) => [e.id, e]));

/** A built-in or custom exercise by id. Unknown ids (an exercise removed from the library) get a neutral stand-in. */
export function findExercise(id: string, custom: readonly Exercise[] = []): Exercise {
  return BY_ID.get(id) ?? custom.find((c) => c.id === id) ?? { id, name: 'Exercise', equipment: 'other', primary: [], secondary: [] };
}

export type ExerciseFilter = { query?: string; equipment?: Equipment | null; muscle?: Muscle | null };

/** Library search: every word must appear in the name or the equipment; filters match the primary areas. */
export function searchExercises(list: readonly Exercise[], { query = '', equipment = null, muscle = null }: ExerciseFilter): Exercise[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return list
    .filter((e) => (!equipment || e.equipment === equipment) && (!muscle || e.primary.includes(muscle)))
    .filter((e) => words.every((w) => `${e.name} ${e.equipment}`.toLowerCase().includes(w)))
    .sort((a, b) => a.name.localeCompare(b.name) || a.equipment.localeCompare(b.equipment));
}
