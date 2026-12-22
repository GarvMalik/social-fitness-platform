# Talkoot game design v2: points, body map, goal modes, public groups

Status: built in the app on 18 December 2026 at the product owner's request. It supersedes parts of D-007 and
D-020 (see [decision log](../governance/DECISION_LOG.md) D-022 to D-026). It extends the responsible gamification
framework in [PRODUCT_STRATEGY.md §7](PRODUCT_STRATEGY.md#7-responsible-gamification-framework); it does not replace it.

## 1. What we are solving

The first build was calm and fair, but thin as a game: one counter (sessions against your own goal) and one
group outcome (strong week). The owner asked for:

- more ways for a group to set its goal, including **points for time trained** and **which muscles were trained**;
- a **gym-centred** check-in with a **body map** of what you trained;
- **public groups** you can discover and join, and a place to **talk** inside a group;
- more gamification overall, **without the dark patterns** (pressure, shame, cheating incentives like those seen on Strava).

## 2. Evidence we lean on

| Finding | Source | What we do with it |
|---|---|---|
| Competition-based gamification shifted users to extrinsic motivation and raised stress; self-exploration designs avoided this | Lancaster University SDT experiment (manuscript) | Cooperative goals by default; no rankings; personal badges are about exploration and variety |
| Social recognition and rewards can *crowd in* intrinsic motivation | Frontiers in Psychology 2024, gamified fitness apps | Reactions, group moments and badges are recognition, never punishment |
| Leaderboards on unverifiable data invite cheating (motorbikes on cycling segments, GPS spoofing, motor-pacing) | Road.cc, Cycling Weekly reporting on Strava | Points have hard caps, so cheating gains nothing; no public leaderboards; nothing to "win" against strangers |
| Shared cooperative quests (Duolingo Friends Quest): everyone's progress feeds one goal, short window | Duolingo product blog | Weekly group quest, in every goal mode |
| Muscle distribution body map is a much-loved gym feature | Hevy feature pages | Body map in check-in, on your week and on the group's week |
| Planned skips ("emergency reserves") and celebrating returns improve persistence; broken streaks cause drop-off | Existing strategy dossier (megastudy, D-005) | Rest weeks, comeback moments, no daily streaks, unchanged |

## 3. Design principles for the game layer

1. **Showing up is worth the most.** The biggest part of every check-in's points is the flat "show up" part.
2. **Caps beat policing.** Every source of points has a ceiling, so there is no reason to inflate numbers. We don't verify, so we make verification unnecessary.
3. **Together, not against.** Goals are group goals. There is no ranking, and the app never shows points per person: groups see totals and who did their part. Lists are never sorted by points.
4. **Freedom to relax.** Calm mode turns the whole game layer off for you. Nobody is told who "let the group down".
5. **Variety over volume.** Bonuses reward training different things, not training longer or harder.
6. **Private by default.** Public groups exist, but your check-ins only reach them when you choose to share there.

## 4. Points ("effort points")

Calculated **on the server** when a check-in is logged, and only for check-ins that count (one per local day per season, as before).

| Part | Rule | Max |
|---|---|---|
| Show up | Every counted check-in | 4 |
| Effort | 1 point per 15 moderate minutes; intensity (MET, by pace for walks, runs and rides) scales the minutes 0.75×–1.5×. No body weight, so it is the same for everyone. See `app/src/data/effort.ts` | 6 |
| Body bonus | 2 per big area (legs, back, chest, glutes), 1 per small area (shoulders, arms, core, cardio) | 4 |
| **Per day** | | **14** |

Why these numbers: a 30-minute walk earns 9 (4 show up + 2 time + 3 for legs and cardio), and a 2-hour gym
session earns at most 14. The gap between the casual and the most committed person on one day is about 2×, not 10×. Training
past 90 minutes or ticking every muscle gains little, so there is nothing to fake. Durations over 10 hours are rejected (existing check).

## 5. Body map

Eight areas, chosen to be readable on a phone, not anatomically complete:
**chest, back, shoulders, arms, core, glutes, legs, cardio**.

- Gym check-ins: tap areas on a front/back body figure (or chips, for screen readers).
- Other activities pre-fill sensible areas (run → legs + cardio, swim → back + shoulders + cardio, yoga → core,
  climb → back + arms). You can change them.
- "Your week" shows a heat map of what you trained. The group week shows the group's combined map.
- No body measurements, weights or photos of bodies are asked for (D-013 health-data minimisation still holds).

## 6. Group goal modes (chosen per season)

| Mode | Strong week when… | Good for |
|---|---|---|
| **Personal goals** (original) | enough members (50/75/100%) meet their own weekly session goal | Mixed-ability friend groups |
| **Team points** | the group's points reach the weekly target (suggested: members × 25) | Groups who like a number to chase |
| **Full body** | together the group covers N of the 8 body areas (6, 7 or all 8) | Gym crews; variety |

In every mode, "did your part" means at least one counted session (or your personal goal, if you set one), and a
**complete band** still means everyone did their part. The weave, quest card, season path and milestones work in all modes.

## 7. Progression that can't be lost

- **Group cabin:** all points a group ever earns build its cabin, level by level (Clearing, Foundation, Walls, Roof,
  Sauna, Jetty, Lake house, Village). It never goes down, so a bad week costs nothing.
- **Badges:** personal, private by default, and about exploring rather than grinding: first check-in, first photo,
  early bird, full body week, five kinds of activity, comeback, rested and back, cheerleader (gave 10 reactions),
  team player (part of 5 strong weeks), season finisher.
- No XP bar, no levels for people, no daily streaks, no leagues.

## 8. Freedom and anti-dark-pattern controls

| Risk | Control |
|---|---|
| Pressure, guilt | Calm mode (hides points, cabin, badges, quest countdowns, celebrations; a team-points quest shows only the bar and "in progress" / "reached"); rest weeks; no "you're last" |
| Comparison | No rankings anywhere; no per-person points on any screen (your own points are shown only to you) |
| Cheating | Caps per check-in and per day; one counted session per day; back-dating limited to 48 hours; no prizes outside the group |
| Overtraining | Time points stop at 90 minutes; copy celebrates rest |
| Notification nagging | Unchanged: few notifications, quiet hours, never about someone else missing |
| Celebration fatigue | Big moments only for group milestones; reduced motion respected; celebrations can be turned off |

## 9. Public groups and group chat

- A group is **private** (invite code only, as before) or **public** (listed in Discover; anyone 16+ can join).
  Only the owner can make a group public. Public groups hold up to 50 people; private groups up to 30.
- Discover shows only name, description, focus, colour, size and the current season. Nothing about members.
- **Your check-ins reach public groups only when you choose** ("Also share to public groups" in check-in). Without
  that, strangers in a public group see that you checked in (it still counts), but not the details, note or photo.
- **Group chat ("Talk")**: plain text, members only, 1,000 characters, rate-limited, report and delete like comments.
  No direct messages between strangers.
- Moderation: every message, group and member can be reported (DSA notice-and-action). Admins can remove members and
  delete messages. Public groups raise the DSA exposure noted in risk L7; this is accepted by the owner for the beta.
</content>
</invoke>

## 10. Strength logger, routines and "your group still needs"

Added 18 to 22 December 2026. The gym logger follows the same rules as the rest of the game layer.

- **A workout is a check-in.** Finishing saves a normal gym check-in (same caps, daily limit and season rules) plus
  the set-by-set detail, which only you can read. Weights and reps never reach the group or any ranking.
- **Routines** are saved plans (exercises, set counts, rest). You can share one with your groups; mates can start
  it or keep a copy. A plan holds no numbers, so sharing it never shares anyone's results.
- **Your group still needs** (Full body groups only): when the group's week is partly covered, the start screen and
  the exercise picker suggest exercises for the untrained areas, preferring ones you already know. It is an
  invitation, never a reproach: it names areas, not people, stays silent on Monday morning (nothing covered yet) and
  when the week is complete, and is hidden in calm mode. When your workout covers the gap, it says so.
- **Offline is fine.** A workout finished without a connection waits on the phone and checks in by itself later.
  The client key makes the retry safe: it can never count twice. If the server refuses it (for example older than
  48 hours), the detail stays on the phone and you are told why, calmly.
- **Exercise progress** is private and personal: a chart per exercise (best set, heaviest, volume; reps for
  bodyweight), personal bests and history, built only from your own log. A dip is framed as normal ("lighter weeks
  are part of getting stronger"), never as a loss.
- **Next step** suggests simple double progression: one more rep at the same weight until every working set reaches
  10, then the smallest weight step and back to 8. After six weeks away it suggests repeating last time. "Use" fills
  only untouched working sets; warm-ups and anything you typed stay as they are. It is a suggestion, never a target.

## 11. Lift together live

- **Opt-in, asked once** inside your first workout ("Train together live?"), changeable from the workout header and
  Settings → Privacy. While on, friends in your **private** groups see that you're training, for how long, and the
  exercise you're on. Never weights, reps or location; strangers in public groups never see it.
- It ends when you finish or discard, and fades on its own three minutes after the app stops sending a heartbeat.
- **Cheers**: a friend can send 💪 👏 ❤️ 😄 while you train, at most three per workout from each friend, so it stays
  a nudge of warmth and not a stream of pings. They arrive as a quiet toast and gather in a "Cheers" strip.
- No push notifications, no "X is training, why aren't you?" and nothing shown when nobody is training.

## 12. Training together (group summary)

- A group's week (or last week) of logged strength workouts, opened from the group page. Shows how much the group
  lifted together, with a playful size ("about the weight of 8.5 cars", left out in calm mode), workouts, sets, time,
  the body areas covered (and "room for" the rest, never "missed"), group favourite exercises and who trained.
- **Trained at the same time** merges workouts that overlapped by at least 10 minutes on the same day into one
  moment ("You, Aino and Mikko · Monday"). It celebrates showing up together without any live tracking.
- Privacy: computed on the server from check-ins shared with the group; only totals, never anyone's weights or reps.
  Group volume appears only when three or more people contributed, so nobody's own number can be worked out.
  Favourites list only library exercises that two or more people did (custom exercise names stay private).
- People who didn't train are simply not listed: no "missing" list, no ranking by volume.
