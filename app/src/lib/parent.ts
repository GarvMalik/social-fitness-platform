// Where "back" leads when there is no history to go back to (a refresh, a shared link, or a screen opened with
// replace). Pure, so it can be tested; lib/nav.ts does the navigating.

export type ParentHref = string | { pathname: string; params: Record<string, string> };

/** The logical parent of an (app) stack route, by its route name (for example 'group/[id]/members'). */
export function parentOf(route: string, params: Record<string, unknown> = {}): ParentHref {
  const name = route.replace(/\/index$/, '');
  const id = typeof params.id === 'string' ? params.id : null;
  if (name.startsWith('group/[id]/') && id) return { pathname: '/group/[id]', params: { id } };
  if (name === 'group/[id]' || name === 'discover') return '/groups';
  if (name.startsWith('settings/')) return '/you';
  if (name.startsWith('activity/')) return '/activity';
  return '/';
}
