import { memo } from 'react';
import { SvgXml } from 'react-native-svg';

/**
 * Draws generator output. The generators write browser-ready SVG; the title and ARIA attributes are
 * stripped because the surrounding View owns accessibility in React Native.
 */
export const CharacterSvg = memo(function CharacterSvg({ xml, size }: { xml: string; size: number }) {
  const clean = xml.replace(/<title>[\s\S]*?<\/title>/, '').replace(/ (role|aria-label|class|data-layer)="[^"]*"/g, '');
  return <SvgXml xml={clean} width={size} height={size} />;
});
