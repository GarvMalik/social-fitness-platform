# Rules for everyone working on Talkoot, people and AI tools

Read this file before changing anything. It applies to every AI coding tool (Claude Code, Codex, Cursor, Copilot, Gemini and others) and to people. If a request conflicts with a rule here, say so and ask the person first.

Working in `app/`? Read [`app/AGENTS.md`](app/AGENTS.md) too: Expo has changed and your training data is probably out of date.

## 1. Read before you build

| Task | Read first |
|---|---|
| Any screen or component | [`docs/design/DESIGN_SYSTEM.md`](docs/design/DESIGN_SYSTEM.md) |
| Points, seasons, goals, gamification | [`docs/product/GAME_DESIGN.md`](docs/product/GAME_DESIGN.md) |
| Avatars or the panda | [`docs/characters/AVATAR_SYSTEM.md`](docs/characters/AVATAR_SYSTEM.md) |
| Database | `supabase/migrations/` and section 5 below |
| Anything that changes direction | [`docs/governance/DECISION_LOG.md`](docs/governance/DECISION_LOG.md) |

Search the existing code and the other branches before saying something is missing or building it again.

## 2. Design system

- Colours, type, spacing, radius and motion come from the theme (`@/theme`). Never write a hex colour, font size or corner radius in a screen.
- Use the shared components in `app/src/components/`. Use our `Text`, never React Native's.
- Every string a user sees goes in `app/src/copy/en.ts`.
- Every screen must work in light and dark mode, at 320 px width, with a 44 pt (iOS) or 48 dp (Android) touch target, a screen-reader label on every control, and reduced motion.
- If the design system lacks something, do not work around it in one screen. That is a big change: see section 4.

## 3. Product rules that must not be broken

- No daily streaks, no shaming, no red marks for missed days.
- Never use body weight for points. Points come from fair effort; calories are private and stay on the device.
- A rest week shows only as "Paused", never with a reason.
- Avatars are never tied to fitness performance. Mobility aids are never unlockable rewards. Using only an initial is always a valid choice.
- Check-ins reach public groups only when the author chooses to share them there.
- Minimum age is 16.

## 4. Big changes need everyone's approval first

A change is **big** if it touches any of these:

- design tokens, the look of a shared component, or a new shared component
- navigation or the main user flows
- the database, security rules, points or scoring
- privacy, or any rule in section 3
- characters, the logo or the name
- a new dependency, service, or app or build setting
- this file, the checks, or `.github/`

**AI tools: stop and ask before building a big change.** Do not decide it yourself, and one person's request is not everyone's approval. Then:

1. Open a GitHub issue with the "Big change" form: what, why, and which screens it affects.
2. Wait until every project member has agreed in the issue.
3. Make the change **at the source**, so the whole app gets it:
   - design value: `docs/design/DESIGN_TOKENS.json`, raise its `version`, then `cd app && npm run tokens`
   - component: the file in `app/src/components/`, never a copy for one screen
   - avatar art: `characters/explorations/lib/avatar.js`, then `cd app && npm run characters`
4. Search for every place that uses it, update them all in the same pull request, and look at those screens in light and dark mode.
5. Update `docs/design/DESIGN_SYSTEM.md` if design changed, and add an entry to the decision log.
6. Open the pull request and link the issue.

Everything else (a new screen from existing components, a bug fix, wording, tests) is a normal change and needs no issue.

## 5. Database

- Never edit or delete a migration that is on `main`. Add a new file.
- Never apply a migration to the live database without everyone's approval.
- Row-level security on every table. The app only reads tables; writes go through functions that check the signed-in user.
- Add tests in `supabase/tests/`.

## 6. Secrets and privacy

This repository is **public**. Never commit `.env.local`, passwords, tokens, personal emails, real user data or any Supabase secret or `service_role` key. The app may use only the publishable key.

## 7. How to work

- Never push to `main`. Work on a branch and open a pull request. Never merge for someone unless they ask.
- Keep a pull request to one subject.
- Run these before you say you are done, and report what you did not test:

```bash
cd app && npm run check
```
```bash
cd supabase/tests && npm test
```

- **Never make a check pass by weakening it.** Do not raise a number in `app/src/theme/design-system.baseline.json`, delete a test, or turn off a rule. Fix the code, or treat it as a big change.
