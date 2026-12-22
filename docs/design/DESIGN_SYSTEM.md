# Talkoot design system

How to build a screen that looks like Talkoot. The values live in [`DESIGN_TOKENS.json`](DESIGN_TOKENS.json) (the source of truth); this page says how to use them. The reasons behind the style are in [`DESIGN_DIRECTION.md`](DESIGN_DIRECTION.md).

## Feel

Calm every day, joyful at the right moments. Group first, me second. Warm off-white, soft ink, and one teal accent. Amber is for celebrating only. Missing a day is neutral, never red.

## Tokens

Get colours from `useTheme()` and the rest from `@/theme`.

| Need | Use |
|---|---|
| Page, card, quiet area | `color.bg`, `color.surface`, `color.surfaceMuted` |
| Text | `color.text`, `color.textSecondary`, `color.textTertiary` |
| Main action, links, selected | `color.accent` with `color.onAccent` |
| Celebration | `color.celebrate` with `color.onCelebrate` |
| State | `color.success`, `color.warning`, `color.error`; always with a word or icon as well |
| A person's colour | `memberColor(memberColors, index)` |
| Anything on top of a photo | `photo` |
| Text sizes | `<Text variant="…">`: `hero`, `display`, `title1`, `title2`, `headline`, `body`, `callout`, `footnote`, `caption`, `eyebrow` and the others under `type` |
| Gaps and padding | `space[1]` to `space[12]` (4 to 48) |
| Corners | `radius.sm`, `md`, `lg`, `xl`, `full` |
| Movement | `motion.duration` and `motion.easing`, with a reduced-motion version |
| Touch size | `minTouchTarget` |

`color.notYet` and `color.track` are too pale to carry meaning alone: add text or an icon.

## Components

All in `app/src/components/`. Look here before making something new.

| Need | Component |
|---|---|
| Page frame, scrolling, sticky footer | `Screen` |
| Page title | `PageHeader` (`Header.tsx`) |
| Heading with content | `Section` |
| List of rows, settings | `RowGroup`, `ListRow`, `SwitchRow` (`Section.tsx`) |
| One separate object | `Card` |
| Buttons | `Button`, `IconButton`, `LinkButton` (`Section.tsx`) |
| Choices | `Chip`, `Segmented`, `Stepper` (`Controls.tsx`) |
| Text input | `TextField` |
| Menu of actions | `ActionSheet` (`Sheet.tsx`) |
| Loading, error, toast, confirm | `Loading`, `ErrorState`, `InlineError`, `useToast`, `confirm` (`Feedback.tsx`) |
| Nothing here yet | `EmptyState` |
| A person | `Avatar`, `AvatarStack`; always pass `avatar` so their character shows |
| Progress | `ProgressBar`, `ProgressRing` |
| The panda | `PandaSays`, `MascotOr` (`Mascot.tsx`) |
| Icons | `Icon` (Feather), `ActivityIcon` |

Prefer a well-structured list to several cards. One main fact and one main button per screen.

## Every screen needs

- loading, error and empty states
- light and dark mode, and 320 px width without cut-off text
- a label on every control for screen readers, and meaning that never depends on colour alone
- strings in `app/src/copy/en.ts`: short, kind, plain words

## Changing the design system

Any change here is a big change and needs everyone's approval: follow [`AGENTS.md`, section 4](../../AGENTS.md#4-big-changes-need-everyones-approval-first).

## What the checks catch

`npm test` in `app/` fails when a file adds a hard-coded colour, font size or corner radius, or imports `Text` or `Button` from React Native. It also fails on low contrast and when the app's token copy is out of date. Older exceptions, mostly the panda and share-card artwork, are counted in `app/src/theme/design-system.baseline.json`; those numbers may only go down.

The checks cannot judge layout, wording or whether a screen feels right. A person has to look.
