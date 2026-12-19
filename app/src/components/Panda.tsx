import { useEffect, useMemo, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, View } from 'react-native';
import { features } from '@/lib/features';
import { pandaSvg, type PandaExpression } from '@/characters/panda';
import { CharacterSvg } from '@/characters/CharacterSvg';

type Props = { expression?: PandaExpression; size?: number; label?: string };

/**
 * The mascot. Decorative unless a label is given (the text next to it carries the meaning).
 * Breathes slowly; holds still when the system asks for reduced motion.
 */
export function Panda({ expression = 'neutral', size = 120, label }: Props) {
  // Always the light stage: the panda's black markings disappear on a dark disc (checked in dark mode).
  const xml = useMemo(() => pandaSvg(expression, size), [expression, size]);
  const [breathe] = useState(() => new Animated.Value(0));
  const [reduced, setReduced] = useState(true);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduced);
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced);
    return () => sub.remove();
  }, []);

  useEffect(() => {
    if (reduced) { breathe.setValue(0); return; }
    const half = { duration: 2100, easing: Easing.inOut(Easing.sin), useNativeDriver: true };
    const loop = Animated.loop(Animated.sequence([Animated.timing(breathe, { ...half, toValue: 1 }), Animated.timing(breathe, { ...half, toValue: 0 })]));
    loop.start();
    return () => loop.stop();
  }, [reduced, breathe]);

  if (!features.characters) return null;
  const translateY = breathe.interpolate({ inputRange: [0, 1], outputRange: [0, -size * 0.012] });
  return (
    <View
      accessible={!!label} accessibilityRole={label ? 'image' : undefined} accessibilityLabel={label}
      importantForAccessibility={label ? 'yes' : 'no-hide-descendants'} accessibilityElementsHidden={!label}
      style={{ width: size, height: size, alignSelf: 'center' }}
    >
      <Animated.View style={{ transform: [{ translateY }] }}>
        <CharacterSvg xml={xml} size={size} />
      </Animated.View>
    </View>
  );
}
