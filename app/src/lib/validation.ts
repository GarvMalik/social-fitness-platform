// Pure input helpers (no React Native imports, so node:test can run them directly).
export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
export const normaliseInviteCode = (v: string) => v.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
/** Server-issued codes never contain 0, O, 1 or I (see create_invite). */
export const isInviteCode = (v: string) => /^[A-HJ-NP-Z2-9]{8}$/.test(v);
export const isDisplayName = (v: string) => v.trim().length >= 1 && v.trim().length <= 40;
export const isGroupName = (v: string) => v.trim().length >= 1 && v.trim().length <= 50;
