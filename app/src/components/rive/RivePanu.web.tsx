import { useEffect, useState, type ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { Asset } from 'expo-asset';
import {
  Alignment, Fit, Layout, useRive, useViewModel, useViewModelInstance, useViewModelInstanceBoolean,
  useViewModelInstanceEnum, useViewModelInstanceTrigger,
} from '@rive-app/react-canvas';
import type { PandaMood } from '../Panda';
import { PANU_CONTRACT, PANU_RIV } from './source';

const src = PANU_RIV == null ? null : typeof PANU_RIV === 'string' ? PANU_RIV : Asset.fromModule(PANU_RIV).uri;
const layout = new Layout({ fit: Fit.Contain, alignment: Alignment.BottomCenter });

/** True when Panu should be the Rive character on this device. */
export const riveReady = src != null;

export type RivePanuProps = {
  mood: PandaMood; width: number; height: number; reduced: boolean;
  onTap?: () => void; a11y: object; fallback: ReactNode;
};

/** Panu from the Rive file on the web (canvas runtime), driven through the same view model as on phones. */
export function RivePanu({ mood, width, height, reduced, onTap, a11y, fallback }: RivePanuProps) {
  const [failed, setFailed] = useState(false);
  const { rive, RiveComponent } = useRive({
    src: src ?? undefined, stateMachines: PANU_CONTRACT.stateMachine, autoplay: true, layout, onLoadError: () => setFailed(true),
  });
  const vm = useViewModel(rive, { useDefault: true });
  const instance = useViewModelInstance(vm, { useDefault: true, rive });
  const { setValue: setMood } = useViewModelInstanceEnum(PANU_CONTRACT.mood, instance);
  const { setValue: setCalm } = useViewModelInstanceBoolean(PANU_CONTRACT.calm, instance);
  const { trigger } = useViewModelInstanceTrigger(PANU_CONTRACT.tap, instance);

  useEffect(() => { if (instance) setMood(mood); }, [instance, mood, setMood]);
  useEffect(() => { if (instance) setCalm(reduced); }, [instance, reduced, setCalm]);

  if (failed) return <>{fallback}</>;
  const view = <RiveComponent style={{ width, height, display: 'block' }} aria-hidden />;
  if (!onTap) return <View style={{ width, height }} {...a11y}>{view}</View>;
  return <Pressable onPress={() => { trigger(); onTap(); }} style={{ width, height, cursor: 'pointer' } as never} {...a11y}>{view}</Pressable>;
}
