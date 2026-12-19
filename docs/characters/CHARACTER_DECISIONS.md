# Character Decisions

Character-specific decisions. Cross-cutting ones are mirrored in the project [Decision log](../governance/DECISION_LOG.md) (D-022). Status values as in the decision log.

| ID | Decision | Status |
|---|---|---|
| CD-001 | Scope and timing: in the app now (founder), behind a feature flag; initials remain the fallback; panda limited to onboarding, empty states, group milestones and season completion; evaluate in the closed beta | **Approved** by the founder, 2026-12-19 (timing: now, not after slice 2) |
| CD-002 | The panda stays the mascot (no alternative animal proposed) | **Approved** by the brief, 2026-12-19 |
| CD-003 | Panda direction A · Pebble, with C's woven scarf as a milestone-only prop | **Proposed** ([Founder]); in use in the app as the recommendation |
| CD-004 | Human avatar style A · Pebble people | **Proposed** ([Founder]); in use in the app as the recommendation |
| CD-005 | Architecture: config-only storage; shared cranium; one Rive rig with data-bound Solo slots; rules in a shared TS package; SVG renderer for static use | **Proposed** (spike evidence) |
| CD-006 | New character palettes outside DESIGN_TOKENS: skin (10), hair (13), eye (6), avatar background tints (8). Clothing reuses member colours | **Proposed** (needs design-system governance: add a `character` section to DESIGN_TOKENS.json) |
| CD-007 | Skin rim: every face and ear gets a 2.2-unit rim in a darker shade of its own skin tone | **Proposed** (QA evidence) |
| CD-008 | Create a Figma character library (pages 1–9 from the brief) only after CD-003/004; no Figma design system exists yet to extend | **Proposed** |

---

## CD-001: Scope and timing

- **Context:** D-009 (proposed), the MVP definition and DESIGN_DIRECTION §6.6 all say "no mascot or avatars in the MVP". The founder's character brief confirms the panda and a full avatar builder.
- **Options:** (a) build everything now; (b) keep the Phase 0 decision and do nothing; (c) build after the core loop exists, flag-gated, with a small placement surface, and measure.
- **Recommendation:** (c). Slice 2 (seasons, commitments, check-ins) creates the moments the characters need; building characters first would decorate screens that don't exist.
- **Evidence:** competitor research (Duolingo: the value comes from consistency and restraint; Finch: risk of tying character state to behaviour).
- **Reversibility:** easy (flag).
- **Decision (founder, 2026-12-19):** "I want this in my real main app." Built into `app/` now as static SVG behind `features.characters` (`app/src/lib/features.ts`). The placements stay limited as above; group milestones and season completion follow once slice 2 builds those screens.

## CD-005: Architecture

- **Evidence:** [Rive spike](RIVE_IMPLEMENTATION_GUIDE.md) built and rendered; four distinct people, blink and wave (plus reduced) from one 9.8 KB file; zero inspect problems.
- **Alternatives:** per-user files (rejected), nested artboards per part (kept as a scale-out path), runtime images (seasonal only), SVG + Reanimated (kept as the web and fallback path), Lottie (no data-bound parts).
- **Open:** on-device performance (Phase 5).

## CD-007: Skin rim

- **Context:** QA run over 1,000 random avatars: 152 (15%) failed face-edge contrast; skin-01 measured 1.01–1.03:1 against **every** background tint, skin-02 1.13–1.19:1. The lightest tones had no visible face shape at 32 px.
- **Decision:** apply the rim to **all** tones (not only light ones) so the treatment is equal.
- **Result:** 0/1,000 failures; minimum face-edge contrast 1.66:1 (skin-01 on bg-rose). Applied to the prototype and to the Rive rig (`skinRim` colour).
