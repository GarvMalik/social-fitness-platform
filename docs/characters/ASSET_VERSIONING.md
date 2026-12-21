# Character Asset Structure and Versioning

| | |
|---|---|
| Status | **Proposal v0.1 (2026-12-19).** The folder layout below already exists for the parts built so far |
| Covers | First assignment item 11 |

## 1. Folder structure

```
characters/                          # source of truth for character art and rigs (version controlled)
├── explorations/                    # direction board + generators (concept quality, not shipped)
│   ├── index.html
│   └── lib/{panda.js, avatar.js}
├── manifests/
│   └── avatar-catalogue.v0.1.1.json # ids, tags, palettes, rules: exported from the catalogue
├── rive/
│   ├── avatar-rig/                  # Rive project (hand-maintained .rml)
│   │   ├── rive.yaml
│   │   ├── avatar.rml
│   │   └── captures/                # QA renders (excluded from the build)
│   ├── panda-rig/                   # (Phase 5)
│   ├── parts/
│   │   ├── svg/                     # one SVG per part = art source for both renderers
│   │   └── rml/                     # `rive svg` output, reference for hand assembly
│   └── tools/export-parts.mjs
├── art/                             # (Phase 4) final vector source per part, by category
│   └── {face,hair,eyes,…}/<part-id>.svg
└── lottie/                          # (later) decorative effects only

docs/characters/                     # specifications (this folder)
app/assets/characters/               # (Phase 5) shipped runtime files only
├── avatar.v1.riv
└── panda.v1.riv
packages/avatar/                     # (Phase 5) shared TS: catalogue, resolve(), migrate(), SVG renderer
```

Rule: **source lives in `characters/`; shipped binaries live only in `app/assets/characters/`**, built from source by a script, never edited by hand.

## 2. Stable identifiers

| Thing | Format | Example | Rule |
|---|---|---|---|
| Part | `<category-prefix>-<name>` | `hair-afro`, `hw-hijab`, `skin-07` | Never renamed, never reused. Retired ids stay in the catalogue with `status: retired` and a `replacedBy` |
| Palette colour | `<palette>-<name>` | `hc-copper`, `cc-lake`, `bg-sky` | The value may be tuned in a minor version; the id keeps its meaning |
| Motion | kebab-case | `greet-wave` | Same as parts |
| Trigger | `<domain>.<event>` | `season.completed` | Matches the app event name |
| Rive input | camelCase | `hairFront`, `reducedMotion`, `wave` | Part of the rig's public contract |
| Mascot | `panda` | — | One mascot id; expressions are rig states |

## 3. Versioning

Three independent versions:

| Version | Bumps when | Effect on stored avatars |
|---|---|---|
| **Config schema** `talkoot.avatar/N` | The structure of the JSON changes (rare) | `migrate()` in the shared package upgrades on read; the server re-saves lazily |
| **Catalogue** semver (`0.1.0`) | Major: an id retired with no 1:1 replacement. Minor: parts or colours added. Patch: art polish | Stored configs keep their `catalogue` version; `migrate()` maps retired ids to `replacedBy` |
| **Rig** major in the file name (`avatar.v1.riv`) | A Solo child order or a view-model contract changes | The app ships the rig together with its catalogue → index map |

**The slot-index trap (Rive guide R4):** a `Solo` selects by child *index*, but users store part *ids*. The catalogue therefore carries, per rig major, an `id → index` map:

```json
"rigIndex": { "avatar.v1": { "hairFront": { "hair-none": 0, "hair-crop": 1, "hair-long": 2, "hair-afro": 3, "hair-bun": 4 } } }
```

New parts are **appended** (new index); none is ever inserted or reordered within a rig major. Retired parts stay as hidden children until the next major.

**No avatar ever breaks:** an unknown id (new catalogue on an old app) → `resolve()` substitutes the category default and renders; a missing rig variant → static SVG; any failure → initials. A user's stored config is never rewritten without a successful migration.

## 4. Delivery

| Asset | Where | Loaded |
|---|---|---|
| `avatar.vN.riv`, `panda.vN.riv` | App bundle | Lazily, on first character screen |
| Catalogue + SVG part sources | Bundled in the shared package | At first render |
| Seasonal cosmetics | Supabase Storage (EU), as images assigned through `ViewModelPropertyAssetImage` | On demand, cached |
| PNG/WebP thumbnails | Rendered server-side on save, Supabase Storage, CDN-cached by config hash | Push and share only |
