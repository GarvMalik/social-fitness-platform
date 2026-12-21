# Avatar System: Modular Architecture Proposal

| | |
|---|---|
| Status | **Proposal v0.1 (2026-12-19).** Architecture recommendation CD-005; palettes CD-006; rim CD-007 |
| Covers | First assignment item 5, plus the customisation spec, component catalogue and compatibility rules in their v0.1 form |
| Working prototype | [`characters/explorations/lib/avatar.js`](../../characters/explorations/lib/avatar.js) (renderer, rules, catalogue) and the Avatar lab on the board |
| Machine-readable | [`AVATAR_CONFIGURATION_SCHEMA.json`](AVATAR_CONFIGURATION_SCHEMA.json) · [`characters/manifests/avatar-catalogue.v0.1.1.json`](../../characters/manifests/avatar-catalogue.v0.1.1.json) |

> The separate documents the brief names (`AVATAR_CUSTOMISATION_SPEC.md`, `AVATAR_COMPONENT_CATALOGUE.md`, `AVATAR_COMPATIBILITY_RULES.md`) are sections of this file until the visual direction is approved. They split out in Phase 4, when each part has final art and per-part QA status.

---

## 1. Architecture in one picture

```
 ┌────────────── Supabase (profiles.avatar jsonb) ──────────────┐
 │  { schema, catalogue, face, skin, hair, … , motion }  ~400 B │   ← the ONLY thing stored per user
 └──────────────────────────────┬───────────────────────────────┘
                                │ read with the profile (RLS: group members)
               ┌────────────────▼────────────────┐
               │  @talkoot/avatar (shared TS)    │   one package, used by app AND server
               │  • catalogue vX (ids, palettes) │
               │  • resolve(config) → rules      │   hide / clip / forbid / warn
               │  • migrate(config, from → to)   │
               └───────┬───────────────┬─────────┘
          resolved slots│               │resolved slots
     ┌──────────────────▼───┐   ┌───────▼─────────────────────┐
     │ Animated: Rive rig   │   │ Static: SVG renderer        │
     │ avatar.riv (~10 KB*) │   │ → SVG in app (react-native- │
     │ data-bound slots,    │   │   svg) or PNG/WebP thumbs   │
     │ colours, triggers    │   │   rendered server-side,     │
     │ profile, moments     │   │   cached by config hash     │
     └──────────────────────┘   └─────────────────────────────┘
       * spike: 15 variants; production estimate in MOBILE_ANIMATION_PERFORMANCE.md
```

**Key ideas**

1. **An avatar is data, never an image.** The user's avatar is a small config of stable part ids. Nothing per user is rendered and stored as the source.
2. **One shared cranium.** Every face shape is identical above the eye line (`y < 104` in the 240-unit design grid); only the jaw, cheeks and chin vary. As a result **every hairstyle, hat, pair of glasses and set of headphones fits every face without per-face art**. Combinations stay linear in production cost, not multiplicative.
3. **One rig for everyone.** A single Rive artboard holds every part as a variant inside a `Solo` slot; the app sets slot indices and colours through view-model data. Proven in the spike ([RIVE_IMPLEMENTATION_GUIDE.md](RIVE_IMPLEMENTATION_GUIDE.md)).
4. **Rules live in code, not in the rig.** `resolve()` runs before rendering and turns a stored config into resolved slots. The rig stays a dumb, reusable renderer, and the same rules drive the picker UI, the static renderer and the Rive rig.
5. **Two renderers, one art source.** Parts are authored once as vector source; `rive svg` converts them for the rig, and the same SVG feeds the static renderer. Neither is hand-maintained per avatar.

## 2. Customisation categories (catalogue v0.1.1)

Counts are what exists in the prototype today, at concept quality. "Planned" items are scoped for Phase 4.

| Category | v0.1 options | Planned additions | Notes |
|---|---|---|---|
| Face shape | 6: oval, round, square, long, heart, soft | Cheek fullness modifier | Jaw/chin only; shared cranium |
| Skin tone | 10 (`skin-01`…`skin-10`), each with base + shade + rim | — | Neutral ids, no names. CD-006 |
| Hair | 14: none/shaved, buzz, crop, side part, short curls, afro, coily puff, wavy bob, long straight, long wavy, top bun, ponytail, box braids, locs | Twists, cornrows, undercut, pixie, mullet, under-hat variants (AV-14) | Each = back layer + front layer + tags (`long`, `volume`, `volume-top`, `textured`, `updo`) |
| Hair colour | 13: 10 natural + lake, plum, rose | Two-tone (tips) | Brows use the hair colour, darker |
| Eyes | 6 shapes: dot, round, almond, hooded, upturned, lashes | Monolid, wide-set | Shape is identity; expression is rig state (§4) |
| Eye colour | 6 | — | Visible on round and almond eyes only |
| Eyebrows | 6 | Unibrow, scar gap | |
| Nose | 5 | | |
| Mouth | 3 (soft, wide, full) | | Expression drives the mouth shape at runtime |
| Facial hair | 6: none, stubble, moustache, short beard, full beard, goatee | Mutton chops | Uses hair colour |
| Details | 4: none, freckles, beauty mark, blush | Vitiligo pattern, birthmark, scar | Respectful, never "imperfections" |
| Glasses | 4: none, round, square, sport | Cat-eye, rimless | |
| Ear items | 4: none, studs, hoops, hearing aid | Cochlear implant | Hidden by headphones and hijab (rules) |
| Headphones | 2 | Earbuds | |
| Head | 6: none, beanie, cap, sweatband, hijab, turban | Headscarf, patka, durag, bucket hat | Coverings are equal options, never unlockables |
| Top | 6: tee, sport top, hoodie, track jacket, knit sweater, tank | Seasonal items (winter scarf, season jersey) | Colour + trim colour |
| Clothing colours | 12 (DESIGN_TOKENS member colours + ink, oat, snow, cloudberry) | | No new tokens |
| Background | 8 tints | | |
| Mobility / body | — | **Full-body framing** (Phase 4): wheelchair, crutches, prosthetic limb, cane | Bust framing cannot show them honestly; they need the full-body rig used in celebrations. Always optional, never rewards |

**Combination space (computed by `Avatar.combinations()`):** 1.25 billion shape combinations; with colours about 9.4 × 10¹³. **[Fact]** After rules, 98.4% of random configs can be saved (16 of 1,000 forbidden, see [QA report](CHARACTER_QA_REPORT.md)).

**Defaults and onboarding.** The creator opens on a *randomised, valid* avatar (not a default "blank" person) with three quick steps: skin & face → hair → top & colour, then "Done". Everything else is under "More" in the profile editor. No question asks for gender, age, body type or ability.

## 3. Compatibility rules (v0.1)

Rules are declarative and live in the catalogue. Four types:

| Type | Effect | UI behaviour |
|---|---|---|
| `hide` | A layer is not drawn, but **the user's choice is kept** in the config | Picker shows the item as "hidden by [hijab]"; it returns if the covering is removed |
| `clip` | A layer is drawn only below a line (hat brim) | Invisible to the user |
| `forbid` | The combination cannot be saved | The option is disabled with a one-line reason, never silently changed |
| `warn` | QA only (contrast) | Suggest a background; never block |

| Id | Rule |
|---|---|
| R-HW-001 | Hijab hides hair (front and back), ears, ear items and hood |
| R-HW-002 | Turban hides hair (front and back); facial hair stays |
| R-HW-003 | Beanie and cap clip the front hair at the brim |
| R-HW-004 | Any hat or covering hides top-volume hair (bun, coily puff) |
| R-HW-005 | Beanie or cap with afro: **forbidden** until an under-hat afro variant exists (AV-14) |
| R-AU-001 | Headphones with turban: **forbidden** |
| R-AU-002 | Headphones hide ear items |
| R-CL-001 | Long hair hides the hoodie's hood |
| R-QA-001 | Face edge (fill or rim) ≥ 1.4:1 against the background |
| R-QA-002 | Hair against background ≥ 1.15:1, so the head shape survives at 32 px |

**Layer order (back → front):** background · hair back · hood · covering back · neck · top · ears · ear items · face · details · facial hair · nose · mouth · eyes · brows · glasses · hair front · covering front · headwear · headphones · hands. This is also the Rive draw order (reversed, since Rive paints its first child on top).

**Adding a part** means adding its art, its tags and any new rule, then running the QA grid (see [QA report §3](CHARACTER_QA_REPORT.md#3-visual-qa-process)) before the catalogue version is bumped.

## 4. Identity vs. expression

| Stored (identity) | Runtime (rig state) |
|---|---|
| Eye **shape**, mouth **shape**, brows | Expression: neutral, smile, laugh, surprised, focused, thinking, resting, wink |
| Chosen idle and celebration motion | Which gesture is playing |

Expressions are never stored per user, and the app never sets a "sad" or "tired" expression from activity data (no-shame, D-005).

## 5. Storage

- Column `profiles.avatar jsonb null`. `null` means "use initials" (today's component), which is always valid.
- Validated server-side by a `SECURITY DEFINER` function `set_avatar(config jsonb)`, consistent with D-011 (clients don't write tables directly). It checks the schema, the catalogue ids and the `forbid` rules.
- Size ≈ 400–600 bytes per user. Readable by group members under the existing RLS, like the display name.
- **Privacy:** the config is self-expression, not biometric or health data. Skin tone and head coverings may still allow inferences, so they are visible only to group members, as with names. **[Open]** Confirm with the DPIA owner (D-013).

## 6. Static fallback

- **Feeds, leaderboards, member lists:** static. The app renders SVG from the config with `react-native-svg` (no network), memoised per `(configHash, size)`.
- **Share images, push notifications, email:** server-side PNG/WebP rendered from the same renderer and cached by `sha256(canonical config + catalogue version + size)`.
- **Failure:** an unknown part id or a render error falls back to initials on a member colour, never to a broken image.
