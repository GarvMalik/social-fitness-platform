# Design audit report

Audit round 1 · 2026-12-19 · audit-only, no design or code was changed. Findings use IDs from `DESIGN_ISSUE_REGISTER.md`.

## What was inspected
- **Code:** 39 route files in `app/src/app`, 28 components in `app/src/components`, tokens (`app/src/theme/tokens.json` v1.1.0, `contrast.ts`, `tokens.test.ts`), `docs/design/DESIGN_DIRECTION.md`, Rive assets.
- **Running app:** web build at localhost:8082, demo data. Home, Check-in, Activity, Groups, You at 320×640 light; the check-in, tracking, workout and share flows in dark at 384 px earlier the same day.
- **Measured:** token contrast ratios (script), touch target sizes on `/activity` (DOM), literal colours, radii, spacing and font sizes (grep).

## What was not inspected (limits)
- No Figma file exists or is referenced (DA-003).
- No iOS or Android device or simulator; web only. Dynamic Type, VoiceOver, TalkBack, Switch Control and the OS reduced-motion setting were not tested.
- Sign-in, onboarding and invitation join were not walked in this round (demo mode skips sign-in).
- No testing with users, disabled or otherwise.
- The Rive editor MCP failed to connect; `panu.riv` was not opened.
- There is no subscription experience in the app.

## Scores (0–4)
| Dimension | Score | Why |
|---|---|---|
| Product UX | 3 | Clear flows, good feedback; small-screen issues (DA-002, DA-004) |
| Visual design | 3 | Calm and coherent; some drift and clipping (DA-005, DA-008) |
| Design-system compliance | 2 | Tokens are sound and tested; many literal radii and colours (DA-008, DA-011) |
| Mobile usability | 2 | Good at 375+; primary actions fall below fold at 320 |
| Information hierarchy | 3 | Strong; one repeated detail in posts (DA-012) |
| Accessibility | 2 | Text contrast passes everywhere (≥4.7:1); labels present (114 labels, 0 unnamed controls on `/activity`); targets and non-text contrast fall short; no AT testing |
| Mascot quality | 3 | Consistent single SVG character; overused (DA-009) |
| Human avatar quality | — | Built on the character branch, not merged into this build; not yet scored (DA-001) |
| Animation quality | 2 | Purposeful, reduced-motion aware; Rive unused, no avatar motion |
| Gamification presentation | 3 | Points explained, no ranking of individuals, effort is fair |
| Interaction consistency | 3 | Shared Button, IconButton, rows, sheets |
| Development readiness | 2 | Code is the only spec (DA-003) |

No overall score is given, so DA-001 and DA-002 are not averaged away.

## Verdict
- **Core app screens (Home, Check-in, Feed, Groups, You, tracking, workout):** Requires revision. Fix DA-002, DA-004, DA-005, DA-006, DA-007 before release.
- **Design system:** Approved with minor changes (DA-008, DA-011).
- **Panda mascot:** Approved with minor changes (DA-009).
- **Human avatar system:** Built on branch `claude/character-systems-motion-design-16abf6` but not merged into this build, so not reviewed in use (DA-001).
- **Animation:** Blocked by missing evidence (DA-010, no device testing).
- **Handoff:** Requires revision (DA-003).

See `DESIGN_SIGNOFF.md`.
