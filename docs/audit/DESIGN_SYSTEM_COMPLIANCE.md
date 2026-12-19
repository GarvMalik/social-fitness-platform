# Design system compliance

Audit round 1 · 2026-12-19 · audit-only, no design or code was changed. Findings use IDs from `DESIGN_ISSUE_REGISTER.md`.

## Source of truth
`docs/design/DESIGN_TOKENS.json` → generated `app/src/theme/tokens.json`, guarded by `tokens.test.ts`. Scales: radius 6/12/20/28/full; space 0–48 on a 4 grid; 11 type roles; light and dark colour sets.

## Results
| Check | Inspected | Result |
|---|---|---|
| Text contrast (text, textSecondary, textTertiary on bg/surface/surfaceMuted, both themes) | 12 pairs | All ≥ 4.71:1 — pass |
| Accent and on-colours | 6 pairs | ≥ 5.61:1 — pass |
| Non-text state colours | 6 pairs | 1.22–1.43:1 — DA-007 |
| Literal colours in `.tsx` | 7 files, 69 hex + 16 rgba | DA-008 (mostly illustration / share palette) |
| Literal radii | 46 uses, 24 distinct values | DA-008 |
| Literal spacing | 50 uses, values 0–7 | Fine-detail offsets; acceptable |
| Literal font sizes | 6 uses in 4 files | DA-011 |
| Shared components | Button, IconButton, Card, Section, RowGroup, TextField, Sheet, Feedback | Used consistently across routes |

Inconsistencies found: 3 findings (DA-007, DA-008, DA-011).

## Documentation that needs updates
- Add `illustration` and `share` palettes to the tokens.
- Add a `timer` type role.
- Record that `notYet`/`track` must not carry state alone.
