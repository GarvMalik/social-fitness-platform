# Working on Talkoot together

The rules are in [`AGENTS.md`](AGENTS.md). Read them once yourself; your AI tool should read them every time. This page is how to get started.

## Set up

You need [Git](https://git-scm.com) and [Node.js](https://nodejs.org) 24 or newer.

```bash
git clone https://github.com/GarvMalik/social-fitness-platform.git
```
```bash
cd social-fitness-platform/app && npm ci
```
```bash
npx expo start --web
```

Without any keys the app opens in **demo mode** with sample people and groups. That is enough for most work, and nothing you do there touches real users.

To use the real backend, copy `app/.env.example` to `app/.env.local` and ask Garv for the two values. Never commit that file.

## Start your AI tool

Open the **whole repository folder**, not only `app/`, so the tool finds `AGENTS.md`. Most tools read it by themselves. To be sure, begin with:

> Read AGENTS.md and docs/design/DESIGN_SYSTEM.md. Tell me whether what I ask for is a big change before you write any code.

## Make a change

1. Update `main` and make a branch: `git switch main && git pull && git switch -c my-change`
2. Build it and look at it in the browser.
3. Run the checks: `cd app && npm run check`
4. Push the branch and open a pull request. The checks run again on GitHub.
5. Merge when the checks are green. A big change also needs approval.

## Big changes

Design system, navigation, database, points, privacy, characters, new dependencies: open an issue with the **Big change** form first and wait until everyone agrees. The full list and steps are in [`AGENTS.md`, section 4](AGENTS.md#4-big-changes-need-everyones-approval-first).

## Adding a person

1. Repository **Settings > Collaborators > Add people**.
2. Add their GitHub name to every line of [`.github/CODEOWNERS`](.github/CODEOWNERS).
3. With three or more people, raise the required approvals in **Settings > Rules** to the number of people minus one.
