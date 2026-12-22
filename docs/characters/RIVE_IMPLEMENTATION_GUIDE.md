# Rive Implementation Guide and Shared-Rig Feasibility Study

| | |
|---|---|
| Status | **Spike complete (2026-12-19).** The shared-rig approach is proven in a rendered build; on-device performance is **not** measured yet |
| Covers | First assignment item 6 |
| Source | [`characters/rive/avatar-rig/`](../../characters/rive/avatar-rig/) (`avatar.rml`, `rive.yaml`, `captures/`) · part pipeline [`characters/rive/tools/export-parts.mjs`](../../characters/rive/tools/export-parts.mjs) |
| Tools | `rive 1.15.0` CLI (signed in). The Rive MCP server was configured but refused connections; the CLI is Rive's agent workflow and was enough |

---

## 1. Question

Can **one** Rive file animate **every** user's avatar, with appearance supplied as data, so that we never author an animation per user and the animation library stays shared?

## 2. Answer: yes, with one design rule

**[Fact, verified by build and render]** One artboard with:

- **Part slots as `Solo`s**, with `activeComponentId` (propertyKey 296) data-bound to a view-model **number**: the number selects the slot's child by 0-based index. Verified: `hair=1` showed the second child, and `--data=hair=0` switched it at runtime (spike 1, scratch project).
- **Every colour data-bound** (`SolidColor.colorValue`, key 37) to a view-model **colour**: skin, skin shade, skin rim, hair, hair shade, outfit, outfit shade, background.
- **Animations keyed on shared nodes** (`Head`, `Torso`, `Eyes`, `Hand`), not on parts, so the same idle, blink and wave play for every appearance.
- **A trigger** (`wave`) and a **boolean** (`reducedMotion`) drive a 3-layer state machine.

The design rule that makes this work is the **shared cranium** ([AVATAR_SYSTEM.md §1](AVATAR_SYSTEM.md#1-architecture-in-one-picture)): hair, hats and glasses never need a per-face variant, so slots stay independent.

### Evidence (real frames from `rive <dir> --screenshot`)

| Capture | Data | Shows |
|---|---|---|
| `captures/a.png` | default instance | oval face, long hair, lake top |
| `captures/b.png` | `face=2 hairFront=1 hairBack=1 facialHair=1`, darker skin, rust top | square face, crop, beard |
| `captures/c.png` | `face=1 hairFront=0 hairBack=2 headwear=1`, light skin | beanie; the front hair is hidden by the **app's** rule, not by the rig |
| `captures/d.png` | `hairFront=3 hairBack=3`, deep skin, advanced 304 frames | afro; the frame lands mid-blink (eyes squashed): blink layer running |
| `captures/wave.png` | `wave` fired at 10 frames, captured 24 frames later | hand raised and rotated mid-swing |
| `captures/wave-reduced.png` | same, with `reducedMotion=true` | hand shown upright and static: the same meaning with no swing |

`rive inspect` reports `problems: []`. **Build size: 9,847 bytes** for 5 slots, 15 part variants (including a 25-circle afro), 8 colour bindings, 6 animations and 3 layers.

## 3. Rig structure

```
Artboard "Avatar" (240×240, viewModel Avatar, stateMachine Avatar)
└─ Node Rig (translate 13,22 · scale 0.89: headroom framing)
   ├─ Node Hand            ← gestures (opacity 0 at rest; pivot at the wrist)
   ├─ Node Head            ← idle bob; later: tilt, nod
   │  ├─ Solo Headwear     [None, Beanie]               ← headwear
   │  ├─ Solo Hair front   [None, Crop, Long, Afro, Bun] ← hairFront
   │  ├─ Brows, Node Eyes (blink pivot), Mouth, Nose
   │  ├─ Solo Facial hair  [None, Short beard]          ← facialHair
   │  ├─ Solo Face         [Oval, Round, Square] + rim  ← face
   │  └─ Ears
   ├─ Node Torso           ← idle bob (half amplitude)
   │  ├─ Outfit · Neck
   └─ Solo Hair back       [None, None, Long, Afro, Bun] ← hairBack
Background ellipse (bound colour)
```

**View model `Avatar`:** colours `skin, skinShade, skinRim, hair, hairShade, outfit, outfitShade, background`; numbers `face, hairFront, hairBack, facialHair, headwear`; boolean `reducedMotion`; trigger `wave`.

**State machine `Avatar`:**

| Layer | States | Behaviour |
|---|---|---|
| Ambient | Idle ⇄ Still | Breathing loop (4.2 s, head −1.6 px, torso −0.8 px, ease in-out); `reducedMotion=true` → Still (150 ms blend) |
| Blink | Blink ⇄ Eyes open | 133 ms blink every 5.3 s; off under reduced motion |
| Gesture | Rest → Wave / Wave (reduced) → Rest | The `wave` trigger picks the full or the reduced variant from `reducedMotion`; exit at 100% |

## 4. How the app drives it (React Native)

Verified against the official docs for `@rive-app/react-native` (Nitro-based runtime; React Native ≥ 0.78, Expo SDK ≥ 53, iOS 15.1+, Android SDK 24+). The project is on RN 0.88 and SDK 58, so it is compatible. **[Assumption]** It needs a development build, not Expo Go (native module; the docs don't say).

```tsx
// Sketch only. Not implemented in app/ yet (Phase 5).
const file = useRiveFile(require('@/assets/characters/avatar.v1.riv'));
const { instance } = useViewModelInstance(file, { async: true, onInit: (vmi) => applyResolved(vmi, resolve(config)) });
const { trigger: wave } = useRiveTrigger(instance, 'wave');
// colours: useRiveColor(instance,'skin').setValue('#E2B287FF'); numbers: useRiveNumber(instance,'hairFront').setValue(2)
<RiveView file={file} dataBind={instance} autoPlay={isVisible && !isOffscreen} frameRate={30} style={{ width: 96, height: 96 }} />
```

API names come from the Rive React Native docs (`useRiveFile`, `useViewModelInstance`, `useRiveNumber`, `useRiveColor`, `useRiveBoolean`, `useRiveTrigger`, `RiveView` props `file`, `dataBind`, `autoPlay`, `frameRate`). Recheck them when Phase 5 starts, because the runtime is pre-1.0.

**[Open]** The Rive React Native docs make no statement about react-native-web, and the project uses web as a dev preview. Plan: on web, render the static SVG avatar (always available) until web support is confirmed.

## 5. Production workflow

1. **Art:** draw each part as vector source on the shared 240-unit grid (head-top y=48, eye line y=110). Export one SVG per part.
2. **Import:** `node characters/rive/tools/export-parts.mjs` runs `rive svg` for each part, writing **reference** RML to `characters/rive/parts/rml/` (outside the project folder, because every `.rml` in a project compiles into one document).
3. **Assemble:** add the part as a new child of its `Solo` in `avatar.rml`, **by hand**, and bind its paint colours. The rig is hand-maintained source; ids must stay stable. The v0.1 assembly was a one-time script, and must not be re-run.
4. **Check:** `rive characters/rive/avatar-rig --verify` + `rive inspect … --summary` (expect `problems: []`) + capture the QA set (`--screenshot` with `--data=` per fixture).
5. **Polish in the editor:** `rive push` uploads to the Rive account for manual rigging (bones, mesh deformation of hair). `rive pull` brings it back. Agree who owns the file before a push; a pull overwrites local edits.
6. **Ship:** `rive <dir> --publish` writes the signed `.riv` (needed for any scripted file). The app bundles `avatar.v{major}.riv` (see [ASSET_VERSIONING.md](ASSET_VERSIONING.md)).

## 6. Limits and risks found

| # | Finding | Impact | Mitigation |
|---|---|---|---|
| R1 | Shades are not derived inside the rig; the app passes every shade (hairShade, skinRim…) | More view-model properties (~12) | Shades come from the catalogue palette entries, so there's no runtime maths in the app. Alternatively, a Rive converter later |
| R2 | One file holds **all** variants of every slot. Production catalogue (~120 parts) estimated at 60–120 KB `.riv` **[Assumption, extrapolated from 9.8 KB / 15 parts with heavy afro]** | Startup memory and download | Split by framing (bust rig vs full-body celebration rig), lazy-load the full-body rig, and measure in Phase 5 |
| R3 | Rigid nodes only in v0.1. Long hair and hoods don't follow head tilt | Stiffness in big motions | Phase 5: bones + skinning on hair back and torso (supported: `Bone`, `Skin`, `Tendon`, verified in the docs, not yet built) |
| R4 | Slot index = child order. Reordering children silently changes everyone's avatar | **Breaking** | Append-only children; retired parts stay as hidden children until the next major `.riv`; the catalogue maps id → index (ASSET_VERSIONING §3) |
| R5 | `rive svg` turns strokes into stroked paths with a fixed width | Strokes don't scale with deformation | Prefer filled shapes for parts that deform |
| R6 | The headless capture renders at @1x only | Retina sharpness unverified | Check in a device build |
| R7 | **On-device CPU, GPU, memory and battery not measured** | Unknown | Phase 5 benchmark plan in [MOBILE_ANIMATION_PERFORMANCE.md](MOBILE_ANIMATION_PERFORMANCE.md) |

## 7. Alternatives considered

| Option | Verdict |
|---|---|
| One Rive file per user | Rejected: the brief forbids it, and it can't scale |
| One Rive artboard per part, nested (`NestedArtboard` / `ViewModelPropertyArtboard`) | Viable for large catalogues: parts load as separate components. More moving parts; revisit if R2 measures badly |
| Runtime-assigned images (`ViewModelPropertyAssetImage` + `RiveImages.loadFromURLAsync`) | Good for **seasonal cosmetics** delivered without an app update, but raster images lose vector crispness and colour binding. Use only for limited-time items |
| Pure SVG + Reanimated (no Rive) | Viable fallback: our static renderer already exists. Loses designer-editable motion and state machines; CPU cost in JS. Kept as the reduced-motion and web path |
| Lottie for characters | Rejected for characters: no data-bound part swapping. Keep Lottie for decorative effects (confetti) |

## 8. Panda rig (next)

The panda is a separate, fixed-appearance file (`panda.v1.riv`). It needs no slots, so it can use richer rigging (bones on the arms, mesh on the body) and more expressions. Same state-machine conventions: `reducedMotion` boolean, one trigger per moment, an `Ambient` layer that idles and a `Moment` layer for one-shots. Built in Phase 5 after CD-003.
