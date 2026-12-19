# Character Changelog

## 0.1.0 · 2026-12-19 · Exploration (Phases 1–3)

**Added**
- Direction board (`characters/explorations/index.html`): 3 panda directions × 7 expressions with size tests on light and dark; 3 human styles; avatar lab; QA grid; placement sketches; Rive captures.
- Avatar catalogue 0.1.0: 6 faces, 10 skin tones, 14 hairstyles, 13 hair colours, 6 eye shapes, 6 eye colours, 6 brows, 5 noses, 3 mouths, 6 facial hair, 4 details, 4 glasses, 4 ear items, headphones, 6 head items, 6 tops, 12 clothing colours, 8 backgrounds, 10 rules.
- Rive shared-rig spike `characters/rive/avatar-rig/` (5 slots, 15 variants, idle, blink, wave + reduced wave).
- Part export pipeline `characters/rive/tools/export-parts.mjs`.
- Docs in `docs/characters/`.

**Changed (from QA)**
- The panda gains the shoulder-band marking (recognisability at 24 px).
- Avatar framing: character scaled to 0.89 and lowered, for headroom (buns and hats were cropped).
- Skin rim on all tones (CD-007): face-edge contrast warnings went from 152 to 0 per 1,000.
- Hijab no longer shows the neck beneath it; turban redrawn with a clearer wrapped peak.

**Design-system impact (pending governance)**
- New proposed palettes: skin, hair, eye, avatar background (CD-006). No existing token changed.
- New `.claude/launch.json` entry `characters-board` (static server for the board).
