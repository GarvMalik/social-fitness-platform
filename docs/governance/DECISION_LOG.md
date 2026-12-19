# Decision Log

Every substantial product, design, architecture, security and privacy decision is recorded here. Technical decisions will also get full architecture decision records (ADRs) in Phase 2.

**Status values:** `Proposed` (awaiting founder approval) · `Approved` · `Rejected` · `Superseded` · `Needs input` (founder information required).

All decisions below were proposed on **2026-12-14** at the end of Phase 0 (Discovery). D-001 and D-015 were approved by the founder on 2026-12-14; the rest are still proposed.

## Summary

| ID | Decision | Area | Reversibility | Status |
|---|---|---|---|---|
| [D-001](#d-001-retain-the-core-concept-adjust-the-mechanic-narrow-the-audience) | Retain the core concept, adjust the mechanic, narrow the audience | Product | Medium | **Approved 2026-12-14** |
| [D-002](#d-002-beachhead-segment-small-friend-groups-of-young-adults-in-finland-student-communities-as-first-channel) | Beachhead: small friend groups of young adults in Finland; student communities as first channel | Product | Easy | Proposed |
| [D-003](#d-003-positioning) | Positioning: "Everyone commits what fits them. The group wins together." | Product | Easy | Proposed |
| [D-004](#d-004-core-mechanic-personal-commitments-group-band-short-seasons) | Core mechanic: personal weekly commitments + group "strong weeks" + 4–8 week seasons; modes Together, Together + standings, Teams | Product | Medium | Proposed |
| [D-005](#d-005-no-daily-streaks-weekly-cadence-no-shame-design) | No daily streaks; weekly cadence; no-shame design | Product / behavioural | Easy | Proposed |
| [D-006](#d-006-privacy-defaults) | Privacy defaults: private groups only, optional photos, no location, EU hosting | Privacy | Hard to loosen later without trust cost | Proposed |
| [D-007](#d-007-mvp-scope-and-exclusions) | MVP scope and exclusions as in `MVP_DEFINITION.md` | Product | Medium | Proposed (freeze at Gate 1) |
| [D-008](#d-008-monetisation-principles-and-first-paid-hypothesis) | Monetisation principles; free participation; no monetisation before validation; Group Plus as first hypothesis | Business | Medium | Proposed |
| [D-009](#d-009-design-principles-and-direction) | Design principles and direction to explore | Design | Easy | Proposed |
| [D-010](#d-010-cross-platform-mobile-react-native--expo-as-leading-candidate) | Cross-platform mobile: React Native + Expo (TypeScript) | Engineering | Hard after build starts | **Approved 2026-12-14** |
| [D-011](#d-011-postgres-centred-modular-monolith-server-authoritative-ledger) | Supabase (Stockholm) as managed Postgres, auth and storage; server-authoritative append-only ledger via server functions; no microservices | Engineering | Hard after build starts | **Approved 2026-12-14** |
| [D-012](#d-012-team-composition-and-capacity) | Team composition and capacity: Claude builds in this repository, founder reviews | Organisation | — | **Decided 2026-12-14** (budget and runway still unknown) |
| [D-013](#d-013-treat-activity-data-as-potential-health-data) | Treat activity data as potential health data (explicit consent, DPIA, legal review) | Privacy / legal | Easy to relax, hard to tighten | Proposed |
| [D-014](#d-014-integrations-after-mvp-strava-excluded) | Health integrations after MVP; Apple Health and Health Connect only; Strava excluded | Engineering / legal | Easy | Proposed |
| [D-015](#d-015-run-a-concierge-pilot-before-building) | Run a concierge pilot before building | Process | Easy | **Superseded by D-021** |
| [D-016](#d-016-minimum-age-16) | Minimum age 16 at launch | Legal / product | Medium | Proposed |
| [D-017](#d-017-working-codename-talkoot) | Working codename "Talkoot"; real name chosen in Phase 1 | Brand | Easy | Proposed |
| [D-018](#d-018-north-star-metric-strong-group-weeks) | North Star: strong group-weeks, with wellbeing guardrails | Metrics | Easy | Proposed |
| [D-019](#d-019-english-and-finnish-at-launch) | English and Finnish at launch | Product | Easy | Proposed |
| [D-020](#d-020-no-in-app-chat-in-the-mvp) | No in-app chat in the MVP | Product | Easy | Proposed |
| [D-021](#d-021-go-straight-to-development-validate-in-a-closed-beta) | Go straight to development; validate in a closed beta instead of a concierge pilot | Process | Easy | **Approved 2026-12-14** |
| [D-022](#d-022-character-system-panda-mascot-and-human-avatars-timing-and-scope) | Character system (panda mascot + human avatars): in the app now, behind a flag; amends D-009's "no mascot in the MVP" | Design / product | Easy (flag) | Approved (timing changed by founder) |

---

## D-001: Retain the core concept, adjust the mechanic, narrow the audience
- **Context:** The founder's idea is a structured version of a WhatsApp group with a shared yearly counter.
- **Decision:** Keep "friends, shared goal, accountability". Change the mechanic and narrow the audience (see D-002, D-004).
- **Alternatives:** (a) build as described; (b) pivot to corporate wellness; (c) pivot to a solo habit app; (d) abandon.
- **Evidence:** GymRats already serves the described idea, mostly free. A collective counter invites free-riding. A support-only chat condition underperformed control in Zhang et al. (2016). No free consumer app combines collective + individual targets for friend groups ([assessment](../product/PRODUCT_ASSESSMENT.md)).
- **Consequences:** Differentiation rests on the mechanic and its feel, which must be validated in the pilot.
- **Status:** Approved by the founder, 2026-12-14.

## D-002: Beachhead segment: small friend groups of young adults in Finland; student communities as first channel
- **Decision:** Target groups of 3–8 people aged about 18–35 in Finland; organisers as the key user; student communities as the first acquisition channel.
- **Alternatives:** corporate wellness; endurance athletes; general consumers in the US.
- **Evidence:** Finland's high exercise participation; WhatsApp ubiquity; crowded corporate segment; Strava covers endurance athletes ([strategy §2](../product/PRODUCT_STRATEGY.md#2-product-opportunity-and-target-audience-deliverable-c)).
- **Consequences:** The product must stay global-ready (English first). Finland is a test market.

## D-003: Positioning
- **Decision:** "Everyone commits what fits them. The group wins together." Positioned against performance-first (Strava) and proof-and-points (GymRats) products.
- **Consequences:** Copy, design and features must make consistency and fairness visible.

## D-004: Core mechanic: personal commitments, group band, short seasons
- **Decision:** Personal weekly commitments; the group's week is "strong" when a threshold of members meet theirs; season target counted in strong weeks; seasons of 4–8 weeks. Modes: Together (default), Together + standings (optional), Teams (if the pilot supports it).
- **Alternatives:** collective total only; points leaderboard; individual goals only.
- **Evidence:** Köhler effect and social loafing research; STEP UP and Zhang et al. on comparison; drop-off over long horizons.
- **Consequences:** The scoring engine is built around commitments and weeks, not points. A raw total is shown for celebration only.

## D-005: No daily streaks, weekly cadence, no-shame design
- **Decision:** No daily streaks; planned rest weeks; neutral missed weeks; comeback moments; no notifications about others' inactivity.
- **Evidence:** Broken-streak disengagement research; comeback nudges in the gym megastudy; Gentler Streak precedent.
- **Consequences:** Some short-term engagement levers are deliberately not used.

## D-006: Privacy defaults
- **Decision:** Private, invite-only groups; no public profiles; photos optional with metadata stripped; no location collection; minimal profile; EU hosting for primary data; no ads or data sale.
- **Consequences:** No public discovery growth channel. Strengthens trust positioning and reduces DSA and DPIA scope.

## D-007: MVP scope and exclusions
- **Decision:** As in [MVP definition](../product/MVP_DEFINITION.md). "Should" items are decided by pilot evidence.
- **Consequences:** Scope is frozen at Gate 1. Additions need an evidence case.

## D-008: Monetisation principles and first paid hypothesis
- **Decision:** Principles MP1–MP7. No monetisation until the core is validated. Group Plus (one member pays for group-level depth) is the first paid hypothesis. No ads, data deals or money-staking.
- **Evidence:** Category pricing; GymRats' generous free tier; store economics; break-even scenarios ([business model](../product/BUSINESS_MODEL.md)).
- **Consequences:** A long path to revenue. Costs must stay low.

## D-009: Design principles and direction
- **Decision:** Approve the principles in [design direction §2](../design/DESIGN_DIRECTION.md#2-design-principles). Explore colour direction A first. Explore the "season weave" signature visual. No mascot in the MVP. Dark mode is first-class.
- **Consequences:** Phase 3 builds the design system from these principles.

## D-010: Cross-platform mobile; React Native + Expo as leading candidate
- **Decision:** Cross-platform, not two native codebases. React Native + Expo (TypeScript) as the leading candidate, Flutter as the alternative. Final choice made in a Phase 2 ADR after a spike (deep links, check-in offline queue, accessibility, weave rendering).
- **Evidence:** [Tech assessment §9.1](../engineering/TECH_STACK.md#91-mobile-framework-comparison-state-as-of-december-2026).
- **Consequences:** If the team's skills are in Dart or native, revisit.
- **Status:** Approved by the founder, 2026-12-14: React Native + Expo, TypeScript.

## D-011: Postgres-centred modular monolith; server-authoritative ledger
- **Decision:** One backend application with clear modules, on managed Postgres in an EU region. All scoring and membership changes go through trusted server code. Append-only points ledger. Postgres-backed job queue. No microservices.
- **Consequences:** If Supabase is used, client table writes are restricted and logic lives in server functions.
- **Status:** Approved by the founder, 2026-12-14: Supabase in the Stockholm region (eu-north-1). Scoring, membership and invite changes only through SECURITY DEFINER Postgres functions; ledger and aggregates read-only to clients.

## D-012: Team composition and capacity
- **Status:** Needs input from the founder: who is on the team, their skills, weekly hours, budget and runway.
- **Why it matters:** Timelines, stack choice (D-010) and how much of Phases 2–4 can run in parallel all depend on it.

## D-013: Treat activity data as potential health data
- **Decision:** Treat check-ins and related content as potentially special-category data. Use explicit consent for processing them; minimise fields; run a DPIA; get qualified legal or DPO review before beta.
- **Evidence:** CJEU's broad reading of health data (C-184/20, C-252/21, C-21/23); Russmedia (C-492/23) on sensitive data in user posts ([notes](../../research_notes/Social%20fitness%20app%20discovery/legal_privacy_platform_rules.md)).
- **Consequences:** Consent flows in onboarding; processor choices constrained; a legal budget is needed.

## D-014: Integrations after MVP; Strava excluded
- **Decision:** Manual logging in the MVP. Apple Health and Health Connect import later, with explicit consent and minimal data types. No Strava integration for group features.
- **Evidence:** Strava API Agreement (1 June 2026) only allows showing a user's data to that same user. Google Fit APIs end with 2026.
- **Conflicting recommendation (open):** the research dossier recommends Apple Health / Health Connect sync *first* to cut logging friction. This log recommends manual-only for the MVP: imported data is more clearly health data (explicit consent, DPIA scope), the libraries are community-maintained, and the pilot can test whether a ≤10-second manual check-in is enough. **Compromise proposal:** manual in the MVP, with health import as the first post-MVP feature, pulled into the MVP if the pilot shows logging friction is a main reason people stop. *Founder decision.*

## D-015: Run a concierge pilot before building
- **Decision:** Run the S4 pilot (6–10 groups, 4–6 weeks, variants V1–V4) before committing to design and build.
- **Consequences:** Adds weeks of calendar time but can save months of building the wrong mechanic.
- **Status:** Approved by the founder, 2026-12-14 (running the pilot before building). The research plan's details, namely the decision thresholds (§12) and participant incentives, are not yet separately approved.

## D-016: Minimum age 16
- **Decision:** Users must be 16 or older at launch. Research participants 18+.
- **Evidence:** Finnish digital age of consent is 13, but the EU KIDS Act proposal (17 Sept 2026) points to stricter rules for social features for minors.
- **Consequences:** Excludes younger students. Revisit when EU law settles.

## D-017: Working codename "Talkoot"
- **Decision:** Use "Talkoot" internally. Run naming and a trademark pre-check in Phase 1 before any brand work.

## D-018: North Star metric: strong group-weeks
- **Decision:** Refine the brief's "active group-weeks" to "groups in which ≥3 members and ≥50% of members met their personal commitment that week", with wellbeing guardrails ([strategy §9](../product/PRODUCT_STRATEGY.md#9-north-star-metric-evaluation-of-the-briefs-proposal)).

## D-019: English and Finnish at launch
- **Decision:** Ship both. Swedish next.

## D-020: No in-app chat in the MVP
- **Decision:** Use comments on check-ins plus sharing to the group's existing chat. Revisit if research shows strong demand.
- **Alternatives:** full group chat like GymRats.
- **Consequences:** Less moderation and build effort. Risk: users may expect chat.

## D-021: Go straight to development; validate in a closed beta
- **Date:** 2026-12-14. **Status:** Approved by the founder (supersedes D-015).
- **Decision:** Skip the concierge pilot and move into development. The core mechanic is validated with real groups in a closed beta instead.
- **Consequences (accepted):** The mechanic (D-004) is tested only after it is built, so a wrong mechanic costs build time rather than pilot weeks. "Should have" MVP items that were pilot-gated (teams, standings, share cards, goal helper, co-admins, dispute flag) now need a decision on judgement alone.
- **Mitigations:** Build the season engine so that modes (Together, Teams, standings) are configuration, not separate code; ship to a small closed beta (TestFlight / Play closed testing) as early as possible and treat the first 2–3 seasons as the pilot; keep the beta success criteria in `MVP_DEFINITION.md` §5 as the gate.

## D-022: Character system (panda mascot and human avatars): timing and scope
- **Date:** 2026-12-19.
- **Context:** The founder's character brief confirms a panda mascot and a customisable human avatar system. D-009 (proposed), the MVP definition and DESIGN_DIRECTION §6.6 exclude a mascot and avatars from the MVP because of cost, childishness risk and unproven value.
- **Decision (proposed):** Build the character system after slice 2 (seasons, commitments, check-ins), behind a feature flag. Initials remain the fallback avatar. The panda appears only in onboarding, empty states, group milestones and season completion. Evaluate in the closed beta (D-021). If approved, D-009's "no mascot in the MVP" is amended to "mascot limited to these placements, flag-gated".
- **Alternatives:** build now (decorates screens that don't exist yet); keep the D-009 exclusion (contradicts the founder's brief).
- **Evidence:** [Character art direction §1.2](../characters/CHARACTER_ART_DIRECTION.md#12-conflicts-with-earlier-decisions-must-be-resolved-not-ignored); the Rive feasibility spike ([guide](../characters/RIVE_IMPLEMENTATION_GUIDE.md)).
- **Details:** [CHARACTER_DECISIONS.md](../characters/CHARACTER_DECISIONS.md) (CD-001 to CD-008).
- **Status:** Founder decision, 2026-12-19: put the characters in the app now rather than after slice 2. Shipped as static SVG (avatar builder, avatars in member lists, panda in onboarding, the home empty state and the avatar prompt), behind `features.characters`. The Rive rig is not in the app yet. D-009's "no mascot in the MVP" is amended accordingly.
