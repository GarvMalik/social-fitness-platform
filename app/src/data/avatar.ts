/**
 * Character avatars (docs/product/RIVE.md, D-028). Everyone can build a small character instead of an initial:
 * skin, hair, glasses, facial hair, a hat (Finnish pipo and a Panu panda hat included), top colour, expression
 * and background. Stored as a tiny JSON object on the profile; the database checks the same rules (cleanAvatar).
 */

export const SKINS = ['#FFDCC8', '#F7C9A4', '#E5A97C', '#C98A5C', '#93603F', '#5F3C28'] as const;
export const HAIR_COLORS = ['#2B2A33', '#5B3B27', '#9C5B2C', '#D7A343', '#EBD7A6', '#B9462E', '#8E98A6', '#7C5CE0'] as const;
export const TOPS = ['#1DB3A6', '#FFC53D', '#3D7BE8', '#F0605D', '#9B6BE8', '#58B947', '#F27FB2', '#3B4250'] as const;
export const BACKGROUNDS = ['#DDEFEF', '#FCE4D4', '#E7E2F8', '#DDF0E2', '#F8DDE9', '#DCE7F8', '#F7ECC9', '#E4E8EC'] as const;

export const HAIR = ['none', 'buzz', 'short', 'spiky', 'curly', 'bun', 'long', 'bob'] as const;
export const GLASSES = ['none', 'round', 'sun'] as const;
export const FACIAL = ['none', 'stubble', 'mustache', 'beard'] as const;
export const HATS = ['none', 'pipo', 'cap', 'band', 'panda'] as const;
export const EXPRESSIONS = ['smile', 'grin', 'cool'] as const;

export type Hair = (typeof HAIR)[number];
export type Glasses = (typeof GLASSES)[number];
export type Facial = (typeof FACIAL)[number];
export type Hat = (typeof HATS)[number];
export type Expression = (typeof EXPRESSIONS)[number];

export type AvatarSpec = {
  skin: number; hair: Hair; hairColor: number; glasses: Glasses; facial: Facial; hat: Hat; top: number; expr: Expression; bg: number;
};

export const DEFAULT_AVATAR: AvatarSpec = { skin: 1, hair: 'short', hairColor: 1, glasses: 'none', facial: 'none', hat: 'none', top: 0, expr: 'smile', bg: 0 };

const isIndex = (v: unknown, n: number): v is number => typeof v === 'number' && Number.isInteger(v) && v >= 0 && v < n;
const isOneOf = <T extends string>(v: unknown, list: readonly T[]): v is T => typeof v === 'string' && (list as readonly string[]).includes(v);

/** Accepts only a complete, known avatar (same rules as public.set_avatar). Anything else is null. */
export function cleanAvatar(x: unknown): AvatarSpec | null {
  if (!x || typeof x !== 'object') return null;
  const a = x as Record<string, unknown>;
  if (!isIndex(a.skin, SKINS.length) || !isIndex(a.hairColor, HAIR_COLORS.length) || !isIndex(a.top, TOPS.length) || !isIndex(a.bg, BACKGROUNDS.length)) return null;
  if (!isOneOf(a.hair, HAIR) || !isOneOf(a.glasses, GLASSES) || !isOneOf(a.facial, FACIAL) || !isOneOf(a.hat, HATS) || !isOneOf(a.expr, EXPRESSIONS)) return null;
  return { skin: a.skin, hair: a.hair, hairColor: a.hairColor, glasses: a.glasses, facial: a.facial, hat: a.hat, top: a.top, expr: a.expr, bg: a.bg };
}

/** "Surprise me": a random but sensible character (hats and glasses less often than not). */
export function randomAvatar(rand: () => number = Math.random): AvatarSpec {
  const pick = <T,>(list: readonly T[]) => list[Math.floor(rand() * list.length)]!;
  const idx = (n: number) => Math.floor(rand() * n);
  return {
    skin: idx(SKINS.length), hair: pick(HAIR), hairColor: idx(HAIR_COLORS.length),
    glasses: rand() < 0.65 ? 'none' : pick(GLASSES.slice(1)), facial: rand() < 0.7 ? 'none' : pick(FACIAL.slice(1)),
    hat: rand() < 0.55 ? 'none' : pick(HATS.slice(1)), top: idx(TOPS.length), expr: pick(EXPRESSIONS), bg: idx(BACKGROUNDS.length),
  };
}

/** A deterministic starter character from a name, so new people already look like someone. */
export function seededAvatar(seed: string): AvatarSpec {
  let h = 2166136261;
  for (const ch of seed) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  const rand = () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 10000) / 10000; };
  return randomAvatar(rand);
}
