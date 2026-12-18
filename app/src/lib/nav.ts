import { router, type Href } from 'expo-router';

/** Close the current modal, or go home when it was opened directly (for example from a link). */
export function closeModal() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

/** Leave every open modal and show `href` on top of the tabs. Safe when there is nothing to dismiss. */
export function leaveModalsTo(href: Href) {
  if (router.canDismiss()) router.dismissAll();
  router.push(href);
}
