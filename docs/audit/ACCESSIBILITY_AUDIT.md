# Accessibility audit

Audit round 1 · 2026-12-19 · audit-only, no design or code was changed. Findings use IDs from `DESIGN_ISSUE_REGISTER.md`.

## What was done
| Kind | Status |
|---|---|
| Automated contrast (token pairs) | Done |
| Manual inspection (labels, targets) in web build | Done for Home, Check-in, Activity, Groups, You |
| VoiceOver / TalkBack / Switch Control / Voice Access | **Not done** |
| System text scaling | **Not done** (code caps headings at 1.5×, body at 2×) |
| OS reduced motion | **Not done** (coded) |
| Testing with disabled users | **Not done** |

## Issue register
| ID | WCAG / platform | Severity |
|---|---|---|
| DA-006 reaction targets 36 px | HIG 44 pt, Material 48 dp (passes 2.5.8) | Medium |
| DA-007 non-text contrast 1.22–1.43 | 1.4.11 | Medium |
| DA-002 action below fold, worse with large text | 1.4.4 risk | High |

## Passing evidence
- Text contrast ≥ 4.71:1 in both themes.
- `/activity`: 233 interactive elements, 0 without an accessible name.
- Charts (`SeasonPath`, `Weave`) have full text labels and hints.
