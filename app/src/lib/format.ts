// Pure formatting helpers (no React Native imports, so node:test can run them).
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** "Just now", "12 min ago", "3 h ago", "Yesterday", "Tue", "4 Dec". */
export function relativeTime(iso: string, now: Date = new Date()): string {
  const t = new Date(iso);
  const diff = (now.getTime() - t.getTime()) / 60_000;
  if (diff < 1) return 'Just now';
  if (diff < 60) return `${Math.floor(diff)} min ago`;
  const sameDay = t.toDateString() === now.toDateString();
  if (sameDay) return `${Math.floor(diff / 60)} h ago`;
  const y = new Date(now); y.setDate(now.getDate() - 1);
  if (t.toDateString() === y.toDateString()) return 'Yesterday';
  if (diff < 6 * 24 * 60) return DAYS[t.getDay()]!;
  return `${t.getDate()} ${MONTHS[t.getMonth()]}`;
}

/** "Tue 16 Dec, 18:00" */
export function dateTime(iso: string): string {
  const t = new Date(iso);
  return `${DAYS[t.getDay()]} ${t.getDate()} ${MONTHS[t.getMonth()]}, ${String(t.getHours()).padStart(2, '0')}:${String(t.getMinutes()).padStart(2, '0')}`;
}

/** "16 Dec" or "16 Dec 2025" when not this year. */
export function shortDate(iso: string, now: Date = new Date()): string {
  const t = new Date(iso.length === 10 ? `${iso}T12:00:00` : iso);
  return `${t.getDate()} ${MONTHS[t.getMonth()]}${t.getFullYear() === now.getFullYear() ? '' : ` ${t.getFullYear()}`}`;
}

/** "December 2026" */
export function monthYear(iso: string): string {
  const t = new Date(iso);
  return t.toLocaleString('en-GB', { month: 'long', year: 'numeric' });
}
