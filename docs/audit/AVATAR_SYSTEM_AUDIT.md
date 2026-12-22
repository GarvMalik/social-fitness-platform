# Human avatar system audit

Audit round 1 · 2026-12-19 · audit-only, no design or code was changed. Findings use IDs from `DESIGN_ISSUE_REGISTER.md`.

## Status: ported into this build 2026-12-19; live migration applied (DA-001)
The paragraph below describes the state before the port.
Round 1 wrongly said no builder exists. The builder, renderer, storage migration and docs are on branch `claude/character-systems-motion-design-16abf6` (see `docs/characters/AVATAR_SYSTEM.md` there). That branch is not merged into this one, so this build still shows a coloured initial (`Avatar.tsx`), and the older `CharacterAvatar.tsx` / `data/avatar.ts` here are unused. The table below reviews the older parts on this branch; the character branch's catalogue has not been audited in use yet.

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
