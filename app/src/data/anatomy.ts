// Which muscles an exercise or an activity works, at the level the body figure draws (components/BodyMap.tsx).
// The app's points and filters stay on the eight body areas (game.ts MUSCLES); these finer muscles are only for
// showing people what they are training. Pure data (no React Native imports), so node:test can check it.
import type { Muscle } from './game.ts';
import type { Exercise } from './exercises.ts';

export const ANATOMY = [
  'pecs', 'delts', 'biceps', 'triceps', 'forearms', 'abs', 'obliques',
  'traps', 'lats', 'lowerBack', 'glutes', 'quads', 'hamstrings', 'calves',
] as const;
export type Anatomy = (typeof ANATOMY)[number];

/** The body area each muscle counts towards. */
export const AREA_OF: Record<Anatomy, Muscle> = {
  pecs: 'chest', delts: 'shoulders', biceps: 'arms', triceps: 'arms', forearms: 'arms', abs: 'core', obliques: 'core',
  traps: 'back', lats: 'back', lowerBack: 'back', glutes: 'glutes', quads: 'legs', hamstrings: 'legs', calves: 'legs',
};

/** Main muscles (bright) and helpers (lighter). `cardio` lights the heart beside the figure. */
export type MuscleFocus = { primary: readonly Anatomy[]; secondary: readonly Anatomy[]; cardio?: boolean };

type Spec = string; // "main muscles | helpers"

// Keyed by exercise name: the equipment changes the feel, not which muscles do the work.
// prettier-ignore
const EXERCISE_SPEC: Record<string, Spec> = {
  // chest
  'Bench press': 'pecs | delts triceps',
  'Incline bench press': 'pecs delts | triceps',
  'Decline bench press': 'pecs | triceps',
  'Chest fly': 'pecs | delts',
  'Chest press': 'pecs | delts triceps',
  'Smith machine bench press': 'pecs | delts triceps',
  'Cable crossover': 'pecs | delts',
  'Low-to-high cable fly': 'pecs | delts',
  'Push-up': 'pecs | delts triceps abs',
  'Incline push-up': 'pecs | delts triceps',
  'Chest dip': 'pecs | triceps delts',
  'Pullover': 'pecs lats | triceps',
  // back
  'Deadlift': 'glutes hamstrings lowerBack | quads traps lats forearms abs',
  'Bent-over row': 'lats traps | biceps delts lowerBack',
  'T-bar row': 'lats traps | biceps',
  'One-arm row': 'lats | biceps traps',
  'Chest-supported row': 'lats traps | biceps delts',
  'Lat pulldown': 'lats | biceps',
  'Close-grip lat pulldown': 'lats | biceps',
  'Seated cable row': 'lats traps | biceps',
  'Wide-grip seated row': 'traps lats | delts biceps',
  'Straight-arm pulldown': 'lats | triceps abs',
  'Seated row': 'lats traps | biceps',
  'Assisted pull-up': 'lats | biceps',
  'Pull-up': 'lats | biceps traps forearms',
  'Chin-up': 'lats biceps | forearms',
  'Inverted row': 'lats traps | biceps abs',
  'Back extension': 'lowerBack | glutes hamstrings',
  'Good morning': 'hamstrings lowerBack | glutes',
  'Shrug': 'traps | forearms',
  // shoulders
  'Overhead press': 'delts | triceps traps abs',
  'Seated shoulder press': 'delts | triceps',
  'Arnold press': 'delts | triceps',
  'Shoulder press': 'delts | triceps',
  'Lateral raise': 'delts | traps',
  'Front raise': 'delts | pecs',
  'Rear delt fly': 'delts | traps',
  'Face pull': 'delts traps | biceps',
  'Upright row': 'delts traps | biceps',
  'Landmine press': 'delts pecs | triceps abs',
  'Pike push-up': 'delts | triceps',
  'Pull-apart': 'delts traps',
  // arms
  'Biceps curl': 'biceps | forearms',
  'Hammer curl': 'biceps forearms',
  'Preacher curl': 'biceps | forearms',
  'Incline curl': 'biceps | forearms',
  'Concentration curl': 'biceps',
  'Reverse curl': 'forearms biceps',
  'Wrist curl': 'forearms',
  'Triceps pushdown': 'triceps',
  'Overhead triceps extension': 'triceps',
  'Skull crusher': 'triceps',
  'Triceps kickback': 'triceps',
  'Close-grip bench press': 'triceps pecs | delts',
  'Triceps dip': 'triceps | pecs delts',
  // legs
  'Squat': 'quads glutes | hamstrings lowerBack abs',
  'Front squat': 'quads | glutes abs',
  'Goblet squat': 'quads glutes | abs',
  'Smith machine squat': 'quads | glutes',
  'Leg press': 'quads | glutes hamstrings',
  'Hack squat': 'quads | glutes',
  'Leg extension': 'quads',
  'Lying leg curl': 'hamstrings | calves',
  'Seated leg curl': 'hamstrings',
  'Romanian deadlift': 'hamstrings glutes | lowerBack forearms',
  'Sumo deadlift': 'glutes quads hamstrings | lowerBack traps',
  'Trap bar deadlift': 'quads glutes | hamstrings lowerBack traps',
  'Bulgarian split squat': 'quads glutes | hamstrings',
  'Lunge': 'quads glutes | hamstrings calves',
  'Walking lunge': 'quads glutes | hamstrings calves',
  'Step-up': 'quads glutes | hamstrings',
  'Bodyweight squat': 'quads glutes | hamstrings',
  'Standing calf raise': 'calves',
  'Seated calf raise': 'calves',
  'Box jump': 'quads glutes calves | hamstrings',
  'Hip adduction': 'quads', // the inner thigh, drawn as part of the front thigh
  // glutes
  'Hip thrust': 'glutes | hamstrings',
  'Glute bridge': 'glutes | hamstrings abs',
  'Glute kickback': 'glutes | hamstrings',
  'Cable pull-through': 'glutes hamstrings | lowerBack',
  'Hip abduction': 'glutes',
  'Lateral walk': 'glutes',
  'Kettlebell swing': 'glutes hamstrings | lowerBack abs delts forearms',
  // core
  'Crunch': 'abs',
  'Sit-up': 'abs | obliques',
  'Cable crunch': 'abs | obliques',
  'Hanging leg raise': 'abs | obliques forearms',
  'Lying leg raise': 'abs',
  'Dead bug': 'abs | obliques',
  'Russian twist': 'obliques | abs',
  'Ab wheel rollout': 'abs | lats delts',
  'Pallof press': 'obliques abs',
  'Mountain climber': 'abs | delts quads',
  'Turkish get-up': 'delts abs | glutes quads obliques',
  // full body
  'Burpee': 'quads pecs | delts triceps abs',
  'Thruster': 'quads delts | glutes triceps abs',
  'Power clean': 'glutes hamstrings traps | quads lowerBack delts',
  'Clean and press': 'delts quads | glutes triceps abs',
  'Ball slam': 'abs delts | lats',
};

// What each kind of session mostly works. Gym and other depend on what you did, so they use your chosen areas.
// prettier-ignore
const ACTIVITY_SPEC: Partial<Record<string, Spec>> = {
  run: 'quads hamstrings calves | glutes abs',
  walk: 'calves quads | glutes hamstrings',
  cycle: 'quads glutes | hamstrings calves',
  swim: 'lats delts | triceps pecs abs quads',
  yoga: 'abs obliques hamstrings | delts glutes quads lowerBack calves',
  sport: 'quads calves glutes | hamstrings abs delts',
  climb: 'lats forearms biceps | delts traps abs',
};

const CARDIO_ACTIVITIES = new Set(['run', 'walk', 'cycle', 'swim', 'sport']);

const isAnatomy = (s: string): s is Anatomy => (ANATOMY as readonly string[]).includes(s);

/** Parses "main | helpers". Unknown names throw, so a typo fails the tests instead of drawing nothing. */
export function parseSpec(spec: Spec): { primary: Anatomy[]; secondary: Anatomy[] } {
  const [main = '', helpers = ''] = spec.split('|');
  const list = (s: string) => s.split(/\s+/).filter(Boolean).map((m) => {
    if (!isAnatomy(m)) throw new Error(`Unknown muscle "${m}" in "${spec}"`);
    return m;
  });
  return { primary: list(main), secondary: list(helpers) };
}

/** The muscles a body area stands for, when nothing finer is known (custom exercises, a gym check-in). */
export function musclesOfAreas(areas: readonly Muscle[]): Anatomy[] {
  return ANATOMY.filter((a) => areas.includes(AREA_OF[a]));
}

/** Main muscles and helpers for an exercise: from the library when it is a built-in one, else from its areas. */
export function exerciseFocus(e: Pick<Exercise, 'name' | 'primary' | 'secondary' | 'custom'>): MuscleFocus {
  const spec = e.custom ? undefined : EXERCISE_SPEC[e.name];
  const cardio = e.primary.includes('cardio') || e.secondary.includes('cardio');
  if (spec) return { ...parseSpec(spec), cardio };
  const primary = musclesOfAreas(e.primary);
  return { primary, secondary: musclesOfAreas(e.secondary).filter((m) => !primary.includes(m)), cardio };
}

/** What a kind of session works, or null when it depends on the session (gym, other). */
export function activityFocus(type: string): MuscleFocus | null {
  const spec = ACTIVITY_SPEC[type];
  return spec ? { ...parseSpec(spec), cardio: CARDIO_ACTIVITIES.has(type) } : null;
}

/**
 * One session's muscles: the areas the person ticked, drawn with the activity's main muscles bright and the rest of
 * those areas lighter. Without an activity pattern every muscle in a ticked area is bright.
 */
export function sessionFocus(areas: readonly Muscle[], type?: string | null): MuscleFocus {
  const all = musclesOfAreas(areas);
  const pattern = type ? activityFocus(type) : null;
  const cardio = areas.includes('cardio');
  if (!pattern) return { primary: all, secondary: [], cardio };
  const primary = all.filter((m) => pattern.primary.includes(m));
  // An area ticked that the activity doesn't usually work still shows fully: the person said they trained it.
  const extra = all.filter((m) => !pattern.primary.includes(m) && !pattern.secondary.includes(m) && !primary.some((p) => AREA_OF[p] === AREA_OF[m]));
  return { primary: [...primary, ...extra], secondary: all.filter((m) => !primary.includes(m) && !extra.includes(m)), cardio };
}

/** Which side of the body shows an exercise best: the one holding more of its main muscles. */
const BACK_SIDE = new Set<Anatomy>(['triceps', 'traps', 'lats', 'lowerBack', 'glutes', 'hamstrings', 'calves']);
export function bestView(focus: MuscleFocus): 'front' | 'back' {
  const back = focus.primary.filter((m) => BACK_SIDE.has(m)).length;
  return back > focus.primary.length - back ? 'back' : 'front';
}

export const exerciseSpecNames = () => Object.keys(EXERCISE_SPEC);
