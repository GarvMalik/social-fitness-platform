# Character QA Report

| | |
|---|---|
| Run | 2026-12-19, catalogue 0.1.0, rig spike v0.1 |
| Scope | Automated rule and contrast checks over 1,000 random configs; visual review of the board; Rive build, inspect and capture checks |
| Not covered | On-device rendering, performance, screen readers on a device, user testing, representation review |

## 1. Results

### 1.1 Random-config run (`Avatar.random(seed)` × 1,000, deterministic seeds)

| Outcome | Before rim | After rim (CD-007) |
|---|---|---|
| Clean | 695 | **817** |
| Warning only | 289 | 167 (all R-QA-002) |
| Forbidden (blocked in the picker) | 16 (R-AU-001 × 9, R-HW-005 × 7) | 16 |

| Rule | Fired before | After |
|---|---|---|
| R-QA-001 face edge vs background | 152 | **0** |
| R-QA-002 hair vs background (< 1.15:1) | 168 | 168 *(open, see F2)* |

Rules that hid layers (expected behaviour): R-HW-001 hijab × 298 layer-hides, R-AU-002 headphones × 142, R-HW-002 turban × 118, R-HW-004 hat with top-volume hair × 37, R-CL-001 long hair hides hood × 33.

### 1.2 Rive rig

| Check | Result |
|---|---|
| `rive avatar-rig --verify` | 0 errors, 0 warnings |
| `rive inspect --summary` | `problems: []` |
| Slot switching by data (4 configurations) | Pass: captures a–d |
| Colour binding (skin, hair, outfit, background, rim) | Pass. Rim verified with a red test colour |
| Blink layer | Pass: frame 304 mid-blink (capture d) |
| Wave trigger | Pass: capture `wave` |
| Reduced-motion variant of the same trigger | Pass: capture `wave-reduced` (upright, no swing) |
| Build size | 9,847 bytes |

## 2. Findings

| # | Severity | Finding | Status |
|---|---|---|---|
| F1 | High (equity) | The lightest skin tones had no visible face edge on any background (1.01:1) | **Fixed**: skin rim for all tones (CD-007) |
| F2 | Medium | Light hair (platinum, white, blonde) on light background tints loses the head silhouette at 32 px | **Open**: options are a hair rim in the hair shade, or auto-suggesting a contrasting background. Decide in Phase 4 |
| F3 | Medium | The panda read as "white blob with arms" below 48 px before the shoulder band was added | **Fixed** |
| F4 | Medium | Buns, coily puffs and hats were cropped by the circle mask | **Fixed**: reframed (scale 0.89, lowered) |
| F5 | Low | Neck showed below the hijab | **Fixed** |
| F6 | Low | Box braids in light colours look busy at 24 px (texture lines) | Open: drop the texture lines below 40 px (LOD) |
| F7 | Low | The wave hand in the rig is small and stubby | Open: redraw in Phase 4 |
| F8 | Info | Ears in the Rive rig have no rim yet (prototype ears do) | Open: add in the next rig revision |
| F9 | Process | Hijab, turban and textured-hair art have not been reviewed by people who wear them | Open: recruit reviewers before beta |
| F10 | High | Drawing faults seen in the app (2026-12-21): lopsided locs and braids, a jaw kink on every face, a round blob for the hood, a knit band wider than the body, features hard to see on deep skin tones, a mostly hidden hearing aid | **Fixed** in catalogue 0.1.1 (ids unchanged). The Rive rig still uses the 0.1.0 drawings |

## 3. Visual QA process

Run for every catalogue change, before the version bump:

1. **Automated:** 1,000 seeded random configs through `resolve()`. Zero crashes; forbidden rate tracked; every `warn` reviewed.
2. **Fixtures:** the named edge cases on the board (hijab + long hair, turban + beard, beanie + afro, headphones + hearing aid, lightest skin on paper, darkest skin with black hair…). Every new part adds a fixture with its riskiest neighbour.
3. **Sizes:** check at 240, 64, 32 and 24 px on light and dark surfaces.
4. **Rig parity:** render the same fixtures through the Rive rig (`--screenshot --data=…`) and compare them side by side with the SVG renderer.
5. **Motion:** capture idle mid-cycle, the blink frame and every one-shot at 50%, with and without `reducedMotion`.
6. **Sign-off:** the designer reviews the grid; record the results here.
