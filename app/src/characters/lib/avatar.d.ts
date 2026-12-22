// Types for the generated avatar generator (lib/avatar.js).
export type Part = { id: string; category: string; label: string; tags?: string[] };
export type Swatch = { id: string; label?: string; v?: string; base?: string; shade?: string };
export type Rule = { id: string; type: 'hide' | 'clip' | 'forbid' | 'warn'; note: string };
export type Resolved = {
  config: Record<string, unknown>;
  hidden: Record<string, string>;
  errors: { rule: string; note: string }[];
  warnings: { rule: string; note: string }[];
  valid: boolean;
};
export type SvgOptions = {
  size?: number; expression?: string; gesture?: 'wave' | 'thumb' | 'cheer'; style?: 'pebble' | 'line' | 'minimal'; label?: string;
};
declare const Avatar: {
  svg(config: object, opts?: SvgOptions): string;
  resolve(config: object): Resolved;
  random(seed: number): Record<string, string>;
  catalogue(): {
    version: string;
    categories: Record<string, Part[]>;
    palettes: { skin: Swatch[]; hairColor: Swatch[]; eyeColor: Swatch[]; clothing: Swatch[]; background: Swatch[] };
    rules: Rule[];
  };
  DEFAULT: Record<string, unknown>;
  EXPRESSIONS: string[];
};
export default Avatar;
