import { useEffect, type ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import type { PandaMood } from '../Panda';
import { PANU_CONTRACT, PANU_RIV } from './source';

type RiveModule = typeof import('@rive-app/react-native');

// The native Rive runtime is not inside Expo Go, so only load it in a development or store build.
let Rive: RiveModule | null = null;
if (PANU_RIV != null && Constants.executionEnvironment !== ExecutionEnvironment.StoreClient) {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    Rive = require('@rive-app/react-native') as RiveModule;
  } catch {
    Rive = null;
  }
}

/** True when Panu should be the Rive character on this device. */
export const riveReady = Rive != null;

export type RivePanuProps = {
  mood: PandaMood; width: number; height: number; reduced: boolean;
  onTap?: () => void; a11y: object; fallback: ReactNode;
};

/** Panu from the Rive file, driven through its view model (docs/product/RIVE.md). Falls back to the drawn Panu. */
export function RivePanu({ mood, width, height, reduced, onTap, a11y, fallback }: RivePanuProps) {
  const R = Rive!;
  const { riveFile, error } = R.useRiveFile(PANU_RIV ?? undefined);
  const { instance } = R.useViewModelInstance(riveFile, { async: true });
  const moodProp = R.useRiveEnum(PANU_CONTRACT.mood, instance);
  const calmProp = R.useRiveBoolean(PANU_CONTRACT.calm, instance);
  const { trigger } = R.useRiveTrigger(PANU_CONTRACT.tap, instance);
  const setMood = moodProp.setValue;
  const setCalm = calmProp.setValue;

  useEffect(() => { if (instance) setMood(mood); }, [instance, mood, setMood]);
  useEffect(() => { if (instance) setCalm(reduced); }, [instance, reduced, setCalm]);

  if (error) return <>{fallback}</>;
  const view = riveFile && instance
    ? <R.RiveView file={riveFile} stateMachineName={PANU_CONTRACT.stateMachine} dataBind={instance} fit={R.Fit.Contain} autoPlay style={{ width, height }} />
    : <View style={{ width, height }} />;
  if (!onTap) return <View style={{ width, height }} {...a11y}>{view}</View>;
  return <Pressable onPress={() => { trigger(); onTap(); }} style={{ width, height }} {...a11y}>{view}</Pressable>;
}
