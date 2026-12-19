# Animation Library, Motion Guidelines and Trigger Spec

| | |
|---|---|
| Status | **Proposal v0.1 (2026-12-19).** 3 motions built in the Rive spike (idle, blink, wave + reduced wave); the rest are a production plan |
| Covers | First assignment item 7, plus the brief's `MOTION_GUIDELINES.md` and `ANIMATION_TRIGGER_SPEC.md` in v0.1 form (they split out in Phase 5) |
| Machine-readable | [`ANIMATION_MANIFEST.json`](ANIMATION_MANIFEST.json) |

---

## 1. Catalogue: from 20 suggestions to 16 motions

The brief's 20 concepts were merged where they would look alike at avatar size or serve the same moment.

| Merge | Why |
|---|---|
| Smile + Laughing → **expression states** (not motions) | Expressions are rig states that any motion can use |
| Small victory dance + Excited jumping → **Celebrate (big)** | Indistinguishable at 64 px; one strong motion is better |
| Achievement pose + Victory pose → **Proud pose** | Same moment |
| Thinking + Focused → kept apart | Thinking is for the panda's guidance; focused is for "getting ready" |
| High-five + Group celebration → **Group celebrate** | High-five needs two characters in sync, which only happens in the group moment |

| # | Id | Name | Who | Kind | Duration | Built in spike | Priority |
|---|---|---|---|---|---|---|---|
| 1 | `idle-calm` | Calm idle (breathe + blink) | both | loop | 4.2 s / 5.3 s | **Yes** | P0 |
| 2 | `idle-bouncy` | Bouncy idle | avatar | loop | 2.8 s | — | P1 (user choice) |
| 3 | `idle-still` | Still idle (blink only) | avatar | loop | 5.3 s | partial | P0 (user choice) |
| 4 | `greet-wave` | Friendly wave | both | one-shot | 1.2 s | **Yes** (+ reduced) | P0 |
| 5 | `nod` | Encouraging nod | both | one-shot | 0.8 s | — | P0 |
| 6 | `thumbs-up` | Thumbs up | avatar | one-shot | 0.9 s | — (prototype in CSS) | P0 |
| 7 | `clap` | Happy clap | both | one-shot | 1.0 s | — | P1 |
| 8 | `celebrate-small` | Small celebration (hop) | both | one-shot | 0.9 s | — (prototype in CSS) | P0 |
| 9 | `celebrate-big` | Big celebration (arms up, bounce) | both | one-shot | 1.2 s | — | P1 |
| 10 | `proud` | Proud pose | both | one-shot → hold | 1.0 s | — | P1 |
| 11 | `group-celebrate` | Group celebration (members in sequence) | avatars + panda | orchestrated | ≤ 1.5 s | — | P1 |
| 12 | `think` | Thinking (chin, eyes up) | panda | one-shot → hold | 0.8 s | — | P1 |
| 13 | `ready` | Getting ready / focused (shoulder roll) | both | one-shot | 1.0 s | — | P2 |
| 14 | `stretch` | Stretch (arms overhead) | both | one-shot | 1.2 s | — | P2 |
| 15 | `rest` | Resting (eyes closed, slow breath) | both | loop | 6 s | — | P1 |
| 16 | `surprised` | Surprised reaction | both | one-shot | 0.5 s | — | P2 |

**Expression states** (rig state, combinable with any motion): neutral, smile, laugh, surprised, focused, thinking, resting, wink. There are deliberately **no** sad, tired or disappointed states.

## 2. User-selectable motion

- **Onboarding:** none. The avatar uses `idle-calm` and `celebrate-small`. No motion choices before the user has seen their group.
- **Profile editor › Motion:** three choices, each previewed on the user's own avatar:
  - *Idle style:* Calm · Bouncy · Still
  - *Celebration:* Small hop · Big cheer · Proud pose
  - *Motion:* Follow system (default) · Reduced
- **[Recommendation]** Do not expose all 16 motions as choices. Personality comes from idle and celebration style; the rest are contextual.
- **[Hypothesis H-CH1]** Choosing an idle style increases "my avatar feels like me". Test in the beta (survey item) before adding more choices.

## 3. Trigger spec

Rule: **a motion plays only when something happened that the user can name.** Nothing plays at random.

| Trigger id | Event | Who animates | Motion | Where | Frequency cap |
|---|---|---|---|---|---|
| `profile.open` | User opens their own profile | own avatar | selected idle | Profile | Loops while visible |
| `invite.accepted` | A friend joins your group (shown once to existing members) | the new member's avatar | `greet-wave` | Group home, top of the list | Once per new member per viewer |
| `checkin.saved` | You log a session | your avatar (in the confirmation sheet) | `thumbs-up` | Check-in sheet | Every check-in; ≤ 0.9 s, never blocks the next tap |
| `commitment.met` | You meet your weekly commitment | your avatar | the user's selected celebration | Week summary | Once per week |
| `encouragement.sent` | You send a reaction or a "nudge" | your avatar (small) | `nod` | Inline | ≤ 1 per 10 s |
| `group.strongWeek` | Everyone met their commitment this week | all member avatars, in sequence | `group-celebrate` | Group home | Once per week per viewer |
| `season.completed` | Season ends | the panda (with the group's woven scarf) + avatars | `celebrate-big` + `proud` | Season recap | Once per season |
| `onboarding.step` | First run | the panda | `greet-wave`, `think` | Onboarding | Once |
| `member.returned` | A member checks in after ≥ 2 quiet weeks | their avatar | `greet-wave` | Group home | Once per return; **no** comment on the absence |

**Never triggers:** missed weeks, rank changes, a leaderboard position, someone else's higher score, app open, or idle time.

## 4. Motion principles

Shared by the panda and all avatars, so a motion feels the same on any appearance. Values build on `DESIGN_TOKENS.json › motion`.

| Property | Rule |
|---|---|
| Timing | Character one-shots last 0.5–1.2 s (`duration.celebrate` = 1.2 s is the ceiling). Orchestrated group moments last ≤ 1.5 s in total. Loops last ≥ 2.8 s, so they never feel busy |
| Easing | `easing.standard (0.2, 0, 0, 1)` for entrances and settles; symmetric in-out `(0.42, 0, 0.58, 1)` for loops; never linear on a body part |
| Amplitude | Idle ≤ 2 px on a 240 grid (< 1% of height); gesture rotation ≤ 32°; jumps ≤ 10 px. Calm, not cartoon |
| Anticipation | A small opposite move of ≥ 80 ms before big motions (the wave dips first) |
| Follow-through | Hair and scarf lag the head by 2–4 frames (Phase 5, needs bones) |
| Loops | Seamless; the idle and the blink run on separate layers with co-prime periods (4.2 s / 5.3 s), so the pairing doesn't repeat visibly |
| Transitions | 150 ms blend (`duration.fast`) between states; one-shots return to idle at 100% exit time |
| Expression changes | Hold the mouth and eye shapes; swap on a blink or with a 100 ms cross-fade, never a pop mid-gaze |
| Stagger | Group celebrations stagger members by 80 ms, capped at 5 animated avatars. The others get a static expression change |
| Frame rate | Authored at 60 fps; small avatars may render at 30 fps (`frameRate` prop) |

## 5. Reduced motion

Required for every motion, and authored, not just "turned off" (built for the wave in the spike):

| Motion | Reduced alternative |
|---|---|
| Idle loops | Still pose; no blink |
| Wave, thumbs up, clap | Hand/pose fades in (150 ms), holds, fades out. No swinging |
| Celebrations, group moments | Expression changes to *laugh* with a 150 ms cross-fade, plus text ("Strong week, together") |
| Panda season moment | Static *proud* pose + the woven scarf + text |

The rig's `reducedMotion` boolean is set from the OS (`AccessibilityInfo.isReduceMotionEnabled` on React Native) OR'd with the user's profile choice. The user cannot turn motion **on** against an OS reduce-motion setting.
