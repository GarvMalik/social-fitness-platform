/**
 * Where Panu's Rive file lives. While this is null the app draws Panu in code (components/Panda.tsx); once
 * assets/rive/panu.riv exists, point this at it and every Panda on every screen switches to the Rive character:
 *
 *   export const PANU_RIV: RiveSource = require('../../../assets/rive/panu.riv');
 *
 * A https URL also works (handy for trying a file from the Rive editor before it is committed).
 * What the file must contain is described in docs/product/RIVE.md.
 */
export type RiveSource = number | string | null;

// Built from design/rive/panu with `rive . --publish` (see docs/product/RIVE.md). Metro bundles assets via require.
// eslint-disable-next-line @typescript-eslint/no-require-imports
export const PANU_RIV: RiveSource = require('../../../assets/rive/panu.riv');

/** Names the Rive file has to use (docs/product/RIVE.md). The artboard is the file's default. */
export const PANU_CONTRACT = {
  /** the state machine to run; named explicitly because the web runtime otherwise plays the first timeline */
  stateMachine: 'Panu',
  /** enum view-model property: idle | happy | wave | cheer | proud | lift | run | zen | sleep | think */
  mood: 'mood',
  /** trigger view-model property: fired when someone taps Panu (giggle) */
  tap: 'tap',
  /** boolean view-model property: true when the person asked for reduced motion (keep Panu still) */
  calm: 'calm',
} as const;
