# Mobile UX audit

Audit round 1 · 2026-12-19 · audit-only, no design or code was changed. Findings use IDs from `DESIGN_ISSUE_REGISTER.md`.

## First-time user walk (demo data, web, 320×640 and 384×714)
| Step | Result |
|---|---|
| Understand what the app does | Home states the group's week and your part in one sentence — good |
| Join a group by invitation | Not walked this round |
| Understand the challenge | Groups card shows season and weave; subtitle truncated at 320 (DA-005) |
| How to contribute | "+" tab always visible; card button hidden at 320 (DA-002) |
| Log first activity | Check-in is one screen; tracking added for walk/run/ride, below fold at 320 (DA-004) |
| Understand points | Finish screen shows a points breakdown and plain help text — good |
| Find profile and group | Tabs "Groups" and "You" — clear |

## Cognitive load
- Check-in offers 9 activity tiles plus body map, photo, note, sharing: dense but sectioned; the body map is now skipped for tracked activities.
- Feed posts repeat activity and time (DA-012).

## Sizes
- 375+ px: no layout faults seen.
- 320 px: DA-002, DA-004, DA-005.
- Keyboard overlap, safe areas and Dynamic Type: not tested (web only).
