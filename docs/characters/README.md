# Character System: Panda Mascot and Human Avatars

| | |
|---|---|
| Stage | **In the app (static SVG), 2026-12-19, by founder decision (CD-001).** Phases 1–3 and a Rive spike done; final art (Phase 4) and the Rive runtime (Phase 5) still to come |
| Date | 2026-12-19 |
| See it | Direction board: [`characters/explorations/index.html`](../../characters/explorations/index.html) (`.claude/launch.json` → `characters-board`, then open `/explorations/`) |
| Decisions needed | [CD-003, CD-004, CD-005, CD-006, CD-008](CHARACTER_DECISIONS.md) |
| In the app | Avatar builder `/avatar`, avatars on Home and the group screen, panda in profile setup and empty states; flag `features.characters` in `app/src/lib/features.ts` |

## First assignment: where each item lives

| # | Item | Document | Artefact |
|---|---|---|---|
| 1 | Project and design-system audit | [CHARACTER_ART_DIRECTION §1](CHARACTER_ART_DIRECTION.md#1-project-and-design-system-audit) | — |
| 2 | Competitor research | [CHARACTER_ART_DIRECTION §2](CHARACTER_ART_DIRECTION.md#2-character-and-mascot-research) | — |
| 3 | Three+ panda directions | [CHARACTER_ART_DIRECTION §3](CHARACTER_ART_DIRECTION.md#3-panda-directions) | `characters/explorations/lib/panda.js`, board §1 |
| 4 | Human avatar directions | [CHARACTER_ART_DIRECTION §4](CHARACTER_ART_DIRECTION.md#4-human-avatar-directions) | `lib/avatar.js`, board §2 |
| 5 | Modular avatar architecture | [AVATAR_SYSTEM](AVATAR_SYSTEM.md) · [schema](AVATAR_CONFIGURATION_SCHEMA.json) | Avatar lab (board §3), `characters/manifests/avatar-catalogue.v0.1.1.json` |
| 6 | Rive shared-rig feasibility | [RIVE_IMPLEMENTATION_GUIDE](RIVE_IMPLEMENTATION_GUIDE.md) | `characters/rive/avatar-rig/` (+ captures) |
| 7 | Animation catalogue | [ANIMATION_LIBRARY](ANIMATION_LIBRARY.md) · [manifest](ANIMATION_MANIFEST.json) | idle, blink, wave built in Rive |
| 8 | Placement strategy | [CHARACTER_PLACEMENT_GUIDELINES](CHARACTER_PLACEMENT_GUIDELINES.md) | board §5 |
| 9 | Mobile performance | [MOBILE_ANIMATION_PERFORMANCE](MOBILE_ANIMATION_PERFORMANCE.md) | — (not measured on a device) |
| 10 | Accessibility | [CHARACTER_ACCESSIBILITY_SPEC](CHARACTER_ACCESSIBILITY_SPEC.md) | Reduced-motion branch in the rig |
| 11 | Folder structure | [ASSET_VERSIONING](ASSET_VERSIONING.md) | `characters/` |
| 12 | Roadmap | below | — |

Governance: [CHARACTER_DECISIONS](CHARACTER_DECISIONS.md) · [CHARACTER_CHANGELOG](CHARACTER_CHANGELOG.md) · [CHARACTER_ASSET_LICENCES](CHARACTER_ASSET_LICENCES.md) · [CHARACTER_QA_REPORT](CHARACTER_QA_REPORT.md)

**Documents from the brief that are deliberately not created yet** (they need an approved direction, otherwise they would document art that may change): `CHARACTER_VISUAL_LANGUAGE.md`, `PANDA_MASCOT_GUIDE.md`, `PANDA_EXPRESSION_LIBRARY.md` (Phase 4, after CD-003); `AVATAR_CUSTOMISATION_SPEC.md`, `AVATAR_COMPONENT_CATALOGUE.md`, `AVATAR_COMPATIBILITY_RULES.md` (in AVATAR_SYSTEM.md until Phase 4); `MOTION_GUIDELINES.md`, `ANIMATION_TRIGGER_SPEC.md` (in ANIMATION_LIBRARY.md until Phase 5).

## What is real and what is not

| Real, verified | Not done, not claimed |
|---|---|
| Rive rig built with `rive 1.15.0`; `problems: []`; 6 rendered captures; 9,847-byte build | No `.riv` in the app; no on-device test; no performance numbers |
| App integration checked in the Expo web build against a stand-in backend: builder, save, member list, empty state, light and dark; `set_avatar()` tested in PGlite | Not run against the real Supabase project; not run on iOS or Android |
| SVG generators render every concept; board checked in a browser | Concepts are code-drawn explorations, not final illustration |
| QA over 1,000 configs, with measured before/after results | No user testing; no representation review |
| Rive React Native API checked against rive.app docs on 2026-12-19 | Figma: connected but nothing written (no design system file exists; CD-008) |

## Roadmap

| Phase | Work | Depends on | Output |
|---|---|---|---|
| **4 · Character design** (≈ 2–3 weeks) | Final Pebble panda sheet (front, ¾, side, back; 7 poses); final avatar parts at production quality; Figma character library (CD-008); full-body framing + mobility aids; F2 hair silhouette fix; representation review | CD-001, CD-003, CD-004, CD-006 | `PANDA_MASCOT_GUIDE`, `PANDA_EXPRESSION_LIBRARY`, `AVATAR_COMPONENT_CATALOGUE`, catalogue 0.2.0 |
| **5 · Rigging and animation** (≈ 3 weeks) | Avatar rig v1 (all parts, bones on hair and torso, expressions); panda rig; P0 motions; reduced variants; device benchmark | Phase 4 art; CD-005 | `avatar.v1.riv`, `panda.v1.riv`, perf results |
| **6 · App integration** (≈ 2 weeks) | `packages/avatar` (catalogue, resolve, migrate, SVG renderer); `profiles.avatar` column + `set_avatar()`; `CharacterView` wrapper; builder screens; flag | Slice 2 screens exist | Feature-flagged build |
| **7 · Testing** | Beta measurement (H-CH1, mascot sentiment); accessibility audit on devices; QA grid sign-off | Beta (D-021) | QA report v1 |
| **8 · Handover** | Source, exports, manifests, docs | — | Release 1.0 of the character system |

## Open questions for the founder

1. Do you accept the timing in CD-001 (after slice 2, flag-gated), or do you want characters in the first beta?
2. Panda name: none, *Pinja*, *Kivi*, or a naming round with the brand name (D-017)?
3. Who owns the Rive account and files for production (push/pull ownership)?
4. Is AI-assisted art acceptable for parts (`rive illustrate` exists but spends agent credits and raises licence questions), or hand-drawn only?
