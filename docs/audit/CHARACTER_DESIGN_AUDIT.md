# Panda mascot audit

Audit round 1 · 2026-12-19 · audit-only, no design or code was changed. Findings use IDs from `DESIGN_ISSUE_REGISTER.md`.

## Inspected
`app/src/components/Panda.tsx` (drawn SVG, 12 literal colours), `Mascot.tsx` (`PandaSays`), `assets/rive/panu.riv` (not opened), `settings/panu.tsx`, and the panda on Home, Check-in, Track, Check-in done at 320–384 px.

## Identity and consistency
One drawn character is used everywhere, so there is no drift between screens. Moods are prop-driven (idle, run, proud, think, …). Rendering is clean at 30–160 px. The face reads as friendly, not childish.

## Placement (10 routes)
| Route | Purpose | Keep? |
|---|---|---|
| Home | Reacts to group status | Yes |
| Check-in done | Celebrates | Yes |
| Discover / empty states | Guides | Yes |
| Sign-in | Brand welcome | Yes |
| You (list row) | Opens Panu settings | Yes, small |
| Settings › Panu | Configuration | Yes |
| Check-in | "Let's go!" | No — DA-004, DA-009 |
| Track start / Track finish / Workout finish | Encouragement | Reduce — DA-009 |

Users can switch the mascot off in settings (good).
