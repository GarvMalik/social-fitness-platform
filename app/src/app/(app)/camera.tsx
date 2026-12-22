import { useRef, useState } from 'react';
import { closeModal } from '@/lib/nav';
import { Image, Linking, Platform, Pressable, StyleSheet, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from '@/components/Text';
import { Button, IconButton } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { draft } from '@/lib/checkInDraft';
import { preparePhoto } from '@/lib/photo';
import { tap } from '@/lib/haptics';
import { copy } from '@/copy/en';
import { photo, radius, space, useTheme } from '@/theme';

const t = copy.camera;

/**
 * Full-screen camera (after Instagram and Snapchat): big shutter in the thumb zone, flip on the right,
 * library on the left, double-tap the preview to flip. Shows the shot before it is used.
 */
export default function Camera() {
  const insets = useSafeAreaInsets();
  const { color } = useTheme();
  const [permission, requestPermission] = useCameraPermissions();
  const cam = useRef<CameraView>(null);
  const [facing, setFacing] = useState<'back' | 'front'>('back');
  const [flash, setFlash] = useState<'off' | 'on'>('off');
  const [ready, setReady] = useState(false);
  const [shot, setShot] = useState<{ uri: string; width?: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const lastTap = useRef(0);

  const close = closeModal;
  const flip = () => { tap(); setFacing((f) => (f === 'back' ? 'front' : 'back')); };

  const take = async () => {
    if (!cam.current || !ready) return;
    tap();
    try {
      const pic = await cam.current.takePictureAsync({ quality: 0.9, exif: false });
      if (pic) setShot({ uri: pic.uri, width: pic.width });
    } catch { setFailed(true); }
  };

  const pick = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 1, exif: false, allowsEditing: Platform.OS !== 'web', aspect: [4, 5] });
    if (!res.canceled && res.assets[0]) setShot({ uri: res.assets[0].uri, width: res.assets[0].width });
  };

  const use = async () => {
    if (!shot) return;
    setBusy(true);
    try { draft.set({ photoUri: await preparePhoto(shot.uri, shot.width) }); } catch { draft.set({ photoUri: shot.uri }); }
    setBusy(false);
    closeModal();
  };

  const bottom = { paddingBottom: insets.bottom + space[4] };

  if (shot) {
    return (
      <View style={styles.root}>
        <Image source={{ uri: shot.uri }} style={StyleSheet.absoluteFill} resizeMode="cover" accessibilityLabel="Photo preview" />
        <View style={[styles.top, { paddingTop: insets.top + space[2] }]}>
          <IconButton icon="x" label={t.retake} tone="onPhoto" onPress={() => setShot(null)} />
        </View>
        <View style={[styles.previewBar, bottom]}>
          <Button label={t.retake} variant="secondary" icon="rotate-ccw" onPress={() => setShot(null)} style={{ flex: 1 }} />
          <Button label={t.use} icon="send" onPress={use} loading={busy} style={{ flex: 1 }} />
        </View>
      </View>
    );
  }

  if (!permission) return <View style={styles.root} />;

  if (!permission.granted || failed) {
    const denied = permission.status === 'denied' && !permission.canAskAgain;
    return (
      <View style={[styles.root, styles.center, { paddingTop: insets.top, paddingHorizontal: space[6] }, bottom]}>
        <View style={[styles.top, { paddingTop: insets.top + space[2] }]}>
          <IconButton icon="x" label={t.close} tone="onPhoto" onPress={close} />
        </View>
        <View style={[styles.permIcon, { backgroundColor: color.accent }]}><Icon name="camera" size={36} color="onAccent" /></View>
        <Text variant="title2" align="center" style={styles.white}>{failed ? t.unavailable : t.permissionTitle}</Text>
        <Text align="center" style={styles.dim}>{denied ? t.denied : t.permissionBody}</Text>
        <View style={{ alignSelf: 'stretch', gap: space[2], marginTop: space[4] }}>
          {!failed ? (denied && Platform.OS !== 'web'
            ? <Button label={t.openSettings} icon="settings" onPress={() => Linking.openSettings()} />
            : <Button label={t.allow} icon="camera" onPress={requestPermission} />) : null}
          <Button label={t.library} icon="image" variant="secondary" onPress={pick} />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <Pressable
        style={StyleSheet.absoluteFill} accessible={false}
        onPress={() => { const now = Date.now(); if (now - lastTap.current < 300) flip(); lastTap.current = now; }}
      >
        <CameraView
          ref={cam} style={StyleSheet.absoluteFill} facing={facing} flash={flash} mirror={facing === 'front'}
          onCameraReady={() => setReady(true)} onMountError={() => setFailed(true)} accessibilityLabel={t.title}
        />
      </Pressable>
      <View style={[styles.top, { paddingTop: insets.top + space[2] }]}>
        <IconButton icon="x" label={t.close} tone="onPhoto" onPress={close} />
        {facing === 'back' ? <IconButton icon={flash === 'on' ? 'zap' : 'zap-off'} label={`${t.flash}: ${flash}`} tone="onPhoto" onPress={() => setFlash((f) => (f === 'on' ? 'off' : 'on'))} /> : <View />}
      </View>
      <View style={[styles.controls, bottom]}>
        <Pressable accessibilityRole="button" accessibilityLabel={t.library} onPress={pick} style={styles.side}>
          <View style={styles.libraryBox}><Icon name="image" size={24} color={photo.ink} /></View>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel={t.shutter} onPress={take} disabled={!ready}
          style={({ pressed }) => [styles.shutter, pressed && { transform: [{ scale: 0.92 }] }, !ready && { opacity: 0.5 }]}>
          <View style={styles.shutterInner} />
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel={t.flip} onPress={flip} style={styles.side}>
          <View style={styles.flipBox}><Icon name="refresh-cw" size={24} color={photo.ink} /></View>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: photo.black },
  center: { alignItems: 'center', justifyContent: 'center', gap: space[3] },
  white: { color: photo.ink },
  dim: { color: photo.inkDim },
  top: { position: 'absolute', top: 0, left: 0, right: 0, flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: space[3] },
  controls: { position: 'absolute', left: 0, right: 0, bottom: 0, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', paddingTop: space[4] },
  side: { width: 64, height: 64, alignItems: 'center', justifyContent: 'center' },
  libraryBox: { width: 48, height: 48, borderRadius: radius.md, borderWidth: 2, borderColor: photo.ink, alignItems: 'center', justifyContent: 'center', backgroundColor: photo.scrimSoft },
  flipBox: { width: 48, height: 48, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center', backgroundColor: photo.scrimSoft },
  shutter: { width: 84, height: 84, borderRadius: radius.full, borderWidth: 5, borderColor: photo.ink, alignItems: 'center', justifyContent: 'center' },
  shutterInner: { width: 66, height: 66, borderRadius: radius.full, backgroundColor: photo.ink },
  previewBar: { position: 'absolute', left: 0, right: 0, bottom: 0, flexDirection: 'row', gap: space[3], paddingHorizontal: space[4], paddingTop: space[4], backgroundColor: photo.scrimSoft },
  permIcon: { width: 80, height: 80, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center', marginBottom: space[2] },
});
