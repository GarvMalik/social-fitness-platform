# Product Strategy and Concept

| | |
|---|---|
| Status | v0.1, recommended direction for founder approval |
| Deliverables | C (product opportunity and positioning) and D (product concept) |
| Evidence | [Research dossier](../../reports/Social%20fitness%20app%20discovery.md) · [Product assessment](PRODUCT_ASSESSMENT.md) |
| Related | [MVP definition](MVP_DEFINITION.md) · [Business model](BUSINESS_MODEL.md) · [Design direction](../design/DESIGN_DIRECTION.md) · [Decision log](../governance/DECISION_LOG.md) |

> **Evidence status:** this strategy rests on desk research. Personas and jobs-to-be-done below are **provisional assumptions** until the interviews and pilot in the [user research plan](../research/USER_RESEARCH_PLAN.md) confirm or change them.

---

## 1. Strategy in one page

| | |
|---|---|
| **Vision** | Staying active is something friends do together, not a lonely fight with willpower. |
| **Mission** | Help small groups of friends keep each other moving, week after week, in a way that feels fair, kind and fun. |
| **Problem** | Friends who want to exercise more consistently together start with energy, but within weeks the group goes quiet. Shared counters in chats are manual; leaderboards reward the already-fit and quietly push others out; supportive chats alone don't change behaviour; and when someone falls behind, the visible failure makes it easier to stop than to come back. |
| **For whom (beachhead)** | Small friend groups (3–8 people) of young adults in Finland who already coordinate in WhatsApp or a similar chat, do a mix of activities, and include people at different fitness levels. The organiser is the key user. |
| **Value proposition** | *Everyone commits what fits them. The group wins together.* A short shared season where each person's showing up visibly counts, comparison is fair, missing a week is no drama, and checking in takes seconds. |
| **Positioning** | For small groups of friends who want to keep each other active, Talkoot is the shared-season app where everyone sets their own weekly commitment and the group succeeds together. Unlike GymRats, which is built around points and photo proof, or Strava, which centres on performance and charges every participant, Talkoot makes consistency count more than ability, keeps comparison fair and light, and never shames anyone for a missed week. |
| **What it is not** | Not a workout logger, coaching app, calorie or body tracker, public social network, corporate wellness platform, or place to stake money. |

*Talkoot is a working codename only.*

## 2. Product opportunity and target audience (Deliverable C)

### 2.1 The opportunity

Research found no product that offers **free** small friend groups all of the following at once ([assessment §3](PRODUCT_ASSESSMENT.md#3-what-is-weak-and-why-it-matters)):
- a collective target *combined with* individual commitments;
- fair counting of gym sessions alongside every other activity;
- comparison that is fair across abilities and doesn't depend on a points leaderboard;
- a no-shame approach to missed weeks.

Strava's Group Goal is subscriber-only and measures only time, distance and elevation. GymRats is competitive and proof-centred. HeiaHeia and YuMuuv combine individual and team targets, but sell to employers. The major platforms are 1:1 (Apple), shrinking (Google/Fitbit) or single-sport (Nike, Garmin).

This is a **niche opportunity, not a large untapped market**. The case for it rests on doing one job much better than generalists, growing through groups' own invitations, and keeping costs low.

### 2.2 Recommended beachhead segment

**Primary:** existing friend groups of 3–8 people, aged roughly 18–35, in Finland, who:
- already talk in a group chat (WhatsApp is used several times a day by half of Finns aged 15+, per a 2025 operator survey);
- do mixed activities (gym, running, ball sports, climbing, yoga);
- have mixed fitness levels;
- include someone willing to organise.

**Within it, the organiser** ("the spark") is the most important user: they create the group, choose the format, invite others, and are the most likely to pay.

**First channel: student communities.** Finland has a strong exercise culture (highest share of daily exercisers in the EU, 21%, Eurobarometer 2026), and students are a dense, networked, chat-heavy population (55% meet activity recommendations, KOTT 2024). Student and subject associations run social activities and team events. International students and workers provide an English-speaking early audience. *Liikkuva opiskelu* (Studies in Motion) is a national programme, and university sports services are potential allies. *(Assumption: student groups adopt and invite at higher rates. To test.)*

**Why not start elsewhere:**

| Segment | Why not first |
|---|---|
| Corporate wellness | Crowded in Finland (HeiaHeia, YuMuuv, others); long sales cycles; different product (admin reporting) |
| Endurance athletes | Well served by Strava; would expect automatic import (blocked by Strava's API terms) |
| Solo gym loggers | Well served by Hevy and Strong; no group |
| Beginners without a group | Need a group to get value; can be reached *through* friends who invite them |
| Under-16s | Regulatory direction (EU KIDS Act proposal) and age-of-consent complexity |

**Geography:** Finland is the **test market, not the whole market**. Ship in English and Finnish from day one. Don't build Finland-only features into the core. Swedish localisation is the natural next step (Finland's second official language, and the next Nordic market).

### 2.3 Provisional personas (assumptions, to validate)

| Persona | Situation | Wants | Fears |
|---|---|---|---|
| **The organiser** (Aino, 24, student) | Started a gym challenge in her friends' chat last spring; kept the count in her notes; it faded by May | Something that runs itself; everyone involved; fun moments | Nagging friends; being the only one posting; arguments about rules |
| **The steady one** (Mikko, 29, works in IT) | Gyms 3–4×/week; likes numbers | Recognition that consistency matters; a bit of competition | Fiddly logging; childish design |
| **The reluctant member** (Sara, 26) | Exercises once a week at best; joined because friends asked | To be part of it without being last; small wins | Being exposed as the least active; guilt messages |
| **The returner** (Jonas, 31) | Was active, fell off for a month after a busy period | An easy way back | Explaining himself; a wall of red |

*These are composites based on desk research and the founder's story, not interview findings.*

### 2.4 Jobs to be done (provisional)

| Who | Job |
|---|---|
| Organiser | *When my friends and I say we should all get fitter together, help me set something up in minutes that keeps everyone involved without me having to chase anyone, so the group actually follows through.* |
| Member | *When I've just finished a workout, let me tell my friends in seconds and see that it counted for the group.* |
| Less-active member | *When I'm the least fit person in the group, let me take part on my own terms without feeling judged, so I can belong and build a habit.* |
| Returner | *When I've fallen off for a while, let me get back in without embarrassment.* |
| Whole group | *When we reach something together, help us mark it so it feels like ours.* |

## 3. Product principles (refined from the brief)

| # | Principle | Change from the brief, and why |
|---|---|---|
| PP1 | **Group first.** Individual effort is always shown as part of something shared | Kept |
| PP2 | **Everyone counts.** Each person sets a commitment that fits them; the group succeeds when enough people meet theirs | *New.* Replaces "flexible goals" with a concrete mechanic that counters free-riding and ability gaps |
| PP3 | **Fair, light comparison, chosen by the group.** Compare consistency against each person's own commitment, and teams against teams. Individuals can always hide their position | *Changed* from "healthy competition". Evidence shows comparison drives lasting effect for many people, but not all (competition mainly helps extroverted, motivated people). The job is to make comparison fair and optional, not to remove it |
| PP4 | **Short seasons, long friendships.** Seasons of 4–8 weeks; the year is a memory, not the target | *New.* Counters drop-off over long horizons |
| PP5 | **Ten seconds to check in.** Never make ordinary participation complicated | Kept and quantified |
| PP6 | **Feed the chat, don't fight it.** Work with the group chat friends already use | *New* |
| PP7 | **No shame, ever.** Weekly cadence, no daily streaks, rest is normal, comebacks are celebrated | Strengthened |
| PP8 | **Private by default.** Private groups, optional photos, no location, minimal data, EU-hosted | Kept and made specific |
| PP9 | **Calm, crafted, adult.** Enjoyable without being childish | Kept |

## 4. What the product is, and what it isn't

| It is | It is not |
|---|---|
| A way for small groups of friends to run short shared seasons of exercise | A workout logger (sets, reps, splits). Hevy and Strava do this |
| Fast check-ins of *any* activity | A GPS tracker or performance analytics tool |
| A light feed of the group's activity with reactions and comments | A public social network, follower model or discovery feed |
| Fair, optional comparison inside a private group, and between teams | A global leaderboard |
| Weekly recaps and season keepsakes | An engagement machine optimised for time in app |
| Privacy-first and EU-hosted | An ad platform or data business |
| — | A calorie, weight or body tracker |
| — | A coaching or programming app |
| — | A betting or money-staking platform |

## 5. The product concept (Deliverable D)

### 5.1 The core loop

```mermaid
flowchart LR
  A[Organiser creates group<br/>+ season from template] --> B[Invites friends<br/>via WhatsApp link]
  B --> C[Each member sets a<br/>weekly commitment]
  C --> D[Members check in<br/>in ~10 seconds]
  D --> E[Group sees this week's<br/>band fill up]
  E --> F[Reactions, comments,<br/>gentle nudges]
  F --> D
  E --> G[Weekly recap<br/>shared to chat]
  G --> D
  G --> H[Season ends:<br/>recap + keepsake]
  H --> I[One-tap next season,<br/>adjust commitments]
  I --> C
```

### 5.2 The season (core unit)

- **Length:** 4–8 weeks, default 6. Templates: "New year, fresh start", "Semester season", "Summer bodies, not body goals", "Custom".
- **Personal weekly commitment:** each member picks how many sessions per week they commit to (for example 1–5). It can be changed for future weeks at any time, and the change is never announced as a downgrade.
- **What counts:** a session of any activity type that meets the group's simple rule (default: at least 20 minutes of intentional activity). One counted session per day by default.
- **The group's week:** shown as a band (the "season weave", see [design direction §7](../design/DESIGN_DIRECTION.md#7-signature-visual-candidates-to-explore)). A member's thread fills in when they meet their commitment. The week is a **"full week"** when every member meets their commitment, and a **"strong week"** when the group's threshold (default 75% of members) is met.
- **Season target:** the group aims for a number of strong weeks (for example 5 of 6). This gives a collective goal without letting one person carry everyone.
- **Collective total:** total sessions are shown as a celebratory number ("You've done 143 sessions together"). They are **not** the target, because a raw total invites free-riding.

### 5.3 Modes (the group chooses its atmosphere)

| Mode | What members see | Default? | MVP? |
|---|---|---|---|
| **Together** | Group band, season target, everyone's commitment status. No ranking | Default | ✓ |
| **Together + standings** | As Together, plus an optional consistency board (% of own commitment met this season). Each member can hide their own position | Option, off by default | ✓ *(pilot-gated)* |
| **Teams** | The group splits into 2+ teams; each team's share of commitments met is compared weekly. Cooperation inside teams, friendly rivalry between | Option. **Candidate default** if the pilot confirms the evidence | ✓ *(if the pilot supports it)* |

**Evidence note:** in interdependent groups, individual "beat the others" goals harmed group performance, while "my contribution to the group" goals helped. A shared team score alone was the weakest arm in two trials. Team-vs-team comparison produced the highest attendance in a student trial. If the pilot agrees, **Teams may become the default** and within-group standings stay a minor option. See [assessment: conflicting evidence on DH1](PRODUCT_ASSESSMENT.md#conflicting-evidence-on-dh1).
| **Group vs group** | Two friend groups compete over a season | Later | — |
| **Personal journey** | Each person pursues their own goal with encouragement; no group target | Later | — |

### 5.4 Check-in (the most frequent action)

1. Tap **Check in** (thumb zone on home; later a widget).
2. Activity type, pre-selected from the last one. One tap to change.
3. Optional: duration, note, photo. Visibility defaults to "this group".
4. Done: light haptic, immediate local feedback, then the server-confirmed result ("Counts for this week. 2 of 3 done"). One-tap "share to chat" card.

Backdating is allowed up to 48 hours (people forget), and offline check-ins sync later.

### 5.5 No-shame continuity

- **No daily streaks.** Consistency is weekly.
- **Planned rest weeks:** a member can mark a week as rest (illness, travel, exams). It is excluded from their commitment and from the group's threshold. The group only sees a neutral **"Paused"** label; the reason stays private, because a visible "sick" or "injured" status would itself be health data.
- **Missed weeks look neutral** (a plain thread, no red, no "you failed").
- **Comeback:** the first check-in after a gap triggers a group moment ("Jonas is back 👋"). Friends can react. The returner is offered a lighter commitment for the next week. *(Evidence: rewarding a return after a missed workout was among the effective nudges in a large gym megastudy; see dossier.)*
- **Notifications** never mention someone's inactivity to others, and never use guilt.

### 5.6 Social layer

- A group activity feed of check-ins, comebacks, milestones and the weekly recap.
- Reactions (a small set) and comments.
- **No feed outside groups, no followers, no public profiles** in the MVP.

### 5.7 Moments that matter

| Moment | What happens |
|---|---|
| A strong week | Small celebration in the recap; the week's row in the weave completes |
| A full week (everyone met their commitment) | A rarer, bigger moment, shareable to the chat |
| Season target reached | Season celebration screen (skippable, reduced-motion version), keepsake weave, highlights |
| Someone's comeback | Group notification and reactions |
| End of season (whatever the result) | Honest, kind recap: what we did together; suggestions for next season; one-tap renewal |

### 5.8 Organiser support

- Templates with sensible defaults (season length, threshold, eligibility rule).
- A goal helper that suggests a realistic season target from members' commitments.
- Co-admins; ownership transfer; a rules change log visible to everyone.
- An automatic weekly recap, so the organiser doesn't have to post updates.

## 6. Scoring and fairness rules (summary; detailed in Phase 2)

| Topic | Proposed rule |
|---|---|
| Daily cap | 1 counted session per member per day by default (group can allow 2). No points for intensity, calories, speed or distance |
| Eligibility | Group-level minimum duration (default 20 min) and activity list; "any activity" by default |
| Duplicates | Exact duplicates blocked (idempotency); overlapping check-ins flagged before submission |
| Late joiners | Join any time; commitments count from the first full week; season target pro-rated for teams |
| Leaving | Past check-ins remain in group history unless the person deletes them or their account (privacy rules in Phase 2) |
| Time zones | Each season has a home time zone; weeks run Monday–Sunday in that zone |
| Rest | Planned rest weeks are excluded from commitment and threshold calculations |
| Disputes | Any member can flag a check-in; admins decide; all decisions visible in the rules log |
| Admin changes | Rule changes apply to future weeks by default; retroactive changes require a confirmation and are logged |
| Ties | In Together mode ties don't matter. In standings and teams, ties are shown as ties |
| Audit | Every point-affecting change is an append-only ledger entry with an actor and reason |

## 7. Responsible gamification framework

Every mechanic must have a behavioural purpose, a known risk and a safeguard. Mechanics without one are not built.

| Mechanic | Purpose | Reward | Why it might work | Risk | Safeguard | Success metric |
|---|---|---|---|---|---|---|
| **Personal weekly commitment** | Make each person's contribution identifiable and achievable | Thread fills in; "done for the week" | Specific, self-chosen goals; autonomy (SDT); identifiability counters social loafing; individual goals framed as a contribution to the group help group performance | Over-ambitious commitments leading to failure | Suggest starting low; easy changes; no penalty for lowering; copy frames the commitment as "your part" of the group's week | % of members meeting their commitment; commitment changes up vs down |
| **Group week band / strong week** | Make collective success depend on many people, not one | Completed row; recap highlight | Collective goal with indispensability (Köhler effect) | Pressure on the last person to check in | No naming the "missing" person in notifications; threshold below 100% by default | Strong-week rate; drop-off of lowest contributors |
| **Season target** | A finish line that is near enough to stay salient | Season celebration and keepsake | Goal proximity; fresh starts | Losing motivation once the target is out of reach | Target in strong weeks (recoverable); honest but kind mid-season framing | Season completion; renewal rate |
| **Consistency standings** (optional) | Social comparison that is fair across abilities | Position on a board | Comparison was the strongest driver in trials | Discouragement; anxiety | Opt-in per group; each person can hide; measured against own commitment; no "last place" styling | Use rate; hide rate; drop-off after viewing |
| **Teams** (optional) | Rivalry between teams, cooperation inside them | Team week win | Team-vs-team comparison had the highest effect in Zhang et al. (2016) | Team blame | Teams balanced by commitment; team results only, no individual blame views | Active contributors in team vs non-team groups |
| **Reactions and comments** | Relatedness and encouragement | Social acknowledgement | Relatedness (SDT) | Feels obligatory; people judged by lack of reactions | Small reaction set; no public reaction counts on profiles | Reactions per check-in; reply rate |
| **Weekly recap** | Reflection; group identity; re-entry point | Shared summary | Feedback and celebration | Highlights only the most active members | Recap features comebacks and "everyone who showed up", not top scorers | Recap open and share rates |
| **Comeback welcome** | Make returning easy | Group welcome moment | Rewarding returns was among the effective nudges in a large gym megastudy | Rewarding lapses; awkwardness | Light-touch; returner can turn it off | Return rate after a missed week |
| **Planned rest weeks** | Protect recovery; prevent "what-the-hell" quitting | Nothing lost | Highlighting a broken streak causes drop-off; goals with a limited built-in "skip budget" (emergency reserves) improve attainment and rebound after a miss | Abuse to avoid accountability | Limited per season (for example 2), visible as "rest" to the group | Rest usage; return after rest |
| **Milestones (few)** | Mark real shared achievements | Group milestone moments | Celebration and meaning | Badge inflation; extrinsic crowding-out | A small number, all group-level, no collection grind | Milestone views; no effect on wellbeing complaints |
| **Season keepsake (weave)** | Memory and identity; reason to renew | Unique image of the season | Endowment and identity | Gaps feel like failure | Gaps are styled neutrally; design is attractive at any completion level | Share rate; renewal |

**Rejected or deferred mechanics:**

| Mechanic | Decision | Reason |
|---|---|---|
| Daily streaks | Rejected | Streak pressure; broken-streak disengagement |
| Points for intensity, calories, distance | Rejected | Rewards the already-fit; overtraining risk |
| XP and personal levels | Deferred | No clear purpose beyond engagement; evidence of novelty decay |
| Virtual world, mascot, avatar items | Deferred | Cost, childishness risk, unproven value |
| Loot boxes, random rewards, time-limited items | Rejected | Manipulative; consumer-protection direction |
| Public or global leaderboards | Rejected | Comparison with strangers; privacy |
| Money-staking | Rejected for now | Pressure, regulation, wellbeing |
| Notifications about others' inactivity | Rejected | Shame |

## 8. Evaluation of the brief's feature areas

| Area (brief §8) | Verdict | Notes |
|---|---|---|
| 8.1 Profiles | **Build minimal** | Name, photo or initials, optional short bio. No body data. Visible only to group members |
| 8.2 Groups and roles | **Build** | Owner, admin, member; transfer; leave; delete with safeguards |
| 8.3 Challenge creation | **Build simplified** | Templates + a few parameters. Advanced rules later |
| 8.4 Modes | **Build Together (+standings) and Teams if the pilot supports it**; later group vs group and personal journey | See §5.3 |
| 8.5 Activity logging | **Build manual, fast** | Health integrations after MVP (Apple Health, Health Connect only) |
| 8.6 Feed | **Build light** | Group-only; check-ins, comebacks, milestones, recap |
| 8.7 Leaderboards | **Optional, consistency-based** | Hide-able per person |
| 8.8 Gamification | **Minimal and purposeful** | §7 |
| 8.9 Retention | **Weekly recap, comeback, season renewal** | No shame |
| 8.10 Future | **Evaluate in Phase 7** | Group vs group, student community plans, integrations, group workout invitations |

## 9. North Star Metric (evaluation of the brief's proposal)

The brief proposes **active group-weeks**. This is a good choice: it measures the product's purpose (groups staying active together) rather than time in app. Recommended refinement:

> **Strong group-weeks:** the number of groups, in a given week, in which **at least 3 members and at least half of all members** met their personal commitment.

- Requiring 3+ members excludes pairs and solo use, which are a different product.
- "Met their commitment" ties the metric to the mechanic. "Logged anything" would reward low-commitment activity.
- Measured weekly. Reported as a count and as a share of groups that were active in the previous four weeks.

**Guardrail metrics** (must not get worse while the North Star rises):
- Reports of pressure or guilt in recap surveys.
- Share of members logging the maximum allowed every day for several weeks (possible over-exercise signal).
- Notification opt-out rate.
- Drop-off concentrated among the lowest contributors.

The full metric framework (acquisition, activation, engagement, retention, monetisation, wellbeing, trust and safety) is written in Phase 1 as `SUCCESS_METRICS.md`.

## 10. Decisions requested

See the [decision log](../governance/DECISION_LOG.md): D-001 (retain and adjust), D-002 (beachhead), D-003 (positioning), D-004 (core mechanic and modes), D-005 (no daily streaks, weekly cadence), D-006 (privacy defaults), D-018 (North Star refinement).
