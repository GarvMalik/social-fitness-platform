// Types for the generated panda generator (lib/panda.js).
export type PandaExpression = 'neutral' | 'happy' | 'excited' | 'thoughtful' | 'supportive' | 'surprised' | 'resting';
declare const Panda: {
  svg(direction: 'pebble' | 'line' | 'felt', expression: PandaExpression, opts?: { size?: number; stage?: string | false; title?: string }): string;
};
export default Panda;
