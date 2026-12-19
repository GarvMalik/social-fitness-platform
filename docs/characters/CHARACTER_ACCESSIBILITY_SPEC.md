# Character Accessibility Spec

| | |
|---|---|
| Status | **Proposal v0.1 (2026-12-19)** |
| Covers | First assignment item 10 |
| Baseline | WCAG 2.2 AA, Apple HIG accessibility, Android accessibility guidance, and the project's commitments in [DESIGN_DIRECTION §9](../design/DESIGN_DIRECTION.md#9-accessibility-commitments-built-into-components-not-audited-at-the-end) |

## 1. Motion

| Requirement | Implementation | WCAG reference |
|---|---|---|
| Respect the OS reduce-motion setting | `AccessibilityInfo.isReduceMotionEnabled()` + change listener → the rig's `reducedMotion=true`. The user can add Reduced in the profile, but can't override the OS | 2.3.3 Animation from Interactions (AAA, adopted as good practice) |
| Every motion has an authored reduced variant that keeps its meaning | See the [reduced-motion table](ANIMATION_LIBRARY.md#5-reduced-motion); proven for the wave in the Rive spike | — |
| Pause, stop or hide | Loops only run on one's own profile; one-shots ≤ 1.2 s; any celebration can be dismissed with a tap | 2.2.2 Pause, Stop, Hide |
| No flashing | No element flashes more than 3 times a second; celebrations use movement, not strobing; confetti (Lottie, later) has no luminance flashes | 2.3.1 Three Flashes |
| Never block input | Animation layers have `pointerEvents="none"` | — |

## 2. Screen readers

| Character use | Role | Label |
|---|---|---|
| Avatar next to a visible name (lists, feed, leaderboard) | Hidden (`accessible={false}`, `importantForAccessibility="no-hide-descendants"`), as in today's `Avatar.tsx` | — (the name is read) |
| Avatar standing alone (profile header) | `image` | "Sara's avatar". No description of skin, hair or body: appearance is not announced unless the user opts in to a self-written description **[Open]** |
| Avatar preview in the builder | `image`, live region on change | "Your avatar preview. Hair: Afro." Only the changed part is announced |
| The panda | Decorative, except where it is the only visual on a moment screen | "Celebration illustration" |
| Animated events | The event text is announced (`announceForAccessibility`), never the motion | "Leila joined the group" |

## 3. Visual

- **Contrast:** avatars are decorative (the name is always present), so WCAG 1.4.11 doesn't strictly apply. The project still enforces a **face-edge contrast of ≥ 1.4:1 for every skin tone on every background** (rule R-QA-001, met with the skin rim CD-007; minimum measured 1.66:1).
- **Not by colour alone:** group status ("Not yet", "✓ 3 of 3") is always text next to the avatar, never an avatar tint or animation.
- **Dark mode:** the panda's white fur and the avatar background tints are checked on `color.dark.surface`. Avatar tints for dark mode are **[Open]** (CD-006 follow-up).
- **Scaling:** character sizes are in pt and scale with layout, not with Dynamic Type; the text next to them must reflow at the largest text size without being covered.

## 4. The avatar builder

- Every picker is a native control with a label, its value and a position ("Hair, Afro, 6 of 14").
- Swatches have names ("Skin tone 6 of 10"; hair "Copper"), and the selection is shown by a checkmark plus a border, not by colour alone.
- Touch targets ≥ 44 pt (iOS) and 48 dp (Android), per the `layout.minTouchTarget` tokens.
- "Surprise me" plus quick steps keep the builder usable without exploring every option.
- Blocked combinations explain why in text ("Headphones can't be shown with a turban"); nothing is removed silently.

## 5. Inclusion and dignity

- No gender, age, ability or body field; no "male/female" templates. Every option is available to everyone.
- Skin tones have neutral ids and an order used only for layout; there is no "default" light tone (the builder starts randomised).
- Head coverings, hearing aids and (from Phase 4) mobility aids are ordinary options, **never** rewards, unlocks or paid items.
- Appearance is never tied to fitness: no body changes, no "fit" outfits earned by performance, no tired or sad states after a missed week.
- Representation review: hijab, turban and textured-hair art go to community reviewers before release **[Open, owner needed]**.
