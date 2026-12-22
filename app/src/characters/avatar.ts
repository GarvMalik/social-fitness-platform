import Avatar from './lib/avatar';
import { copy } from '@/copy/en';

/**
 * Avatar config as stored in profiles.avatar (docs/characters/AVATAR_CONFIGURATION_SCHEMA.json).
 * Part ids only, never an image. Unknown ids fall back to the default part when drawn.
 */
export type AvatarConfig = { schema: 'talkoot.avatar/1'; catalogue: string } & Partial<Record<PartKey, string>>;

export const PART_KEYS = [
  'face', 'skin', 'hair', 'hairColor', 'eyes', 'eyeColor', 'brows', 'nose', 'mouth', 'facialHair', 'details',
  'glasses', 'earItem', 'audio', 'headwear', 'headwearColor', 'outfit', 'outfitColor', 'outfitAccent', 'background',
] as const;
export type PartKey = (typeof PART_KEYS)[number];

const catalogue = Avatar.catalogue();
export const CATALOGUE_VERSION = catalogue.version;
const ID = /^[a-z]{1,6}-[a-z0-9]{1,16}$/;

/** Narrows untrusted data (e.g. another member's profile row) to a config, or null for initials. */
export function asAvatarConfig(value: unknown): AvatarConfig | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const v = value as Record<string, unknown>;
  if (v.schema !== 'talkoot.avatar/1') return null;
  const out: Record<string, string> = { schema: 'talkoot.avatar/1', catalogue: typeof v.catalogue === 'string' ? v.catalogue : CATALOGUE_VERSION };
  for (const k of PART_KEYS) if (typeof v[k] === 'string' && ID.test(v[k] as string)) out[k] = v[k] as string;
  return out as AvatarConfig;
}

/** The starting point in the builder: the catalogue default, as a storable config. */
export function defaultAvatar(): AvatarConfig {
  return pickParts(Avatar.DEFAULT);
}

/** A random, valid avatar (re-rolls combinations the rules forbid). */
export function randomAvatar(seed = Math.floor(Math.random() * 2147483646) + 1): AvatarConfig {
  for (let s = seed; ; s++) {
    const cfg = pickParts(Avatar.random(s));
    if (Avatar.resolve(cfg).valid) return cfg;
  }
}

function pickParts(src: Record<string, unknown>): AvatarConfig {
  const out: Record<string, string> = { schema: 'talkoot.avatar/1', catalogue: CATALOGUE_VERSION };
  for (const k of PART_KEYS) if (typeof src[k] === 'string') out[k] = src[k] as string;
  return out as AvatarConfig;
}

export function avatarSvg(cfg: AvatarConfig, size: number, expression?: string, zoom = false) {
  const xml = Avatar.svg(cfg, { size, expression });
  // Close-up: the head after the rig framing (translate 13,22 scale 0.89) sits around x 64-176, y 66-178.
  return zoom ? xml.replace('viewBox="0 0 240 240"', 'viewBox="62 64 116 116"') : xml;
}

export function checkAvatar(cfg: AvatarConfig) {
  return Avatar.resolve(cfg);
}

// ------------------------------------------------------------------ builder options

export type Option = { id: string; label: string; color?: string };
/** zoom: tiles show the face close up, for small parts (eyes, brows, nose…) that don't read on a whole-body thumbnail. */
export type Section = { key: PartKey; title: string; kind: 'shape' | 'swatch'; options: Option[]; zoom?: boolean; showIf?: (cfg: AvatarConfig) => boolean };

const P = catalogue.palettes;
const parts = (cat: string): Option[] => (catalogue.categories[cat] ?? []).map((p) => ({ id: p.id, label: p.label }));
const NAMES: Record<string, string> = {
  lake: 'Lake', rust: 'Rust', iris: 'Iris', moss: 'Moss', rose: 'Rose', sky: 'Sky', ochre: 'Ochre', slate: 'Slate',
  ink: 'Ink', oat: 'Oat', snow: 'Snow', cloudberry: 'Cloudberry', paper: 'Paper',
};
const named = (id: string) => NAMES[id.split('-')[1] ?? ''] ?? id;
const swatches = (list: { id: string; label?: string; v?: string; base?: string }[], label?: (id: string, i: number) => string): Option[] =>
  list.map((s, i) => ({ id: s.id, label: label ? label(s.id, i) : s.label ?? named(s.id), color: s.v ?? s.base }));

/** Builder tabs. No option asks for or implies gender, age or ability (CHARACTER_ACCESSIBILITY_SPEC.md). */
export const TABS: { title: string; sections: Section[] }[] = [
  { title: 'Face', sections: [
    { key: 'skin', title: 'Skin tone', kind: 'swatch', options: swatches(P.skin, (_, i) => `Tone ${i + 1}`) },
    { key: 'face', title: 'Face shape', kind: 'shape', options: parts('face') },
    { key: 'eyes', title: 'Eyes', kind: 'shape', options: parts('eyes'), zoom: true },
    { key: 'eyeColor', title: 'Eye colour', kind: 'swatch', options: swatches(P.eyeColor) },
    { key: 'brows', title: 'Brows', kind: 'shape', options: parts('brows'), zoom: true },
    { key: 'nose', title: 'Nose', kind: 'shape', options: parts('nose'), zoom: true },
    { key: 'mouth', title: 'Mouth', kind: 'shape', options: parts('mouth'), zoom: true },
    { key: 'details', title: 'Freckles and marks', kind: 'shape', options: parts('details'), zoom: true },
  ] },
  { title: 'Hair', sections: [
    { key: 'hair', title: 'Hair', kind: 'shape', options: parts('hair') },
    { key: 'hairColor', title: 'Hair colour', kind: 'swatch', options: swatches(P.hairColor) },
    { key: 'facialHair', title: 'Facial hair', kind: 'shape', options: parts('facialHair'), zoom: true },
  ] },
  { title: 'Extras', sections: [
    { key: 'headwear', title: 'Head', kind: 'shape', options: parts('headwear') },
    { key: 'headwearColor', title: 'Head colour', kind: 'swatch', options: swatches(P.clothing), showIf: (c) => !!c.headwear && c.headwear !== 'hw-none' },
    { key: 'glasses', title: 'Glasses', kind: 'shape', options: parts('glasses'), zoom: true },
    { key: 'earItem', title: 'Ears', kind: 'shape', options: parts('earItem'), zoom: true },
    { key: 'audio', title: 'Headphones', kind: 'shape', options: parts('audio') },
  ] },
  { title: 'Clothes', sections: [
    { key: 'outfit', title: 'Top', kind: 'shape', options: parts('outfit') },
    { key: 'outfitColor', title: 'Top colour', kind: 'swatch', options: swatches(P.clothing) },
    { key: 'outfitAccent', title: 'Accent colour', kind: 'swatch', options: swatches(P.clothing) },
    { key: 'background', title: 'Background', kind: 'swatch', options: swatches(P.background) },
  ] },
];

// User-facing wording for the catalogue's "forbid" rules (the catalogue notes are written for designers).
const REASONS: Record<string, string> = {
  'R-AU-001': 'Headphones don’t fit over a turban, so they’re off while the turban is on.',
  'R-HW-005': 'An afro doesn’t fit under a beanie or cap yet. Pick another hairstyle or head covering.',
};

/** Why an option can't be chosen with the rest of the config, or null if it can. */
export function blockedReason(cfg: AvatarConfig, key: PartKey, id: string): string | null {
  const r = Avatar.resolve({ ...cfg, [key]: id });
  if (r.valid) return null;
  const rule = r.errors[0]?.rule ?? '';
  return REASONS[rule] ?? copy.avatar.blocked;
}
