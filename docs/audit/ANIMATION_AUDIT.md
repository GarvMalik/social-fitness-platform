# Animation and motion audit

Audit round 1 · 2026-12-19 · audit-only, no design or code was changed. Findings use IDs from `DESIGN_ISSUE_REGISTER.md`.

## Inspected
`lib/motion.ts` (`useReducedMotion`), its 7 users, `Panda.tsx` animations, `rive/source.ts`, toasts, check-in done celebration, and the live tracking screen.

## Findings
- **Rive:** disabled (`PANU_RIV = null`) after the free runtime showed a "RIVE" splash; the `.riv` is unused (DA-010).
- **Avatars:** a Rive rig spike (wave, reduced-motion capture) is on the character branch, not in this build (DA-001).
- **Reduced motion:** implemented in 7 places; animations become short fades. Not tested with the OS setting (DA-013).
- **Feeds:** avatars in feeds and lists are static — good for scrolling.
- **Triggers:** celebration only after a check-in or a record; no continuous decorative loop seen on Home besides the panda's idle.

Timing, easing and loop quality could not be judged frame by frame without device capture.
