# Mobile Animation Performance

| | |
|---|---|
| Status | **Assessment v0.1 (2026-12-19). No on-device measurement yet.** Every number marked [Assumption] is a target to verify, not a result |
| Covers | First assignment item 9 |

## 1. What is known

| Item | Value | Basis |
|---|---|---|
| Rive spike `.riv` size | **9,847 bytes** (5 slots, 15 variants, 8 colour binds, 6 animations, 3 layers) | **[Fact]** `rive` build output |
| Runtime | `@rive-app/react-native` (Nitro); renders natively, not in JS; has a `frameRate` prop to cap rendering; `useViewModelInstance(..., { async: true })` avoids blocking the JS thread | **[Fact]** Rive RN docs |
| Pause/offscreen API | Not described in the RN docs. `autoPlay` exists; the docs also mention `playIfNeeded()` as a temporary workaround | **[Fact]**, gap noted |
| Static renderer cost | An SVG avatar is ~60–120 path elements | **[Fact]** prototype output |

## 2. Principles applied

1. **Static by default.** Lists, feeds and leaderboards render SVG (react-native-svg) or cached PNGs. **No `RiveView` inside a `FlatList` row.**
2. **One live `RiveView` per screen** (the group celebration is the exception: one artboard holding several members is preferred over 5 views; to prototype in Phase 5).
3. **Pause off-screen.** Unmount or set `autoPlay=false` when the view leaves the viewport, the screen loses focus (`useIsFocused`) or the app goes to the background (`AppState`).
4. **Load lazily.** The avatar `.riv` loads on first use, not at app start; the panda `.riv` loads only on onboarding and recap screens.
5. **Reuse.** One `RiveFile` for the session; many view-model instances.
6. **Cap frame rate.** 30 fps for avatars ≤ 96 pt; 60 fps for the panda's hero moments.
7. **Never block input.** Animations sit in `pointerEvents="none"` layers; one-shots never delay navigation.
8. **Reduced motion = cheaper.** The still states render one frame and stop.

## 3. Targets *[Assumption, to verify in Phase 5]*

| Metric | Target | Device class |
|---|---|---|
| Scroll in a 50-member list with static avatars | 60 fps, no dropped frames attributable to avatars | iPhone 11 / Pixel 6a |
| Profile with 1 idling avatar | UI thread ≥ 58 fps; added CPU ≤ 5% | iPhone 11 / Samsung A-series (2023) |
| Group celebration (5 avatars + panda) | ≥ 55 fps over 1.5 s | Same |
| First avatar render (cold, `.riv` bundled) | ≤ 150 ms to first frame | Low-end Android |
| Memory per live `RiveView` | ≤ 15 MB | All |
| Production avatar `.riv` | ≤ 150 KB (bust rig), lazy full-body rig ≤ 250 KB | — |
| Static PNG thumbnail | ≤ 8 KB WebP at 128 px | — |

## 4. Benchmark plan (Phase 5)

1. Development build on 1 low-end Android, 1 mid Android and 1 older iPhone.
2. Scenes: (a) 50-row list, static SVG; (b) the same list with Rive in every row (the anti-pattern, to quantify it); (c) profile idle for 5 min; (d) group celebration.
3. Measure: Android `adb shell dumpsys gfxinfo` frame stats + Perfetto; iOS Instruments (Time Profiler, Core Animation FPS, Energy Log); React Native perf monitor for JS FPS.
4. Battery: 30 min of the profile idle vs the static profile, screen at fixed brightness; report the delta.
5. Record the results in `CHARACTER_QA_REPORT.md`, then set final targets.

## 5. Risks

| Risk | Mitigation |
|---|---|
| The production `.riv` grows past budget as the catalogue grows | Split the bust and full-body rigs; nested-artboard parts; deliver seasonal items as runtime images |
| The Rive RN runtime is pre-1.0 and its API changes | Wrap it in one `CharacterView` component; static SVG is always available as a fallback |
| No web runtime confirmation | Static SVG on web |
