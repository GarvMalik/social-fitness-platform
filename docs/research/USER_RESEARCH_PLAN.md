# User Research Plan

| | |
|---|---|
| Status | Draft v0.1, needs founder approval before recruitment starts |
| Stage | Phase 0 (Discovery) to Phase 1 (Product definition) |
| Owner | Product / UX Research |
| Related | [Product assessment](../product/PRODUCT_ASSESSMENT.md) · [Product strategy](../product/PRODUCT_STRATEGY.md) · [MVP definition](../product/MVP_DEFINITION.md) · [Risk register](../security/RISK_REGISTER.md) · [Decision log](../governance/DECISION_LOG.md) |

> **Important:** No primary user research has been conducted yet. Everything in the product documents about users comes from desk research (published studies, app-store reviews, forums) and is marked as such. This plan describes how we will collect primary evidence. Do not treat any persona or "user insight" as validated until it is supported by the studies below.

---

## 1. Why this research exists

The product idea came from one real friend group. That is a good origin, but it is one data point. Before we commit design and engineering effort, we need evidence on four questions where being wrong would be expensive:

| # | Riskiest assumption | Why it is risky | Study that tests it |
|---|---|---|---|
| RA1 | Friend groups that want to exercise together **fail mainly because coordination is manual**, not because the motivation fades for other reasons. | If motivation fades for reasons a tool cannot fix (life events, injury, mismatch of goals), a better counter will not help. | Interviews (S2), concierge pilot (S4) |
| RA2 | A **collective target plus a small personal commitment** keeps more members active than collective-only or leaderboard-only formats. | This is the core mechanic. Desk research suggests collective-only invites free-riding and ranking-only discourages weaker members, but we have not seen it in our audience. | Concierge pilot with format variants (S4) |
| RA3 | An invited friend will **install, join and log a first activity** from a WhatsApp link with very little friction. | Growth depends on invites. If invited friends do not convert, groups stay too small to create accountability. | Pilot funnel (S4), prototype usability tests (S5) |
| RA4 | **Group organisers** (not every member) will pay for group features. | Determines the business model. Members paying to participate would block invites. | Interviews (S2), survey (S3), fake-door test (S6) |

Secondary hypotheses are listed in section 3.

## 2. Research objectives

1. **RO1. Understand drop-off.** Explain *why people stop participating in fitness challenges even when they wanted to reach the goal*, at the individual and group level, including the exact moment and trigger.
2. **RO2. Understand current workarounds.** Document how friend groups currently run challenges (WhatsApp, Telegram, Discord, spreadsheets, Strava clubs, GymRats, Apple Watch competitions) and where each breaks.
3. **RO3. Understand competition and comfort.** Identify when comparison with friends motivates and when it discourages, especially in mixed-ability groups.
4. **RO4. Understand logging tolerance.** Find the maximum effort people accept to record a workout, and how they feel about photo proof, verification and honesty.
5. **RO5. Understand privacy comfort.** Learn what people will and will not share with friends (photos, location, duration, body data), and how this differs by segment.
6. **RO6. Understand invitation and growth.** Learn what makes someone invite friends, and what makes an invited friend actually join.
7. **RO7. Understand willingness to pay.** Learn who in a group would pay, for what, and how much, without asking people to predict their own purchases directly.

## 3. Hypotheses to test

Each hypothesis has an ID that the product documents refer to. Status values: `Untested`, `Supported`, `Weakened`, `Rejected`.

| ID | Hypothesis | Evidence so far (desk research only) | Status |
|---|---|---|---|
| H1 | Manual coordination (counting, reminding, chasing) is a major reason WhatsApp-based challenges fade. | Anecdotal forum evidence only. | Untested |
| H2 | Exercising "with" known friends (accountability, encouragement) increases weekly consistency for our target segments. | Mixed: social incentives help in trials, but effects depend on the design (see dossier, behavioural section). | Untested |
| H3 | Collective target + personal weekly commitment outperforms collective-only and ranking-only formats on week-4 and week-8 participation. | Theory-backed (Köhler effect, social loafing), not tested in our context. | Untested |
| H4 | A check-in that takes ≤10 seconds and does not require a photo produces more sustained logging than photo-required check-ins, without a meaningful rise in disputes. | Untested. GymRats-style photo check-ins are popular, so this may be wrong. | Untested |
| H5 | People who fall behind disengage because their failure is visible (last place, broken streak). A "no-shame return" design reduces this. | Supported in general research on broken streaks; untested here. | Untested |
| H6 | Invited friends reach a first check-in at a much higher rate when they can join a specific group directly from a link with minimal account setup. | Industry pattern; untested here. | Untested |
| H7 | Organisers will pay for group-level features; ordinary members will not pay merely to participate. | Untested. | Untested |
| H8 | Groups that finish a challenge want a natural "next season" and restart if it is offered at the right moment. | Untested. | Untested |
| H9 | Gym-goers value "a session counts" simplicity; endurance athletes expect automatic import and will not log manually twice. | Partly supported by competitor positioning; untested here. | Untested |
| H10 | In mixed-ability groups, members prefer shared achievement and consistency measures over performance rankings. | Mixed evidence: competition increased activity in some trials. | Untested |

## 4. Audience segments and quotas

We need contrast, not a representative sample. Quotas below are for interviews (S2). Some participants will qualify for more than one segment; count each person once against their *primary* segment.

| Segment | Definition (screening) | Interview quota | Why we need them |
|---|---|---|---|
| A. Friends who already exercise together | Currently in a group (≥3 people) that shares workouts or runs a challenge, in any tool | 4 | Closest to the original idea; best source on what breaks |
| B. Lapsed challenge participants | Joined a group fitness challenge or accountability group in the last 18 months and stopped before it ended | 4 | Primary source for RO1, the most important question |
| C. Beginners building a routine | Exercising <2 times per week on average, wants to do more, not currently in a programme | 3 | Most likely to be discouraged by rankings |
| D. Regular gym-goers | Gym ≥3 times per week for ≥6 months | 3 | Likely heavy loggers; may find "session counted" too simple |
| E. Solo exercisers | Exercises regularly, alone, does not share activity | 2 | Tests whether social features are wanted at all |
| F. Students / young adults (18–29) | Currently studying in Finland, or 18–29 | Overlap with A–E: at least 6 of the total 20 | Likely early adopters; student community channel |
| G. Users of Strava, Hevy or GymRats | Active use in the last 3 months | Overlap: at least 5 of the total 20, at least 2 GymRats users | Know competitors' strengths and frustrations |
| H. Group organisers | The person who started or runs a group challenge | Overlap: at least 5 of the total 20 | Organisers create groups and probably pay |

**Total interviews:** 20 (about 15 is usually where themes saturate in a focused study. We plan for 20 because the segments are diverse.)

**Exclusions:** under 18 (ethics and age-of-consent complexity at this stage); professional athletes and coaches (different needs, can be a later study); people working for a competitor.

**Diversity goals (not strict quotas):** a mix of genders, at least 4 non-Finnish-speaking residents of Finland (international students and workers are a large share of the likely early audience), a range of fitness levels, at least 2 participants who use assistive technology or have a disability or chronic condition that affects exercise.

## 5. Studies

### S1. Desk research (complete for this stage)
See the research dossier in [`reports/`](../../reports/) and the notes in [`research_notes/`](../../research_notes/).

### S2. Generative interviews (n = 20, 45–60 min, remote or in person)

- **Purpose:** RO1–RO7, with most of the time on RO1 and RO3.
- **Method:** Semi-structured interviews built around the **critical incident technique** ("tell me about the last time...") and **Jobs-to-be-Done switch questions** (push, pull, anxiety, habit). Avoid asking people to predict future behaviour or rate hypothetical features.
- **Who runs them:** One interviewer and one note-taker. Recorded only with consent.
- **Output:** Atomic notes in the evidence repository, tagged by segment and hypothesis.

### S3. Survey (target n ≈ 150–300, 6–8 minutes)

- **Purpose:** Measure how common the patterns from S2 are; screen for S4 pilot groups.
- **Channel:** Student unions, university sports services, gym community boards, relevant subreddits and Facebook groups in Finland, and snowball sampling through participants.
- **Limitation:** This is a convenience sample. It is not representative of Finland, so we use it for direction and segmentation, not for market sizing.
- **Run after S2** so the questions use participants' own language.

### S4. Concierge pilot: "the challenge without the app" (6–10 real friend groups, 4–6 weeks)

This is the most important study in this plan. It tests the core mechanic and the invitation loop **before we build anything**.

- **Set-up:** Recruit 6–10 existing friend groups of 3–8 people (mostly segments A, F, H). Each group runs a real challenge for 4–6 weeks.
- **Tooling (minimal):** The group's own WhatsApp group, plus a simple shared scoreboard page that the research team updates every day from members' messages or a one-tap web form. The research team sends a weekly recap message in the style the product would use.
- **Variants (between groups, assigned randomly where possible):**
  - V1 *Collective only*: a group target (for example "60 sessions in 6 weeks"), no individual ranking.
  - V2 *Collective + personal commitment*: same group target, and each member picks a weekly personal minimum (for example 2 sessions). Progress shows both.
  - V3 *Points leaderboard*: individual points ranking that also adds up to a group total.
  - V4 *Teams + commitments*: as V2, but the group is split into two teams whose share of commitments met is compared each week. Added after desk research showed team-vs-team comparison produced the highest attendance in a large student trial (Zhang et al., 2016). See [product assessment W3](../product/PRODUCT_ASSESSMENT.md#w3-support-alone-may-not-change-behaviour-comparison-can).
  - With only 6–10 groups, not every variant can be run with several groups. Prioritise V2 and V4 (the leading concept candidates), with at least one group each in V1 and V3 as comparisons. Treat the results as directional.
- **Optional comparison:** 2 groups use GymRats for the same period ("competitor as prototype"), so we can observe what an existing product already solves.
- **Measures:**
  - Weekly active contributors as a share of members (week 1 to week 6)
  - Check-ins per member per week, and how evenly they are spread across members
  - Time of first missed week, and what happened next
  - Number of disputes or doubts about honesty
  - Messages and reactions per check-in (social energy)
  - End-of-challenge survey (perceived motivation, pressure, enjoyment, fairness) and short exit interviews (15 min) with 1–2 people per group, **including at least one person who dropped off**
  - Whether the group wants to run another challenge (H8)
- **Ethics:** Participants can leave at any time without penalty. We never send shaming reminders. Payment for participation is not tied to how much exercise they do.
- **Limitations:** Small sample. The researcher's involvement and the Hawthorne effect will inflate engagement, so we compare variants with each other and do not read the absolute numbers as product forecasts.

### S5. Prototype usability tests (3 rounds of 5 participants)

Run on interactive prototypes during Phase 4, on real iOS and Android phones (not desktop browsers).

Core tasks:
1. You received this WhatsApp message from a friend. Join their group's challenge. *(Scenario 1: new user)*
2. You just finished a gym session. Let your group know. *(Scenario 3: logging, timed)*
3. Create a challenge for you and four friends: 100 sessions together by the end of June. *(Scenario 2: organiser)*
4. How close is your group to its goal, and how much have you contributed?
5. You've been away for two weeks. Get back into the challenge. *(Scenario 4: returning user)*
6. You don't want others to see where you are ranked. Change that. *(Scenario 7: unhealthy competition)*
7. Log a workout without sharing a photo or the duration. *(Scenario 6: privacy)*
8. Your group just reached its goal. What happens now? *(Scenario 5: celebration)*

At least one round includes screen-reader users (VoiceOver and TalkBack) and participants who use large text sizes.

Metrics: task success, time on task (logging target ≤10 s for a returning user), errors, Single Ease Question per task, and a short post-test interview.

### S6. Willingness-to-pay probe (during or after S4)

- **Van Westendorp price sensitivity questions** in the S3 survey for a defined bundle of group features. This only gives a rough range.
- **Fake-door test** in the pilot: an "Upgrade group" option that explains the features and price, records interest, and tells the person honestly that it is not available yet. No payment details are collected.
- Treat stated intent as a weak signal. Real conversion data from the MVP is what counts.

## 6. Screener (S2 / S3)

1. How old are you? *(exclude under 18)*
2. Where do you live? *(Finland / other EU / other)*
3. In a typical week over the last 3 months, how many times did you do intentional exercise of at least 20 minutes? *(0 / 1 / 2 / 3–4 / 5+)*
4. Which of these describe you? *(multiple choice)*
   - I currently share workouts or progress with friends (chat, app or in person)
   - In the last 18 months I joined a fitness challenge or accountability group with others
   - I started or organised a fitness challenge or group
   - I mostly exercise alone and don't share it
   - I'm trying to start exercising more regularly
5. *(If they joined a challenge)* Did it end with you still taking part? *(Yes, until the end / I stopped before the end / It fell apart for everyone / Still ongoing)*
6. Which apps have you used for exercise in the last 3 months? *(Strava, Hevy, GymRats, HeiaHeia, Apple Fitness/Watch, Garmin Connect, Polar Flow, Suunto, Sports Tracker, other, none)*
7. Which messaging apps do you use with friends? *(WhatsApp, Telegram, Messenger, iMessage, Discord, Signal, Snapchat, other)*
8. Are you currently a student? *(Yes, university / Yes, university of applied sciences / Yes, other / No)*
9. Do you work for a company that makes fitness or social apps? *(exclude yes)*
10. Optional: Do you use any assistive technology on your phone (screen reader, large text, switch control)?

## 7. Interview guide (S2, 45–60 minutes)

The interviewer adapts the order. The goal is stories about specific past events. Avoid "would you use...?" questions.

**Intro (3 min).** Purpose in neutral words ("we're learning how people exercise with others"). Consent, recording, right to stop, how the data is stored.

**Warm-up (5 min)**
- Tell me about the exercise you do right now. What does a normal week look like?
- How has that changed over the past two years?

**Exercise history and drop-off: RO1 (12 min)**
- Think of a time you were exercising regularly and then stopped. What was happening in your life then?
- What was the very first week you didn't go? What happened that week?
- What would have needed to be different for you to keep going? *(listen for: other people, schedule, injury, boredom, progress, shame)*
- When you came back to exercise after a break, what made you start again? How did it feel?

**Exercising with others: RO2, RO3 (12 min)**
- Tell me about the last time you exercised with or "together with" friends, in person or remotely.
- Have you ever been in a group chat or challenge about exercise? Walk me through how it started. Who started it?
- How did you share progress? Who kept count? Show me if you still have it. *(ask to see screenshots, with permission)*
- What happened to that group in the end? When did it get quiet? Why do you think it did?
- Was there ever a moment you felt behind the others? What did you do? What did others do?
- Has anyone ever made you feel bad, even jokingly, about not exercising? Have you done it to others?
- Did you prefer seeing who was "winning" or how the group was doing overall? Why?

**Logging and proof: RO4 (6 min)**
- How do you record workouts today, if at all? Show me the last one you recorded.
- How long does it take? When do you do it: before, during or after?
- In a challenge with friends, how would you know if someone was honest? Does that matter to you?
- How do you feel about posting a photo from the gym?

**Privacy: RO5 (5 min)**
- What would you never want a friend group to see about your exercise or body?
- Have you ever hidden or deleted an activity? Why?

**Invitations: RO6 (5 min)**
- Have you ever invited friends to a fitness app or challenge? What did you send them, and what happened?
- Think of the last app a friend asked you to install. Did you? What made the difference?

**Paying: RO7 (5 min)**
- Which apps or services related to exercise do you pay for now (gym, apps, classes, sports benefit)? How did you decide?
- In a group, who usually pays for shared things (a court booking, a subscription)? How is that settled?
- *(Organisers only)* If running the group took less effort, what would that be worth to you? *(follow up on specific features they mentioned, not a feature list)*

**Close (2 min).** Is there anything about exercising with others we haven't asked but should have? May we contact you about a small pilot?

### Organiser add-on (segment H, 5–10 min, replaces part of "Paying")
- Why did you start the group? What did you hope would happen?
- What did running it cost you in time or effort each week?
- What did you do when people went quiet?
- How did you set the goal and the rules? Were there arguments about them?

## 8. Survey outline (S3)

1. Screener items 1–8.
2. Exercise frequency now vs 12 months ago.
3. Past group challenge participation, how it ended, and the main reason it ended *(pick up to 2, options written from S2 themes, plus "other")*.
4. Comfort with sharing, by item: completing a workout / duration / type / photo of self / photo of environment / location / weight or body measures / ranking against friends *(5-point scale)*.
5. Preference between formats, shown as short descriptions without product names: shared group target / group target + personal weekly minimum / points ranking / personal goal with encouragement only.
6. Maximum acceptable logging effort *(under 5 s / ~10 s / ~30 s / a minute or more / only automatic)*.
7. Current paid fitness spending categories; employer sports benefit usage (for example ePassi or Smartum) *(yes/no)*.
8. Van Westendorp four-question block for a described "group plan".
9. Opt-in for pilot and interviews.

## 9. Recruitment

- **Channels (Finland first):** student unions and subject associations, university and UAS sports services, international student groups, gym and climbing-centre noticeboards (with permission), r/Finland and r/Suomi (following each subreddit's rules), LinkedIn and personal networks (no more than 25% of participants from the founder's own network, to limit bias), snowball referrals from pilot groups.
- **Incentives (proposal):** €25 gift card for a 60-minute interview; €15 per person for completing a pilot plus exit survey; prize draw for the survey. Paid regardless of exercise performance.
- **Languages:** English and Finnish. Materials translated by a native speaker.

## 10. Research ethics and data protection

Research data is personal data and may include health-related information, so it is handled with the same care as the product will be.

- Written informed consent, with a plain-language privacy notice for the research (controller, purpose, lawful basis, retention, rights). The legal basis and the notice must be reviewed before recruitment *(needs legal/DPO review)*.
- Collect the minimum: no body measurements, diagnoses or medication. If a participant volunteers health details, record only what the research question needs.
- Recordings stored in an EU-hosted, access-controlled location. Transcripts pseudonymised (participant IDs, no names). Recordings deleted after transcription and checking, within 3 months at most. Pseudonymised notes kept for 12 months, then reviewed.
- Screenshots of participants' group chats are collected only with consent from the participant, and identifying details of non-participants are redacted.
- Under-18s are excluded at this stage.

## 11. Synthesis

1. **Atomic evidence notes:** one observation per note, with source, segment, quote (or paraphrase) and hypothesis tags.
2. **Affinity mapping** within 48 hours of each batch of 4–5 interviews, so later interviews can probe emerging themes.
3. **JTBD forces analysis** for segments A, B and H (push of the current situation, pull of the new solution, anxieties, habits).
4. **Drop-off timeline:** a composite timeline of when and why people disengaged (RO1), separating individual triggers (illness, schedule, falling behind) from group triggers (organiser stops posting, one person dominates, rules disputes).
5. **Evidence strength rating** for each insight: *strong* (seen across segments and in behaviour), *moderate* (several people, self-reported), *weak* (one or two people, or only stated preference).
6. **Hypothesis update:** the status column in section 3 and the [decision log](../governance/DECISION_LOG.md) are updated, and any product requirement that rested on a rejected hypothesis is flagged.

**Repository:** a simple structured store (for example a spreadsheet or Notion database) hosted in the EU, with access limited to the research team.

## 12. Decision criteria (provisional, to be agreed with the founder before S4 starts)

These thresholds are judgement calls, set in advance so the results cannot be rationalised afterwards. They are not industry benchmarks.

| Signal from the concierge pilot (S4) | Continue as planned | Adjust | Stop and rethink |
|---|---|---|---|
| Share of groups where ≥50% of members still check in during week 4 | ≥ 60% | 30–59% | < 30% |
| Best variant vs worst variant, week-4 active contributors | Clear difference (directional) | No clear difference: the format matters less than expected; focus on other drivers | — |
| Groups that ask to run another challenge | ≥ 50% | 25–49% | < 25% |
| Invited members who log a first activity within 72 hours | ≥ 70% | 40–69% | < 40% |
| People who dropped off saying the format made them feel worse | < 10% | 10–25% | > 25% |

## 13. Sequence and effort (relative, not dated)

| Step | Depends on | Relative effort |
|---|---|---|
| Ethics and privacy notice review | — | Small |
| Recruitment and screener | Ethics review | Small to medium |
| S2 interviews (20) | Recruitment | Medium |
| S2 synthesis | S2 | Medium |
| S3 survey | S2 synthesis | Small |
| S4 concierge pilot (4–6 weeks of calendar time) | S2 synthesis, scoreboard set-up | Medium (spread over the weeks) |
| S5 usability rounds | Phase 4 prototypes | Medium per round |
| S6 WTP probe | S3, S4 | Small |

Interviews and pilot recruitment can run in parallel. The pilot can start once the first 8–10 interviews are synthesised.
