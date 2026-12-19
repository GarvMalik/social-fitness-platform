import Panda, { type PandaExpression } from './lib/panda';

export type { PandaExpression };

/** The mascot in the recommended direction (CD-003: A · Pebble). */
export function pandaSvg(expression: PandaExpression, size: number) {
  return Panda.svg('pebble', expression, { size });
}
