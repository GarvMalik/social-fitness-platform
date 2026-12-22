# Panu in Rive

Panu, the Talkoot panda, can be a hand-animated [Rive](https://rive.app) character. Duolingo's characters are built this way. The app is already wired for it: once a `.riv` file exists, every Panu on every screen switches to it. Until then, and in Expo Go (which can't load Rive), the app shows the code-drawn Panu from `app/src/components/Panda.tsx`.

## How the app uses the file

| Piece | Where |
| --- | --- |
| Which file to load | `app/src/components/rive/source.ts`, `PANU_RIV` (`null` means the code-drawn Panu) |
| Phones (iOS, Android) | `@rive-app/react-native`, `components/rive/RivePanu.tsx`; needs a development build |
| Web | `@rive-app/react-canvas`, `components/rive/RivePanu.web.tsx` |
| Bundling `.riv` files | `app/metro.config.js` adds the `riv` asset extension |

If the file fails to load, the app shows the code-drawn Panu, so a bad file never leaves an empty space.

## What the `.riv` file must contain

- **One artboard**, the default artboard, about 120 × 140 (portrait). Panu stands on the bottom edge.
- **A default state machine** on that artboard. Rive's React Native runtime 0.5+ plays nothing without one.
- **A default view model** bound to the artboard, with a default instance and these properties:

| Property | Type | Values and meaning |
| --- | --- | --- |
| `mood` | enum | `idle`, `happy`, `wave`, `cheer`, `proud`, `lift`, `run`, `zen`, `sleep`, `think` |
| `tap` | trigger | Someone tapped Panu: a quick giggle, then back to the mood |
| `calm` | boolean | `true` when the person asked for reduced motion: hold a still pose, no loops |

The names are fixed in `PANU_CONTRACT` in `source.ts`. Change both together.

### Moods

| Mood | Where it shows | Body language |
| --- | --- | --- |
| `idle` | default | breathing, random blinks, an occasional head tilt |
| `happy` | goal on track | little hops |
| `wave` | sign-in, empty groups, chat | waves hello, leaning into it |
| `cheer` | strong week, check-in done | big jump with both arms up, sparkles |
| `proud` | weekly goal met | chest out, slow bounce |
| `lift` | gym check-ins | dumbbell curls, determined brows |
| `run` | run, walk, cycle, sport | running in place |
| `zen` | yoga | eyes closed, arms rise and fall with the breath |
| `sleep` | rest week | slow breathing, Zzz |
| `think` | errors, discovery, nothing here yet | looks up, head tilt, side smile |

### Character rules

The full rules are in the header comment of `Panda.tsx`.

- Rounded shapes, no black outlines, and one shading tone per colour.
- Big round eyes with catch-lights. Mouths lean to one side.
- The outfit is an amber headband with ties and a teal tank top with an amber star.
- Panu never looks sad or angry, never guilt-trips, and does nothing scary.
- Stay clear of Duolingo's own signature features: no eye mask, no feather brows, no wing shapes.

## Making the file

**The current build** lives in `design/rive/panu/`, a Rive CLI project (install from rive.app/cli). `art/panu.rml` holds the whole thing:

- **The art**: converted from `art/panu.svg` with `rive svg`.
- **The rig**: pivot nodes at the head, arms, ears, ties, eyes, feet and shadow.
- **The `Panu` view model**: `mood` enum, `tap` trigger and `calm` boolean.
- **A four-layer state machine**:
  - Pose: face and resting arms.
  - Motion: one loop per mood, or a still pose when calm.
  - Blink: off when calm.
  - Giggle: plays on `tap`.

```bash
cd design/rive/panu
rive . --verify                      # compile check
rive . --screenshot --advance=1      # render a frame to build/panu.png
rive .                               # live preview window
rive login && rive push              # send it to your Rive account to open in the Editor
```

Edit the `.rml` by hand or in the Editor (then `rive pull`); never generate it with a script.

**Draw** in Illustrator (Adobe Creative Cloud) or directly in Rive:

- Keep every body part on its own named layer: `body`, `head`, `ear_l`, `ear_r`, `arm_l`, `arm_r`, `foot_l`, `foot_r`, `eyes`, `lids`, `brows`, `mouth_*`, `headband`, `ties`.
- Export SVG and import it into Rive (drag the SVG onto the canvas). The layers become groups you can rig.

**Rig and animate** in the Rive editor:

- Add bones for the arms, head and ties.
- Make one timeline per mood, plus a blink timeline on its own layer.
- Build a state machine that switches on `mood`, plays the giggle on `tap`, and goes still when `calm` is true.

**Let Claude help.** With the Rive desktop app open, Claude Code connects to the editor's MCP server at `http://127.0.0.1:9791/mcp`. It was added with:

```bash
claude mcp add --transport http -s user rive http://127.0.0.1:9791/mcp
```

Through it, Claude can create artboards, shapes, bones, state machines and the view model in the open file.

**Ship:**

1. Run `rive . --publish` in `design/rive/panu` and copy `build/panu.riv` to `app/assets/rive/panu.riv` (on the free Rive plan the file plays a short "RIVE" splash each time it loads; a paid plan removes it).
2. In `source.ts`, set `PANU_RIV = require('../../../assets/rive/panu.riv')`.
3. Check every mood on **Settings → Meet Panu**.

Licensing: if you start from a Rive Community file, it is CC BY. Credit the creator in the app's credits screen and in this file.

## Phones need a development build

Rive's React Native runtime has native code, and Expo Go only includes the modules it ships with. On phones, use a development build:

- **Android** (free): `npx eas-cli@latest build --profile development --platform android`, using the `development` profile in `app/eas.json`. Install the APK, then run `npx expo start` and open the app.
- **iOS**: needs either Xcode on a Mac, for `npx expo run:ios` on the simulator, or an Apple Developer account, for an EAS build on a real iPhone.

Web works without any build.
