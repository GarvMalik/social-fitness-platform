import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

/**
 * Re-encode a photo as a 1440 px JPEG. Re-encoding drops EXIF (including GPS), so location never leaves
 * the phone (privacy commitment), and keeps uploads small (bucket limit 5 MB).
 */
export async function preparePhoto(uri: string, width: number | undefined): Promise<string> {
  const ctx = ImageManipulator.manipulate(uri);
  if (!width || width > 1440) ctx.resize({ width: 1440 });
  const image = await ctx.renderAsync();
  const out = await image.saveAsync({ compress: 0.8, format: SaveFormat.JPEG });
  return out.uri;
}
