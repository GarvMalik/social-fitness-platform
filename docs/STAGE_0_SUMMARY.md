# Stage 0 (Discovery): Summary and Gate 0 Decisions

| | |
|---|---|
| Date | 2026-12-14 |
| Stage | Phase 0, Discovery: first assignment (deliverables A–J) |
| Status | **Gate 0 partly approved (2026-12-14):** D-001 and D-015 approved; other items open |

---

## 1. What was investigated

Desk research only, with all sources accessed 2026-12-14. Seven research threads:
1. Direct group-challenge competitors (GymRats, HeiaHeia, YuMuuv, "FitRats", Stridekick, Pacer and others)
2. Major platforms (Strava, Hevy, Apple, Google/Fitbit, Garmin, Nike) and design precedents (Gentler Streak, Habitica, Finch and others)
3. User problems and drop-off evidence
4. Behavioural science (motivation, goals, social influence, competition vs cooperation, gamification, streaks, habits, comebacks)
5. EU, Finnish and app-platform rules (GDPR health data, ePrivacy, DSA, consumer law, accessibility, children, store rules, fitness APIs)
6. Technology and security (frameworks, backends, EU hosting, standards, costs)
7. Business model (pricing, conversion benchmarks, store economics, Finnish channels, market size)

**Not done:** primary user research (no interviews, surveys or tests yet), hands-on testing of competitor apps, and direct reading of Reddit (the research tools could not access it).

## 2. What was discovered (headline findings)

1. **The idea as described already exists.** GymRats does structured group challenges with check-ins, teams and custom scoring, mostly for free (about 3.5M Android downloads). It was reportedly bought by the gym chain Smart Fit in August 2026. Strava now has private Group Challenges with a cooperative "Group Goal", but every participant must subscribe and only time, distance and elevation count. "FitRats" does not exist as a fitness app.
2. **There is still a real gap.** No free consumer product found lets a small friend group combine a collective target with individual commitments, count gym sessions fairly alongside other activities, and avoid a points-leaderboard culture.
3. **The evidence challenges the "supportive group chat" model.**
   - In a 790-person trial, a team chat with visible attendance did slightly worse than no intervention, while anonymous rankings and team-vs-team comparison roughly doubled attendance.
   - In STEP UP, competition was the only arm with a lasting effect.
   - A shared team score alone was the weakest format in two Penn trials.
   - In interdependent groups, "beat the others" goals hurt group performance, while "maximise my contribution to the group" goals helped.
   - Effects vary between people: competition mainly helps extroverted, motivated people.
   - **Conclusion: comparison is a key driver. It needs to be fair, chosen by the group and preferably team-based, not removed.**
4. **Drop-off is structural.** Gym memberships have big risk points at months 1–2 and 12–13. About 70% of lifestyle-app users stop within 100 days. Year-long targets are too long to stay salient.
5. **Strava data cannot power group features.** Its API terms only allow showing a user's data to that same user. Apple Health and Health Connect are the only viable integration routes (Google Fit ends with 2026).
6. **Workout data may be health data** under the CJEU's broad reading. Plan for explicit consent, a DPIA and a legal review.
7. **Monetisation is hard in this category.** Comparable apps cost €24–40 per year; median conversion is about 3% of downloads. Consumer subscriptions alone fund a team only at large scale. Corporate wellness in Finland is crowded. The Finnish exercise benefit (€540 per year in 2026) probably doesn't cover challenge apps.
8. **Infrastructure is cheap.** Tens of euros per month at MVP scale. People's time is the real cost.

## 3. Recommendations

| Area | Recommendation | Document |
|---|---|---|
| Concept | **Retain, adjust, narrow.** Keep friends + shared goal + accountability; change the mechanic | [Assessment](product/PRODUCT_ASSESSMENT.md) |
| Mechanic | Personal weekly commitments, the group's "strong week", 4–8 week seasons, fair optional comparison, teams | [Strategy §5](product/PRODUCT_STRATEGY.md#5-the-product-concept-deliverable-d) |
| Audience | Small friend groups of young adults in Finland; organisers are key; student communities first; global-ready | [Strategy §2](product/PRODUCT_STRATEGY.md#2-product-opportunity-and-target-audience-deliverable-c) |
| Positioning | "Everyone commits what fits them. The group wins together." | [Strategy §1](product/PRODUCT_STRATEGY.md#1-strategy-in-one-page) |
| MVP | Small: seasons, commitments, ≤10-second check-in, group band, light feed, weekly recap, comebacks, privacy, moderation. No chat, payments, integrations, XP or mascot | [MVP](product/MVP_DEFINITION.md) |
| Validation | **A concierge pilot with 6–10 real groups before building** | [Research plan S4](research/USER_RESEARCH_PLAN.md) |
| Business | Free participation forever; no monetisation until validated; Group Plus as the first paid hypothesis; no ads | [Business model](product/BUSINESS_MODEL.md) |
| Technology | Cross-platform (React Native + Expo leading); Postgres-centred modular monolith; server-authoritative ledger; EU hosting | [Tech assessment](engineering/TECH_STACK.md) |
| Design | Calm, dense, kind, Nordic-crafted; dark mode first-class; explore the "season weave"; no mascot in MVP | [Design direction](design/DESIGN_DIRECTION.md) |
| Plan | Gate-based phases; pilot before build; design system before screens | [Execution plan](product/PRODUCT_ROADMAP.md) |

## 4. What remains uncertain

- Whether the "everyone counts" mechanic beats simpler formats **in friend groups**. Most evidence comes from strangers, students or employees.
- Whether friends will check in through an app at all, instead of just posting in the chat.
- Invite-to-active conversion from WhatsApp links.
- Willingness to pay, and whether per-group pricing works. There is almost no precedent.
- How competitors respond. GymRats under new ownership may change direction, and Strava may extend Group Goals.
- The legal classification of check-in data and the effect of the *Russmedia* judgment on private groups.
- Team size, budget and runway (D-012).

## 5. Artefacts created

- [README / knowledge-base index](../README.md)
- [Research dossier](../reports/Social%20fitness%20app%20discovery.md) and [research notes](../research_notes/Social%20fitness%20app%20discovery/)
- [User research plan](research/USER_RESEARCH_PLAN.md)
- [Product assessment](product/PRODUCT_ASSESSMENT.md) · [Product strategy and concept](product/PRODUCT_STRATEGY.md) · [MVP definition](product/MVP_DEFINITION.md) · [Business model](product/BUSINESS_MODEL.md) · [Execution plan](product/PRODUCT_ROADMAP.md)
- [Design direction](design/DESIGN_DIRECTION.md)
- [Preliminary technical assessment](engineering/TECH_STACK.md)
- [Risk register](security/RISK_REGISTER.md)
- [Decision log](governance/DECISION_LOG.md)

## 6. Top risks

| ID | Risk | Score |
|---|---|---|
| P1 | The mechanic doesn't keep groups active beyond the novelty weeks | 20 |
| U2 | Invited friends don't make it from link to first check-in | 20 |
| P2 | Not different enough from GymRats or a WhatsApp group | 16 |
| BZ1 | Willingness to pay too low | 16 |
| L1 | Health-data classification handled incorrectly | 16 |
| U1 | Checking in is slower than posting in the chat | 16 |
| L6 | Third-party API terms block integrations (confirmed for Strava) | 15 |
| S1 | Broken access control exposes private group data | 15 |

Full list: [risk register](security/RISK_REGISTER.md).

## 7. Decisions requiring founder approval (Gate 0)

**Needed now, before Phase 1 starts:**
1. ✅ **D-001:** retain, adjust and narrow the concept. *Approved 2026-12-14.*
2. ↪️ **D-015** was approved, then **superseded by D-021** (2026-12-14): go straight to development and validate in a closed beta. Still open: the [research plan](research/USER_RESEARCH_PLAN.md), including its provisional decision thresholds (§12) and participant incentives.
3. **D-002:** beachhead segment and student-community channel.
4. **D-012:** team composition, weekly capacity, budget and runway *(information needed)*.
5. A budget for a qualified **legal or DPO review** before beta (D-013), and for research ethics and privacy-notice review before recruitment.

**Needed before Gate 1 (can be approved now provisionally):**
D-003 positioning · D-004 core mechanic · D-005 no streaks · D-006 privacy defaults · D-007 MVP scope · D-008 monetisation principles · D-016 minimum age · D-018 North Star · D-019 languages · D-020 no chat.

**Needed before Phases 2 and 3:**
D-009 design direction · D-010 mobile stack · D-011 backend architecture · D-014 integrations.
