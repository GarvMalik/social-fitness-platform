import { router, type Href } from 'expo-router';
import { parentOf } from './parent';

/** Close the current modal, or go to `fallback` (home by default) when it was opened directly, for example from a link. */
export function closeModal(fallback: Href = '/') {
  if (router.canGoBack()) router.back();
  else router.replace(fallback);
}

/** Leave every open modal and show `href` on top of the tabs. Safe when there is nothing to dismiss. */
export function leaveModalsTo(href: Href) {
  if (router.canDismiss()) router.dismissAll();
  router.push(href);
}

/** Back when there is history; otherwise the screen's logical parent (see lib/parent.ts). Never a dead end. */
export function goBack(name: string, params: Record<string, unknown> = {}) {
  if (router.canGoBack()) router.back();
  else router.replace(parentOf(name, params) as Href);
}
