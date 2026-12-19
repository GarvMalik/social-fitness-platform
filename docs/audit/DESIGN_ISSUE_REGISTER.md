# Design issue register

Audit round 1 · 2026-12-19 · audit-only, no design or code was changed. Findings use IDs from `DESIGN_ISSUE_REGISTER.md`.

Status after fix round 1 (2026-12-19): see the Status column. Resolved items were re-checked in the web build at 320×640 light.

| ID | Severity | Category | Location | One line | Status |
|---|---|---|---|---|---|
| DA-001 | High | Avatar | `app/src/components/CharacterAvatar.tsx`, `app/src/data/avatar.ts` | Avatar builder is built on branch `claude/character-systems-motion-design-16abf6` but not merged; this branch shows initials only | Fixed 2026-12-19 (live migration 20261219175122 applied) |
| DA-002 | High | Mobile UX | Home `(tabs)/index.tsx` | At 320×640 the primary "Check in" button is below the fold | Resolved |
| DA-003 | High | Handoff | Repository | No Figma source, component specs or state specs to audit or build against | Open — needs decision on source of truth |
| DA-004 | Medium | Mobile UX | Check-in `check-in.tsx` | At 320×640 the Track card and photo step are below the fold; panda greeting takes the top | Resolved |
| DA-005 | Medium | Visual | Groups `(tabs)/groups.tsx` | Role badge clipped, season subtitle truncated at 320 | Resolved |
| DA-006 | Medium | Accessibility | `FeedCard.tsx:203` | Reaction buttons 36 px tall, below iOS 44 pt / Android 48 dp | Resolved |
| DA-007 | Medium | Accessibility | tokens `notYet`, `track`, `divider` | Non-text contrast 1.22–1.43:1 for state-bearing shapes | Resolved |
| DA-008 | Medium | Design system | 24 literal radii, 69 hex literals in 7 files | Values outside the token scale | Resolved (illustration and share palettes documented, not moved) |
| DA-009 | Medium | Mascot | 10 routes | Panda appears on every step of the check-in flow | Resolved |
| DA-010 | Medium | Animation | `components/rive/source.ts:15` | Rive Panda disabled; no avatar rig; motion audit partly blocked | Open — needs Rive licensing decision |
| DA-011 | Low | Design system | `track/index.tsx`, `workout/index.tsx`, `FeedCard.tsx`, `ShareCard.tsx` | Raw font sizes outside the type scale | Resolved |
| DA-012 | Low | UX | `FeedCard.tsx` | Activity and duration shown twice in each post | Resolved |
| DA-013 | Observation | Accessibility | `lib/motion.ts` | Reduced motion is coded but untested with the OS setting | Open — device test |

---

### DA-001 · High · Avatar
**Location:** `app/src/components/CharacterAvatar.tsx`, `app/src/data/avatar.ts`.
**Evidence:** `grep -rn "CharacterAvatar\|AvatarSpec\|data/avatar" app/src` returns only those two files. Profile (`/you`), feed, chat and group screens render `Avatar` (a coloured initial). Screenshot: You tab at 320 px shows "G" in a circle.
**Correction (2026-12-19):** Round 1 only searched this branch and wrongly said there is no builder. Branch `claude/character-systems-motion-design-16abf6` (commits `eb5441f`, `25ce625`) has the full system: builder screen `app/src/app/(app)/avatar.tsx` (tabs, preview, Surprise me, contrast warnings, accessible description), renderer `app/src/characters/`, `Avatar.tsx` drawing the saved avatar, entry points on its home screen, catalogue and schema in `characters/manifests/` and `docs/characters/`, Rive rig spike, migration `20261219000000_avatars.sql` (`profiles.avatar` + `set_avatar`) with tests.
**Problem:** That branch split off at slice 1 and was never merged here. On this branch `CharacterAvatar.tsx` and `data/avatar.ts` are an older, unused set of parts, and the avatars migration is not applied to the live database (`profiles.avatar` does not exist).
**Impact:** A core identity feature in the brief does not exist for users. Nothing in Part VI can be verified in use.
**Recommendation:** Port the character branch's avatar system onto this branch (a plain merge conflicts in 13 files, because this branch moved to tabs and rewrote home, groups, auth and copy). Retire the unused `CharacterAvatar.tsx`/`data/avatar.ts`. Apply the avatars migration once approved. Then audit the builder in use; still check for a mobility-aid option and head coverings.
**Acceptance:** A new user can build, preview, undo, reset and save an avatar, and it shows on every surface that shows the initial today.
**Fix (2026-12-19):** Ported by hand. Builder at `/avatar` (opened from the You tab), renderer in `app/src/characters/`, `Avatar` draws a saved avatar wherever it showed an initial (feed, comments, chat, members, week, group cards, stacks, Home) and keeps the week ring and badge. `api.setAvatar` in live and demo; live reads fall back to initials until migration `20261219175122_avatars.sql` is applied. Old `CharacterAvatar.tsx` and `data/avatar.ts` removed. Checked at 375 and 320 px in demo: build, Surprise me, Hair tab, save, shows on You and group cards. DB tests 37/37 (4 avatar tests). Not yet checked: mobility-aid option, head coverings beyond turban/beanie, VoiceOver on the builder.

### DA-002 · High · Mobile UX
**Location:** Home, card "Your part this week".
**Evidence:** Browser, 320×640, light: the heading "2 more sessions and your part is done" wraps to 4 lines at `display` size; the card's "Check in" button is off-screen. The centre tab "+" is the only visible way to act.
**Problem:** The screen's primary action is hidden on small phones (iPhone SE 1st gen, small Android). With larger system text (heading multiplier up to 1.5×) it falls further.
**Impact:** First-time users on small screens see status but not the action.
**Recommendation:** Step the heading down one size below 360 px width, or put the button above the ring.
**Acceptance:** At 320×640 and at 1.3× text, "Check in" is visible without scrolling.

### DA-003 · High · Handoff
**Evidence:** No `figma.com` reference in `docs/` or `app/src`. Design sources are `docs/design/DESIGN_DIRECTION.md` and `docs/design/DESIGN_TOKENS.json`, synced to `app/src/theme/tokens.json` and checked by `tokens.test.ts`.
**Problem:** Components, variants and states exist only as code. There is no component spec for pressed, disabled, loading or error states.
**Impact:** Audit of states depends on running the app; designers cannot work in parallel; changes cannot be reviewed before build.
**Recommendation:** Either declare code the source of truth (and document each component's states in `docs/design/`), or build a Figma library from the code.
**Acceptance:** Every component in `app/src/components` has a documented list of states and token references.

### DA-004 · Medium · Mobile UX
**Evidence:** `/check-in` at 320×640: panda + "Let's go!" uses the top ~110 px; a 9-tile grid follows; the "Track your run" card is below the fold.
**Problem:** The new tracking choice is not discoverable without scrolling, and the mascot message carries no information.
**Recommendation:** Drop the greeting on this screen or make it a one-line hint; show the Track card directly under the selected tile.
**Acceptance:** At 320×640, after choosing Run, the Track card is visible.

### DA-005 · Medium · Visual
**Evidence:** `/groups` at 320 px: "Admin" badge cut at the right edge; "Team points · Week 3 of …" truncated.
**Recommendation:** Wrap the footer row or move the role badge into the subtitle.
**Acceptance:** No clipped text at 320 px.

### DA-006 · Medium · Accessibility (motor)
**Evidence:** DOM measurement on `/activity`: all reaction buttons 44–48 × 36 px, 8 px apart (`FeedCard.tsx:203`, `minHeight: 36`).
**Problem:** Passes WCAG 2.2 2.5.8 (24 px) but misses Apple HIG 44 pt and Material 48 dp, which the design direction commits to (`minTouchTarget` token is 44).
**Recommendation:** `minHeight: minTouchTarget`, or add vertical `hitSlop` of 4.
**Acceptance:** Every reaction target ≥ 44×44 pt.

### DA-007 · Medium · Accessibility (contrast)
**Evidence:** Computed from tokens: `notYet`/surface 1.34 (light) 1.25 (dark); `track`/bg 1.22 / 1.40; `divider`/surface 1.43 / 1.38. Untrained body-map muscles use `divider`; unfinished progress uses `track`/`notYet`.
**Problem:** WCAG 1.4.11 asks 3:1 for graphics needed to understand state. Mitigated where text labels exist (SeasonPath and Weave have full accessibility labels), not mitigated visually.
**Recommendation:** Give "not yet" shapes a 3:1 outline (`borderStrong` is 3.95 / 3.35) or pair them with a pattern.
**Acceptance:** Every state-bearing shape is 3:1 against its background, or its state is also in visible text.

### DA-008 · Medium · Design system
**Evidence:** 24 distinct literal `borderRadius` values (2–64) against the 5-step scale `radius.sm/md/lg/xl/full`; hex literals: ShareCard 33, CharacterAvatar 16, Panda 12, camera 7, FeedCard 2, Button 1, `(app)/_layout` 1; `rgba(` in 5 files.
**Problem:** Many are illustration colours (Panda, avatar) or the share card's fixed print palette, which is reasonable but undocumented. UI radii like 14, 18, 26, 33 are drift.
**Recommendation:** Add an `illustration` and `share` palette to the tokens; map UI radii to the scale or add a documented step.
**Acceptance:** No literal colours or radii in UI components outside documented palettes.

### DA-009 · Medium · Mascot placement
**Evidence:** Panda renders on: sign-in, Home, check-in, track start, track finish, workout finish, check-in done, discover, You (list row), Panu settings.
**Problem:** A user who checks in sees the panda on 3–4 consecutive screens. The brief asks for an "occasional companion".
**Recommendation:** Keep it where it reacts to something (Home status, check-in done, empty states); remove it from check-in, track start and track/workout finish, or show a small inline version.
**Acceptance:** At most one panda per flow step sequence, each with a reason.

### DA-010 · Medium · Animation
**Evidence:** `components/rive/source.ts:15` `PANU_RIV = null` (the free Rive runtime showed a splash); `assets/rive/panu.riv` exists but is unused; the drawn SVG Panda animates with RN Animated.
**Problem:** The intended Rive state machine is not in the product; human avatars have no animation at all. Part VII cannot be fully performed.
**Recommendation:** Decide on Rive licensing or commit to the SVG system and document its moods and timings.
**Acceptance:** One documented animation source, with triggers and a static fallback per mood.

### DA-011 · Low · Design system
Raw `fontSize` 64 and 88 (live timers), 18, 16, 15 outside the type scale. Add a `timer` type token.

### DA-012 · Low · UX
Feed post header reads "Walk · 40 min · Yesterday" and the block below repeats "Walk / 40 min". Show time only once; use the block for distance, muscles or photo.

### DA-013 · Observation
`useReducedMotion` (`lib/motion.ts`) is used by Panda, Mascot, Feedback, FeedCard, ShareCard, WorkoutParts and check-in-done. Not tested with the OS setting on a device.

---

## Fix round 1 (2026-12-19)
| ID | What changed | Verified |
|---|---|---|
| DA-002 | Home hero uses `title1` and a 72 pt ring below 360 pt width; the action sits above the group link; Panu is 56 pt on small phones (`(tabs)/index.tsx`) | 320×640: "Check in" fully visible above the tab bar |
| DA-004 | Check-in greeting removed; activity grid always 3 columns (`check-in.tsx`) | 320×640: after choosing Walk, "Track your walk" is visible |
| DA-005 | Group card footer wraps; subtitle may use 2 lines (`(tabs)/groups.tsx`) | 320 px: role badge and "Week 3 of 6 · 3 of 4 strong weeks" shown in full |
| DA-006 | Reaction pills `minHeight`/`minWidth` = `minTouchTarget` (`FeedCard.tsx`) | `/activity`: 74 buttons, 0 under 44 px |
| DA-007 | Partly trained muscles get a full-accent edge (≥ 4.3:1 against untrained); progress fills end in a `borderStrong` edge (`BodyMap.tsx`, `Progress.tsx`). Values are also in text | Token arithmetic; visual check on Groups/Home |
| DA-008 | 36 literal radii mapped to `radius.*` (circles → `full`); radii ≤ 4 kept as fine detail; new token group `color.photo` replaces literal colours on camera, photo chips, on-photo buttons and the progress shine. Panda, avatar and share-card colours stay as illustration palettes in their files | `grep` shows no literal colours in UI components outside those three |
| DA-009 | Panda removed from check-in, track start, track finish and workout finish (information kept as text) | Visual |
| DA-011 | New `timer` type token for the live clock; workout set inputs use `headline` | tsc, visual |
| DA-012 | A post without a photo shows only the time in its header | `/activity` |

Tokens v1.2.0 (`docs/design/DESIGN_TOKENS.json`): added `color.photo`, `type.timer`. Rationale: both were needed by existing screens and had been hard-coded.

Still open: DA-003 (Figma vs code as the source of truth), DA-010 (Rive licence or stay with SVG), DA-013 (device test with reduced motion). Not re-tested: VoiceOver, TalkBack, Dynamic Type, real devices.
