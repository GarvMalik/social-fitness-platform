# MVP Definition

| | |
|---|---|
| Status | v0.1, candidate scope. **Frozen only at Gate 1, after the concierge pilot** |
| Deliverable | E (MVP with prioritisation and exclusions) |
| Related | [Product strategy](PRODUCT_STRATEGY.md) · [Product assessment](PRODUCT_ASSESSMENT.md) · [Tech assessment](../engineering/TECH_STACK.md) · [Execution plan](PRODUCT_ROADMAP.md) · [Risk register](../security/RISK_REGISTER.md) |

---

## 1. What the MVP must prove

The MVP exists to answer one question with real behaviour:

> **Do small friend groups using "everyone counts" seasons stay active together for a whole season, and choose to start another?**

It also tests whether invitations from a group chat turn into active members (H6) and whether checking in is fast enough to compete with posting in the chat (H4).

The MVP is **not** meant to prove monetisation, scale, integrations or the full feature set.

## 2. Step zero: the MVP before the MVP

The cheapest MVP is the **concierge pilot** ([research plan S4](../research/USER_RESEARCH_PLAN.md#s4-concierge-pilot-the-challenge-without-the-app-610-real-friend-groups-46-weeks)): real groups, a real season, WhatsApp plus a manually updated scoreboard, no app. It tests the mechanic (DH1–DH4) in weeks for very little money. The scope below assumes the pilot results support the concept. If they don't, the scope changes.

## 3. Scope

### 3.1 Must have

| # | Capability | Detail | Why it's in |
|---|---|---|---|
| M1 | **Accounts** | Sign in with Apple, Google, or email one-time code. 16+ age confirmation. Display name and photo or initials | Entry. Apple 4.8 compliance. Minimal data |
| M2 | **Groups and invites** | Create a group (name, colour or image). Invite link (expiring, revocable, use-limited) that opens the group after install (deferred deep link), plus a web page with a join code as fallback. Roles: owner, admin, member. Leave, remove, transfer ownership, delete group | Invites are the growth engine (risk U2) |
| M3 | **Season set-up** | Templates; length 4–8 weeks; eligibility rule (minimum minutes, activity types); group threshold; season target in strong weeks; **Together** mode. One active season per group | Core mechanic (DH1, DH3) |
| M4 | **Personal weekly commitment** | Each member picks sessions per week; can change for future weeks; can mark a planned rest week (limited per season) | Core mechanic (DH1, DH4) |
| M5 | **Check-in** | Activity type (remembered), optional duration, note, photo; backdate up to 48 h; offline queue; idempotent; server decides what counts and says why; edit or delete own check-in | Most frequent action; ≤10-second target (H4) |
| M6 | **Group home** | This week's band (who has met their commitment; "not yet" is neutral); season progress; check-in button in the thumb zone; what changed since last visit | Shows the group's state at a glance |
| M7 | **Group feed** | Check-ins, comebacks, milestones, weekly recap; small reaction set; comments | Relatedness; social energy |
| M8 | **Weekly recap and season end** | In-app recap with a shareable image; season-end recap; one-tap "next season" with suggested commitment changes | Re-entry and renewal (DH3, DH5) |
| M9 | **Comeback moment** | First check-in after a gap creates a group moment; returner offered a lighter commitment | No-shame return (DH4) |
| M10 | **Notifications** | Weekly recap; digest of reactions and comments; an optional single reminder per week about *your own* commitment; quiet hours; per-type controls. Never about other people's inactivity | Retention without pressure |
| M11 | **Privacy and data rights** | Private groups only; per-check-in visibility (group, only me); photo metadata stripped; consent flows; in-app privacy settings; data export; in-app account deletion | Trust (DH6); GDPR; store requirements |
| M12 | **Safety and moderation** | Report check-ins, comments and members; block; admin removal; moderation queue; published contact details; statements of reasons for removals | Apple 1.2, Google UGC policy, DSA Arts. 16–17 |
| M13 | **Operations** | EU-hosted privacy-conscious analytics with consent; crash reporting (EU region); admin tooling for support | Learning and reliability |
| M14 | **Languages and accessibility** | English and Finnish. WCAG 2.2 AA baseline, screen readers, large text, reduced motion | Audience; inclusion; EAA readiness |

### 3.2 Should have (include if the pilot supports them)

| # | Capability | Condition for inclusion |
|---|---|---|
| S1 | **Optional consistency standings** with "hide my position" | Pilot V3/V2 shows comparison helps without discouraging |
| S2 | **Teams mode** inside a group | Pilot V4 outperforms V2 |
| S3 | **Share-to-chat check-in card** | Pilot shows groups keep using the chat (very likely) |
| S4 | **Goal helper** suggesting a season target from commitments | Organisers struggle to set targets in the pilot |
| S5 | **Co-admins and visible rules log** | Organiser burden appears in interviews |
| S6 | **Flag a check-in** (dispute flow) | Honesty concerns appear in the pilot |

### 3.3 Could have (first releases after MVP)

Home-screen widget and quick check-in from a notification · Apple Health and Health Connect import (explicit consent) · several concurrent seasons per group · full season archive · Swedish · group vs group · fake-door "Upgrade group" test · group workout invitations.

### 3.4 Explicitly excluded from the MVP

| Excluded | Why |
|---|---|
| Payments and subscriptions | Validate the core first. Fake-door test only ([business model](BUSINESS_MODEL.md)) |
| In-app group chat and direct messages | Groups already have WhatsApp; comments cover check-in conversations. Reduces moderation load. *Revisit if research shows strong demand* |
| Public profiles, followers, discovery feed, public groups | Privacy positioning; DSA and moderation scope |
| Strava import | Prohibited by Strava's API terms for showing data to others |
| GPS tracking, maps, location data of any kind | Privacy; DPIA trigger; not needed |
| Detailed workout logging (sets, reps, splits) | Not our job; Hevy and Strava do it |
| Calories, weight, heart rate, body measurements | Health-data minimisation; wellbeing risk |
| Video uploads | Storage, moderation and cost; photos are enough |
| Daily streaks, XP, levels, avatars, mascot, virtual world | See the [gamification framework](PRODUCT_STRATEGY.md#7-responsible-gamification-framework) |
| Advertising, sponsored content | Trust; principles MP4 and MP5 |
| AI recommendations | No evidence of need; adds AI Act and data questions |
| Organisation or corporate dashboards | Later channel |
| Web app (beyond the invite landing page) | Mobile-first |
| Users under 16 | Regulatory direction; age-of-consent complexity |

## 4. Prioritisation rationale

Each candidate was rated 1–3 (3 = best) on: user value · evidence · differentiation · effort (3 = low) · privacy and security risk (3 = low) · retention potential. These are judgements, not measurements.

| Candidate | Value | Evidence | Differentiation | Effort | Risk | Retention | Total | Decision |
|---|---|---|---|---|---|---|---|---|
| Personal commitments + group band | 3 | 2 | 3 | 2 | 3 | 3 | 16 | Must |
| Invite link with deferred deep link | 3 | 2 | 1 | 1 | 2 | 3 | 12 | Must (growth-critical despite effort) |
| Fast check-in, optional photo | 3 | 2 | 2 | 2 | 2 | 3 | 14 | Must |
| Weekly recap + share image | 3 | 2 | 3 | 2 | 3 | 3 | 16 | Must |
| Comeback moment + rest weeks | 3 | 2 | 3 | 3 | 3 | 3 | 17 | Must |
| Teams mode | 2 | 3 | 2 | 2 | 3 | 2 | 14 | Should (pilot-gated) |
| Consistency standings | 2 | 3 | 1 | 3 | 3 | 2 | 14 | Should (pilot-gated) |
| In-app chat | 2 | 1 | 1 | 1 | 1 | 2 | 8 | Exclude |
| Health integrations | 2 | 2 | 1 | 1 | 1 | 2 | 9 | Later |
| XP / levels / avatars | 1 | 1 | 1 | 1 | 3 | 1 | 8 | Exclude |
| Group vs group | 2 | 3 | 2 | 1 | 2 | 2 | 12 | Later |
| Payments (Group Plus) | 1 | 1 | 2 | 2 | 2 | 1 | 9 | After validation |

## 5. Success criteria for the closed beta (provisional; agree before beta)

| Area | Metric | Target (provisional) |
|---|---|---|
| Activation | Invited people who complete a first check-in within 72 hours of opening the link | ≥ 60% |
| Group activation | New groups with ≥3 members checked in during week 1 | ≥ 60% |
| North Star | Groups achieving a **strong group-week** in week 4 (≥3 members and ≥50% met commitment) | ≥ 50% of groups that started |
| Retention | Groups that start a next season within 14 days of finishing one | ≥ 40% |
| Comeback | Members who miss a week and check in again within the next 2 weeks | Baseline in beta; improve |
| Usability | Median check-in time for returning users | ≤ 10 s |
| Wellbeing guardrail | Members reporting the app made them feel guilty or pressured (recap survey) | < 10% |
| Reliability | Crash-free sessions | ≥ 99.5% |
| Trust | Critical or high security findings open at launch | 0 |

These targets are judgement calls to make the beta decision explicit, not industry benchmarks. Week-4 results are compared with the pilot's best variant.

## 6. Relative effort

| Area | Relative size |
|---|---|
| Accounts, profiles, groups, roles, invites and deep links | L |
| Season engine, commitments, check-ins, ledger, time zones, offline | L |
| Home, feed, reactions, comments | M |
| Recaps, share images, notifications | M |
| Privacy, export, deletion, consent | M |
| Moderation and admin tooling | S–M |
| Localisation, accessibility hardening, store compliance | M |
| **Total** | **XL** (several months for a small team; exact estimate needs team details) |

## 7. Open questions

1. Should the MVP include in-app chat? (Recommendation: no. Test demand.)
2. Should Teams be in the MVP or the first update? (Decide after the pilot.)
3. Default group threshold for a "strong week": 75% or "everyone but one"? (Test in pilot.)
4. Minimum group size for a season: 2 or 3? (Recommendation: 2 allowed, but metrics count 3+.)
5. Do we need any verification at all among friends, or is the flag flow enough? (Pilot.)
