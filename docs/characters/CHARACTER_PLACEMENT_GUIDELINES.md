# Character Placement Guidelines

| | |
|---|---|
| Status | **Proposal v0.1 (2026-12-19)** |
| Covers | First assignment item 8. Sketches are in section 5 of the direction board |
| Principle | *Calm every day, joyful at the right moments* ([DESIGN_DIRECTION §2](../design/DESIGN_DIRECTION.md#2-design-principles)). Every appearance has a reason |

## 1. Budget rules

1. **At most one animated character per screen at any moment**, except the orchestrated group celebration (≤ 5 avatars + the panda, ≤ 1.5 s).
2. **The panda appears on at most 4 screen types**: onboarding, empty states, group milestones and season completion. Never in navigation, settings, lists, rows, cards, check-in or leaderboards.
3. **Avatars in lists are always static.** Motion is reserved for one's own profile and for named events (the [trigger spec](ANIMATION_LIBRARY.md#3-trigger-spec)).
4. **The text carries the meaning.** Removing the character must never remove information.
5. **No character reacts to absence**: not to missed weeks, to rank or to inactivity.

## 2. Placement table

| Placement | Purpose | User context | Character | Animation | Frequency | Trigger | Size | Layout | Accessibility | Static fallback |
|---|---|---|---|---|---|---|---|---|---|---|
| Onboarding welcome | Set tone, introduce the group idea | First run, curious | Panda | `greet-wave` then idle | Once | `onboarding.step` | 160 pt | Centered above the title; it never covers the CTA | Decorative (`accessible={false}`); the title says it all | Panda *neutral* pose (SVG) |
| Onboarding avatar step | Create identity | First run | User avatar | idle-calm in the preview | Once | — | 200 pt | Top half; pickers below in thumb reach | Pickers labelled ("Hair, Afro, 6 of 14"); preview labelled "Your avatar preview" | Static preview |
| Group home: members | Who has shown up | Daily glance | Avatars | None | — | — | 32 pt | Leading in each row; name always shown | Hidden from screen readers (the name and status are read) | Initials if no avatar |
| Group home: new member | Welcome a friend | A friend just joined | That avatar | `greet-wave` | Once per member per viewer | `invite.accepted` | 40 pt | In its row; no layout shift | Announce "Leila joined the group" (live region) | Static, with a "New" label |
| Check-in confirmation | Confirm and reward lightly | Just logged a session | Own avatar | `thumbs-up` | Each check-in | `checkin.saved` | 64 pt | In the confirmation sheet next to the summary | Text "Logged: Run, 30 min" announced; avatar decorative | Static smile |
| Week summary | Personal week met | End of week | Own avatar | Chosen celebration | Once/week | `commitment.met` | 96 pt | Above the week stats | Text first; motion skippable on tap | Static *laugh* |
| Group strong week | Collective win | Everyone met their week | Avatars (≤ 5 animated) | `group-celebrate` | Once/week/viewer | `group.strongWeek` | 40 pt each | Row across the hero | Text "Strong week: everyone showed up" | Static *laugh* row |
| Season recap | Big shared moment | Season ended | Panda + scarf + avatars | `celebrate-big`, `proud` | Once/season | `season.completed` | Panda 132 pt | Hero of the recap; Share below | Panda labelled "Celebration illustration"; the stats are text | Panda *proud* + scarf |
| Empty states | Show what to do next | No group, no season | Panda | None (static pose) | Every visit | — | 120 pt | Above the empty-state text | Decorative | Same (already static) |
| Helpful explanation | Explain season or commitment rules | First time opening the explainer | Panda | `think` | Once per explainer | User opens help | 96 pt | Beside the heading | Decorative | Static *thoughtful* |
| Profile | Personal identity | Viewing own or a friend's profile | Avatar | Own: selected idle while visible. Friends: static, waves on tap | — | `profile.open` | 150 pt | Top, centered | Labelled "Sara's avatar"; tap action "Wave" exposed as an accessibility action | Static |
| Leaderboard (standings mode) | Optional comparison | Opt-in mode only | Avatars | None | — | — | 32 pt | Leading in each row | Hidden; the rank is text | Initials |
| Activity feed | Who did what | Browsing | Avatars | None | — | — | 32 pt | Leading | Hidden | Initials |
| Notifications / share images | Recognition outside the app | Lock screen, chat | Avatar PNG | None | — | — | 64–256 px | — | Alt text "Sara's avatar" | Initials PNG |
| Settings | — | — | **None** | — | — | — | — | — | — | — |

## 3. Anti-patterns

- A panda in a tab bar, a loader or an error toast.
- A character in every card or every feed item.
- Avatars that idle continuously in lists.
- A sad, sleeping or disappointed character after a missed week.
- A celebration that blocks the next action, or one that can't be skipped.
- Full-screen confetti for routine check-ins (DESIGN_DIRECTION §10).
