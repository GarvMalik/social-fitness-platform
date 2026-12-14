# Business Model and Monetisation (initial recommendation)

| | |
|---|---|
| Status | v0.1, hypotheses for founder approval. **No pricing is final until tested** |
| Deliverable | F (monetisation) |
| Evidence | [`research_notes/.../monetisation_market.md`](../../research_notes/Social%20fitness%20app%20discovery/monetisation_market.md) and [`competitors_*.md`](../../research_notes/Social%20fitness%20app%20discovery/). All sources accessed 2026-12-14 |
| Related | [Product strategy](PRODUCT_STRATEGY.md) · [MVP definition](MVP_DEFINITION.md) · [Risk register](../security/RISK_REGISTER.md) (BZ1–BZ4) · [Decision log](../governance/DECISION_LOG.md) (D-008) |

---

## 1. Summary

**[Recommendation]**
1. **Participation is free, permanently.** Nobody ever pays to join a friend's group, log activity, react, comment or see the group's progress.
2. **No monetisation in the MVP or closed beta.** First prove that groups stay active. Use a fake-door test to measure interest in paid features.
3. **First paid product: a group-level upgrade ("Group Plus") bought by one member for the whole group.** It sells *more ways to run the group* (custom rules, team formats, several concurrent challenges, richer season recaps and archives, admin tools). It does not sell access or remove anything people already have.
4. **Price hypothesis:** about €4.99/month or €39.99/year per group, to be tested. This is in the same range as single-user social fitness apps (GymRats €3.99/€39.99 in Finland) but covers the whole group.
5. **No advertising, no sale of data, no money-staking, no loot boxes or paid randomness.**
6. **Community plans** (student associations, sports clubs, small workplaces) are a *later* channel, explored after the consumer product works. Corporate wellness is a crowded market in Finland and should not lead.

**The honest economics:** at realistic conversion rates, consumer subscriptions alone support a very small team only at a scale of tens of thousands of active groups (see §6). This is normal for the category. It means costs must stay low, and the community-plan channel deserves serious testing in Phase 7.

## 2. Monetisation principles (proposed as decisions)

| # | Principle | Why |
|---|---|---|
| MP1 | Never charge for participation | Invites are the growth engine. A paywall on joining kills groups (Strava requires every Group Challenge participant to subscribe; this is our clearest contrast) |
| MP2 | Charge the people who get the extra value: organisers and groups that want more | Organisers carry the effort; a group-level purchase spreads cost naturally |
| MP3 | Don't paywall the things that keep groups healthy (weekly recap, comeback flow, privacy controls, basic progress) | Monetising retention mechanics creates bad incentives |
| MP4 | No ads, no data sale, no health data for marketing | Trust is a core differentiator. Apple's HealthKit rules also forbid advertising use of health data |
| MP5 | No artificial scarcity, countdown pressure or manipulative paywalls | User trust; the EU's consumer-protection direction (see dossier, legal section) |
| MP6 | Cancel in two taps; transparent renewal reminders | Consumer law and trust |
| MP7 | Revenue must never depend on people exercising more or more intensely | Avoids incentives that conflict with wellbeing |

## 3. Evidence summary

### 3.1 What comparable apps charge (Finnish App Store, Dec 2026)

| App | Model | Price (EUR) | Note |
|---|---|---|---|
| GymRats | Free tier (ads, max 2 active groups) + Pro per user | €3.99 / month, €39.99 / year (US: $3.99 / $32.99) | Closest analogue. Gates on *number of groups*, not on participation. Reportedly acquired by the gym chain Smart Fit in Aug 2026 (press report; close date unverified) |
| Daily Pact | Habit app with group plan | From $9.99 / month, one payer covers up to 200 people | The only per-group consumer pricing found |
| Hevy | Freemium per user | €3.49–4.49 / month, €26.49 / year, €89.99 lifetime | Gym logger with social feed |
| Strava | Subscription per user; Group Challenges subscriber-only | €10.99 / month, €69.99 / year | Family plan for up to 4 people exists (FI price unverified) |
| Apple Fitness+ | Subscription, shareable with family | €10.99 / month, €79.99 / year | Launched in Finland Dec 2025 |
| Garmin Connect+ | Subscription | €8.99 / month, €89.99 / year | Extra badges and challenges |
| Oura | Membership | €5.99 / month, €69.99 / year | Hardware-linked |
| Coaching apps (Fitbod, Ladder) | Subscription | €13–16 / month, €82–100 / year | Different value: programming content |

**Takeaway [Research]:** a social or challenge app without coaching content sits in the **€24–40 per year** cluster. Lifetime options at about 2.5–3.5× the annual price are common among indie fitness apps. **Almost no consumer fitness app prices by friend group** (one small habit app does), which is both an opening and an untested idea.

### 3.2 Conversion benchmarks (vendor data, global, mostly 2025)

| Metric (Health & Fitness) | Median | Source |
|---|---|---|
| Download → paid by day 35 | 2.9% (top quartile > 6.2%) | RevenueCat State of Subscription Apps 2026 |
| Trial → paid | 37.7% (Adapty: 35%) | RevenueCat 2026; Adapty 2026 |
| Revenue per install, day 60 | $0.66 | RevenueCat 2026 |
| Hard paywall vs freemium, trial conversion by day 35 | 10.7% vs 2.1% | RevenueCat 2026 |

Western Europe converts somewhat below North America across categories (2.0% vs 2.6% day-35 download-to-paid; no Health & Fitness split found). These are benchmarks from other apps' paywalls, **not forecasts for this product**.

### 3.3 Store and payment economics

- **Apple:** 15% commission in the Small Business Program. Under Apple's new EU terms (effective 1 Oct 2026), small developers pay 15% for in-app purchase and 10% for alternative payment or link-out *(secondary sources; confirm in Phase 2)*.
- **Google Play (EEA, from 30 June 2026):** 10% service fee + 5% billing fee on subscriptions, about 15% in total.
- **Finland's VAT is 25.5%.** The stores collect it for in-app purchases.
- **Worked example [Inference]:** a €39.99/year subscription leaves about **€27** net per year through either store, and about €27.5 via a web-checkout link. So a web checkout is **not worth the complexity** for consumers at our size. It is useful for invoiced community plans.
- **Tooling:** RevenueCat is free below $2.5k monthly tracked revenue, then 1%.

### 3.4 Channels in Finland

- **Employer exercise and culture benefit:** tax-free up to **€540 per year from 2026** (Finnish Tax Administration, announced 13 Oct 2026). The guidance covers the employee's own exercise. A tracking or challenge app **looks unlikely to qualify**, and no ruling was found. *(Needs confirmation from the Tax Administration or a benefit provider before any plan relies on it.)*
- **Corporate wellness challenges:** established players (HeiaHeia from about €708 per challenge or €115 per month; YuMuuv bills per active user). This is a crowded market. Don't lead with it.
- **Universities:** UniSport already lists HeiaHeia as a wellbeing service. *Liikkuva opiskelu* (Studies in Motion) is a free national programme. Student communities are better treated as an **acquisition channel** than as a revenue source at first.
- **Sponsorship:** Strava's sponsored challenges start at $30,000. Brands pay for reach we won't have for a long time. Not relevant before significant scale.

## 4. Options evaluated

| Option | User value | Trust risk | Fit | Verdict |
|---|---|---|---|---|
| A. Per-user premium (Strava/Hevy style) | Personal extras | Low | Weak: our value is in the group, and the people who'd pay (organisers) get little personal benefit | **Secondary option**, later |
| B. **Group upgrade bought by one member** | Better group experience for everyone | Low | Strong: matches who creates value and who cares most | **Recommended first** |
| C. Group upgrade funded by several members ("chip in", like Discord server boosts) | Shared cost | Low | Good fit, but split payments are awkward with store billing | Explore after B |
| D. Ad-supported free tier (GymRats) | None | High: conflicts with privacy positioning | Poor | **Reject** |
| E. Money-staking challenges (deposit contracts) | Strong commitment device for some people | High: pressure, possible gambling regulation, payment handling | Poor for friend groups | **Reject** for now *(any future version needs legal review)* |
| F. Cosmetic purchases (group themes, weave styles) | Small, expressive | Low if no randomness | Moderate | Optional add-on later, never random or time-limited |
| G. Community plans (student associations, clubs, small workplaces) | Organiser tools for larger communities | Medium: organisation reporting must protect individual privacy | Moderate; needs a product variant | **Phase 7 channel** |
| H. Sponsored challenges and brand partnerships | Possibly fun content | Medium | Needs scale | Later, with strict rules |
| I. Selling or sharing data | — | Unacceptable | — | **Never** |

## 5. Proposed free vs Group Plus split (hypothesis, to validate)

| Capability | Free | Group Plus |
|---|---|---|
| Join any number of groups; log activity; photos; reactions; comments | ✓ | ✓ |
| Create a group and invite friends | ✓ | ✓ |
| Season challenges from templates; group target + personal commitments | ✓ (one active challenge per group) | ✓ (several concurrent challenges) |
| Group progress, weekly recap, comeback flow, privacy controls | ✓ | ✓ |
| Basic leaderboard (optional, consistency-based) | ✓ | ✓ |
| Team format inside the group (two or more teams) | ✓ *(likely; see note)* | ✓ |
| Advanced custom scoring rules and activity weighting | Templates + simple weighting | Full rule editor |
| Several concurrent challenges per group | — | ✓ |
| Season archive with full history and printable or shareable season "weave" | Last season | All seasons, high-resolution |
| Admin tools (co-admins, join approval, member management, rules audit view) | Basic | Extended |
| Group identity (themes, weave colourways) | Default set | Extended set |

**Note on competition:** GymRats' free tier already includes unlimited participants, team challenges, custom scoring, chat and health-data sync (it charges for more than 2 active groups, for removing ads, and for custom verification rules). Paywalling team formats or basic custom scoring would make us look *less* generous than the closest competitor. Research also shows team-vs-team comparison is one of the strongest motivators (Zhang et al., 2016), so paywalling it could hurt outcomes. Group Plus therefore has to sell **depth, memory and convenience** (archive, keepsakes, concurrent challenges, admin tools, identity), not core mechanics.

Open questions: whether Group Plus is compelling *without* paywalling core mechanics; where the member limit for free groups should sit, if anywhere. **Both are tested in the pilot and beta before deciding.** ([Open], [Founder])

## 6. Unit economics and break-even scenarios

**All figures are illustrative arithmetic based on stated assumptions. They are not forecasts.**

### 6.1 Assumptions

| # | Assumption | Value | Basis |
|---|---|---|---|
| E1 | Net revenue per Group Plus per year | ≈ €27 | €39.99 incl. 25.5% VAT, minus 15% store fee (§3.3) |
| E2 | Average active members per group | 5 | The original idea's group; to measure |
| E3 | Share of active groups that pay | 5%, 10% or 15% scenarios | Unknown. The benchmark of 2.9% *per download* is not comparable, because one purchase covers a group |
| E4 | Infrastructure and tooling at ≤10k MAU | ≈ €100–400 per month | Tech assessment §9.5 (list prices) |
| E5 | Fully loaded cost of one full-time person in Finland | ≈ €6,000 per month | **Assumption only**, for illustration. Replace with real figures |

### 6.2 Scenarios

| Scenario | Annual cost to cover | Paying groups needed (at €27) | Active groups needed at 5% / 10% / 15% paying | Active users needed (× 5) |
|---|---|---|---|---|
| S1. Costs only (no salaries): infra, tools, store fees, small legal budget | ≈ €10,000 | ≈ 370 | 7,400 / 3,700 / 2,500 | ≈ 37k / 18.5k / 12.5k |
| S2. One full-time person + costs | ≈ €82,000 | ≈ 3,040 | 61k / 30k / 20k | ≈ 300k / 150k / 100k |
| S3. Three full-time people + costs | ≈ €226,000 | ≈ 8,400 | 168k / 84k / 56k | ≈ 840k / 420k / 280k |

**What this shows:**
- Covering running costs is achievable at modest scale.
- Paying even one salary from consumer subscriptions needs a six-figure active user base, unless conversion is much better than the category norm.
- Therefore: (1) keep the build small; (2) test whether groups really pay *per group* (if per-user premium converts better, revisit); (3) take the community-plan channel seriously once the core works; (4) any funding plan should assume a long path to profitability.

### 6.3 Acquisition cost

No reliable Health & Fitness cost-per-install figure for Europe was found (secondary estimates range from about $0.82 to $3.40). At a median revenue per install of $0.66 by day 60, **paid acquisition is unlikely to pay back early**. Growth has to come from invitations (each group brings 3–7 people) and community channels. A sustained viral coefficient above 1 is rare. Even a fraction of that, combined with group invites, matters a lot.

## 7. What we need to learn, and how

| Question | Method | When |
|---|---|---|
| Do organisers value the group-upgrade features enough to pay? | Interviews (organisers), fake-door "Upgrade group" in pilot and beta | Phase 1, Phase 6 |
| What price range is acceptable? | Van Westendorp in survey (weak signal); real price tests at launch | Phase 1, launch |
| Per-group vs per-user: which converts better? | A/B test at launch, if volume allows | Phase 7 |
| Do student associations or clubs want a community plan? | 5–8 exploratory interviews with association board members | Phase 1 (cheap to add) |
| Can a challenge app qualify for the exercise benefit? | Ask a benefit provider (Epassi, Edenred); tax advice | Before any B2B plan relies on it |

## 8. Decisions requested

- **D-008:** approve principles MP1–MP7, "no monetisation until the core is validated", and Group Plus as the first paid hypothesis.
- Confirm the rejection of ads, money-staking and data deals.
