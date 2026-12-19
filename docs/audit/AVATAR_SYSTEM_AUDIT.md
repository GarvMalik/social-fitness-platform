# Human avatar system audit

Audit round 1 · 2026-12-19 · audit-only, no design or code was changed. Findings use IDs from `DESIGN_ISSUE_REGISTER.md`.

## Status: blocked (DA-001)
`CharacterAvatar.tsx` and `data/avatar.ts` define a parts system but nothing renders it, there is no builder and no stored avatar. Users are shown a coloured initial (`Avatar.tsx`).

## Review of the defined parts (code only)
| Part | Options | Note |
|---|---|---|
| Skin | 6 | Narrow range for a diverse audience; add mid and deep variants |
| Hair style | 8 (incl. none, buzz, curly, bun, long, bob) | Includes textured hair (curly) — add coils/locs/braids |
| Hair colour | 8 | Includes grey and a fantasy colour — good |
| Glasses | 3 | |
| Facial hair | 4 | Not tied to gender — good |
| Hats / head | 5 (incl. a panda hat) | No headscarf or hijab option |
| Expression | 3 | |
| Mobility / assistive representation | 0 | Missing |
| Gender field | none | Good: not required |

Compatibility (hair × hats × glasses), builder usability and animation could not be tested because nothing renders.
