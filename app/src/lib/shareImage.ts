import type { ComponentRef } from 'react';
import { Share, type View } from 'react-native';
import { captureRef, releaseCapture } from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import { Asset, requestPermissionsAsync } from 'expo-media-library';

// Turning the share card into an image on iOS and Android. The web version is shareImage.web.ts.

/** Whether this platform can open a share sheet, and save an image. */
export const canShareImage = true;
export const canSaveImage = true;
export const saveIsDownload = false;

/** The card's root view, as a ref gives it. */
export type CardNode = ComponentRef<typeof View>;

export type ShareResult = 'shared' | 'cancelled';
export type SaveResult = 'saved' | 'downloaded' | 'denied';

const capture = (view: CardNode) => captureRef(view, { format: 'png', quality: 1, result: 'tmpfile' });

/** Opens the system share sheet with the card image; falls back to sharing the text when files can't be shared. */
export async function shareCardImage(view: CardNode, text: string, title: string): Promise<ShareResult> {
  if (!(await Sharing.isAvailableAsync())) {
    const r = await Share.share({ message: text, title });
    return r.action === Share.dismissedAction ? 'cancelled' : 'shared';
  }
  const uri = await capture(view);
  try {
    await Sharing.shareAsync(uri, { mimeType: 'image/png', UTI: 'public.png', dialogTitle: title });
    return 'shared';
  } finally { releaseCapture(uri); }
}

/** Saves the card to the photo library. Asks for add-only access, and only at the moment the person taps Save. */
export async function saveCardImage(view: CardNode): Promise<SaveResult> {
  const perm = await requestPermissionsAsync(true, ['photo']);
  if (!perm.granted) return 'denied';
  const uri = await capture(view);
  try {
    await Asset.create(uri);
    return 'saved';
  } finally { releaseCapture(uri); }
}
