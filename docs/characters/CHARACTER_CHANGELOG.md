# Character Changelog

## 0.2.1 · 2026-12-21 · Avatar drawing fixes (catalogue 0.1.1)

Part ids are unchanged, so saved avatars pick up the new drawings by themselves.

**Fixed**
- Faces: all six shapes redrawn with a smooth jaw (there was a kink at the jaw corner).
- Hair: locs and box braids are symmetrical and hang together without gaps; buzz, coily puff, ponytail and all hairlines redrawn. Curls no longer poke out above a hat; a ponytail leaves from below the brim.
- Tops: the hoodie has a folded hood (it was a round blob behind the neck); the knit band follows the body; no holes at the V-neck or tank collar.
- Deep skin tones: eyes, nose and mouth use lighter lines and a slim white of the eye, so the face stays readable.
- Beards and stubble follow each face's jaw line; the mouth shows through a full beard.
- The hearing aid is fully visible (it was mostly hidden behind the face). Earrings sit on the ear.
- Sweatband no longer shows bare skin above it; hijab reaches the picture edge; headphones sit on the hair; cap has a front brim.

**Not updated**
- The Rive rig spike and `characters/rive/parts/` still use the 0.1.0 drawings.

## 0.2.0 · 2026-12-19 · In the app (static)

**Added**
- `app/`: avatar builder screen (`/avatar`: Face, Hair, Extras, Clothes tabs; close-up thumbnails for small parts; blocked options say why; Surprise me; Use my initial instead).
- `app/`: member avatars on the group screen and your own avatar on Home (tap to edit), with initials as the fallback for anyone without an avatar.
- `app/`: panda (A · Pebble) in profile setup, the Home empty state and the one-time avatar prompt; slow breathing that stops under reduced motion.
- `supabase/migrations/20261219000000_avatars.sql`: `profiles.avatar jsonb` (≤ 2 KB, object or null) and `set_avatar()`, which checks the shape and part-id format; 4 database tests.
- `app/scripts/sync-characters.mjs` (`npm run characters`) copies the generators into the app; a test fails if the copies drift.
- `react-native-svg` 15.16.0 (works in Expo Go; no development build needed).

**Changed**
- The panda keeps its light stage in dark mode: its black ears and arms disappeared on a dark disc.

**Not yet**
- The Rive rig is not in the app; avatars are static (no blink or wave). Not tested on a physical device.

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
