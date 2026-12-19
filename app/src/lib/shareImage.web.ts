import { captureRef } from 'react-native-view-shot';
import { radius } from '@/theme';
import type { CardNode, SaveResult, ShareResult } from './shareImage';

// Web: the card is drawn to a canvas (react-native-view-shot uses html2canvas-pro), then shared with the Web Share
// API where the browser has it, or downloaded. Browsers without Web Share get no Share button at all.

export type { SaveResult, ShareResult };

const nav: (Navigator & { canShare?: (data: ShareData) => boolean }) | undefined = typeof navigator === 'undefined' ? undefined : navigator;
export const canShareImage = typeof nav?.share === 'function';
export const canSaveImage = typeof document !== 'undefined';
export const saveIsDownload = true;

const FILE = 'talkoot-check-in.png';

async function capture(view: CardNode): Promise<string> {
  const url = await captureRef(view as never, { format: 'png', quality: 1, result: 'data-uri' });
  return roundCorners(url, (view as unknown as HTMLElement).offsetWidth, radius.xl);
}

/** html2canvas paints the card's rounded corners white: cut them back out so the PNG has clear corners. */
async function roundCorners(url: string, cssWidth: number, r: number): Promise<string> {
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const i = new Image(); i.onload = () => resolve(i); i.onerror = reject; i.src = url;
    });
    const c = document.createElement('canvas');
    c.width = img.naturalWidth; c.height = img.naturalHeight;
    const ctx = c.getContext('2d');
    if (!ctx || typeof ctx.roundRect !== 'function') return url;
    ctx.beginPath();
    ctx.roundRect(0, 0, c.width, c.height, r * (img.naturalWidth / Math.max(1, cssWidth)));
    ctx.clip();
    ctx.drawImage(img, 0, 0);
    return c.toDataURL('image/png');
  } catch { return url; }
}

const isAbort = (e: unknown) => e instanceof Error && e.name === 'AbortError';

export async function shareCardImage(view: CardNode, text: string, title: string): Promise<ShareResult> {
  if (!nav?.share) throw new Error('Web Share is not available');
  let data: ShareData = { text, title };
  try {
    const blob = await (await fetch(await capture(view))).blob();
    const file = new File([blob], FILE, { type: 'image/png' });
    if (nav.canShare?.({ files: [file] })) data = { files: [file], text, title };
  } catch { /* the text alone is still worth sharing */ }
  try {
    await nav.share(data);
    return 'shared';
  } catch (e) {
    if (isAbort(e)) return 'cancelled';
    throw e;
  }
}

export async function saveCardImage(view: CardNode): Promise<SaveResult> {
  const url = await capture(view);
  const a = document.createElement('a');
  a.href = url;
  a.download = FILE;
  document.body.appendChild(a);
  a.click();
  a.remove();
  return 'downloaded';
}
