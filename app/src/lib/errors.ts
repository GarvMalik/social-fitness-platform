import { copy } from '@/copy/en';

type KnownCode = keyof typeof copy.errors;

/** Maps a Supabase/PostgREST error (our RPCs raise short codes like `invite_invalid`) to user-facing copy. */
export function errorMessage(error: unknown): string {
  const message = typeof error === 'object' && error && 'message' in error ? String((error as { message: unknown }).message) : '';
  if (/network|fetch failed|Failed to fetch/i.test(message)) return copy.errors.network;
  const code = message.trim() as KnownCode;
  if (code in copy.errors && typeof copy.errors[code] === 'string') return copy.errors[code] as string;
  return copy.errors.generic;
}
