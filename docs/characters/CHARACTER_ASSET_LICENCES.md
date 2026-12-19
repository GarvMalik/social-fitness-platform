# Character Asset Licences

| | |
|---|---|
| Status | v0.1, 2026-12-19. Not legal advice; confirm before commercial launch |

## 1. Assets in this repository

| Asset | Origin | Licence | Third-party material |
|---|---|---|---|
| Panda concepts (`characters/explorations/lib/panda.js`) | Original, drawn in code for this project | Project-owned | None |
| Human avatar parts (`characters/explorations/lib/avatar.js`, `characters/rive/parts/`) | Original, drawn in code for this project | Project-owned | None |
| Rive rig (`characters/rive/avatar-rig/avatar.rml`) | Original; part geometry converted with `rive svg` from the project's own SVGs | Project-owned | None |
| Colours | `docs/design/DESIGN_TOKENS.json` + new proposed palettes | Project-owned | None |
| Fonts | System fonts only (board uses the OS UI font) | — | None embedded |

**No artwork from DiceBear, Open Peeps, Duolingo or any other product was copied, traced or embedded.** Those sources were studied only.

## 2. Researched sources (for reference only)

| Source | Licence (as stated by the source) | Notes |
|---|---|---|
| DiceBear library code | MIT | Each avatar *style* has its own licence; many are CC0 1.0, some CC BY 4.0 (attribution required) or the artist's own terms. Check each style's LICENSE file |
| Open Peeps (Pablo Stanley), incl. the DiceBear "Open Peeps" style | CC0 1.0 | No attribution required. Still not used: the brief requires an original identity |
| Duolingo characters | Proprietary | Studied for system design only (state-machine approach, consistency); nothing reproduced |

## 3. Tools

| Tool | Note |
|---|---|
| Rive (editor, CLI, runtimes) | The runtimes are open source (MIT for the official runtimes, to confirm per package before release). Check that the account plan covers commercial use of exported files **[Open]** |
| `@rive-app/react-native`, `react-native-nitro-modules` | Check licences when added to `app/package.json` (Phase 5) |
| `react-native-svg` 15.16.0 | In `app/package.json` since 2026-12-19; MIT (checked in its package.json) |
| LottieFiles | Not used yet; animations from the LottieFiles marketplace each carry their own licence |

## 4. Rules for future assets

1. Every new part records its origin (author, tool, date) in the catalogue (`source` field, Phase 4).
2. No AI-generated character art enters the catalogue without a recorded prompt, the tool's terms, and a human redraw or review (see the open question in the README).
3. No traced or derivative work from third-party characters.
