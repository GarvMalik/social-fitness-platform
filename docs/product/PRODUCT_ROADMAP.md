# Project Execution Plan and Roadmap

| | |
|---|---|
| Status | Draft v0.1, proposed for founder approval |
| Deliverable | I (project execution plan) |
| Related | [User research plan](../research/USER_RESEARCH_PLAN.md) · [MVP definition](MVP_DEFINITION.md) · [Risk register](../security/RISK_REGISTER.md) · [Decision log](../governance/DECISION_LOG.md) · [Tech assessment](../engineering/TECH_STACK.md) · [Design direction](../design/DESIGN_DIRECTION.md) |

---

## 1. Planning assumptions

The team size, budget and available hours are **not yet known**, so this plan does not give calendar dates. Effort is expressed in relative sizes:

| Size | Meaning (rough guide for a team of 1–3 people) |
|---|---|
| S | Days |
| M | A few weeks |
| L | One to two months |
| XL | Several months |

**Assumption A-PLAN-1:** a small founding team (1–3 people), possibly with freelance design or engineering help. If the team is larger, phases 2–4 can overlap more. If there is a single founder, the concierge pilot (Phase 0/1) becomes even more important, because it is the cheapest way to learn.

**Decision to approve:** team composition and weekly capacity. Without these, no realistic timeline can be given ([D-012](../governance/DECISION_LOG.md)).

## 2. How the phases fit together

```mermaid
flowchart LR
  P0[Phase 0<br/>Discovery] --> G0{Gate 0}
  G0 --> P1[Phase 1<br/>Product definition<br/>+ concierge pilot]
  P1 --> G1{Gate 1}
  G1 --> P2[Phase 2<br/>Tech, security,<br/>privacy foundations]
  G1 --> P3[Phase 3<br/>Design foundations]
  P3 --> P4[Phase 4<br/>UX design +<br/>usability tests]
  P2 --> G2{Gate 2}
  P4 --> G2
  G2 --> P5[Phase 5<br/>MVP build]
  P5 --> P6[Phase 6<br/>Closed beta +<br/>validation]
  P6 --> G3{Gate 3}
  G3 --> P7[Phase 7<br/>Expansion]
```

Phases 2 and 3 run in parallel after Gate 1. Phase 4 can start on information architecture and wireframes before Phase 3 is finished, but high-fidelity screens wait for the design tokens and core components.

## 3. Phases

### Phase 0: Discovery (current stage)

| | |
|---|---|
| Goal | Understand the market, competitors, behavioural evidence and constraints well enough to choose a direction worth testing |
| Outputs | Research dossier · critical product assessment · opportunity and positioning · product concept · candidate MVP · business model hypotheses · preliminary tech assessment · design direction · this plan · risk register · user research plan |
| Relative effort | M |
| Dependencies | None |
| Main risks | Desk research overstates what we know about our own users; competitor information may change quickly |
| **Gate 0 exit criteria** | Founder approves (or amends) the decisions listed in the [stage summary](../STAGE_0_SUMMARY.md); research plan and pilot design approved; ethics and privacy notice for research reviewed |

### Phase 1: Product definition and validation

| | |
|---|---|
| Goal | Test the riskiest assumptions with real people before building, then write the product requirements |
| Activities | S2 interviews (20) · S3 survey · **S4 concierge pilot** with 6–10 friend groups (4–6 weeks) · synthesis · evidence-based personas and JTBD · PRD · MVP scope confirmation · success metrics · business model hypotheses refined |
| Outputs | `PERSONAS_AND_JTBD.md`, `PRD.md`, `FEATURE_PRIORITISATION.md`, `SUCCESS_METRICS.md`, updated hypothesis table |
| Relative effort | L (the pilot sets the calendar length) |
| Dependencies | Gate 0 |
| Main risks | Recruitment is slow; pilot engagement inflated by researcher involvement; confirmation bias |
| **Gate 1 exit criteria** | Pilot thresholds in the [research plan §12](../research/USER_RESEARCH_PLAN.md#12-decision-criteria-provisional-to-be-agreed-with-the-founder-before-s4-starts) are met or consciously overridden with a recorded reason · core mechanic (challenge format) chosen on evidence · MVP scope frozen · decision on target segment confirmed |

**Kill or pivot signal:** if fewer than 30% of pilot groups still have half their members active in week 4 and drop-off interviews show the cause is not something a product can change, stop and rethink before spending on design and engineering.

### Phase 2: Technical, security and privacy foundations

| | |
|---|---|
| Goal | Make the architecture, data model and privacy decisions that are expensive to change later |
| Activities | Stack ADRs (mobile, backend, hosting) · domain model and database schema · API design · auth and authorisation model · scoring ledger design · threat model (STRIDE) · security requirements (MASVS / ASVS mapping) · data inventory and classification · DPIA screening (likely a full DPIA) · processor inventory · retention policy · legal review of health-data classification and consent |
| Outputs | `TECH_STACK.md` (final), `SYSTEM_ARCHITECTURE.md`, `DATABASE_SCHEMA.md`, `API_SPECIFICATION.md`, `THREAT_MODEL.md`, `SECURITY_REQUIREMENTS.md`, `PRIVACY_ASSESSMENT.md`, `DATA_RETENTION_POLICY.md`, `ENGINEERING_DECISIONS.md` |
| Relative effort | M–L |
| Dependencies | Gate 1 (scope), legal/DPO availability |
| Main risks | Over-engineering; under-estimating health-data obligations; vendor choices with data-transfer issues |

A small **technical spike** is allowed during Phase 1 (for example, proving invite deep links and an idempotent check-in on the chosen stack), but nothing from it is kept without review.

### Phase 3: Design foundations

| | |
|---|---|
| Goal | Build the design system *before* screens, as the single source of truth |
| Activities | Brand and identity exploration (name, logo, signature visual) · design tokens (colour, type, spacing, radius, elevation, motion) · core components with all states · accessibility specification · iconography and illustration rules · governance and changelog |
| Outputs | `DESIGN_SYSTEM.md`, `DESIGN_TOKENS.json`, `COMPONENT_LIBRARY.md`, `DESIGN_PATTERNS.md`, `ICONOGRAPHY_GUIDELINES.md`, `MOTION_GUIDELINES.md`, `ACCESSIBILITY_GUIDELINES.md`, `DESIGN_CHANGELOG.md`, `DESIGN_DECISIONS.md`; Figma library with variables, if Figma is used |
| Relative effort | M–L |
| Dependencies | Gate 1; direction approved in [DESIGN_DIRECTION.md](../design/DESIGN_DIRECTION.md) |
| Main risks | Building an elaborate system before learning which components the MVP needs; generic look |

Scope the first version of the system to the components the MVP actually uses. Expand it as screens need more, following the governance process.

### Phase 4: UX design

| | |
|---|---|
| Goal | Design and test the complete MVP experience on real phones |
| Activities | Information architecture and navigation · user flows for the seven scenarios · wireframes · high-fidelity screens (iOS and Android differences noted) · interactive prototype · 3 rounds of usability testing (S5), including screen-reader users · design-system compliance audit after each flow |
| Outputs | `INFORMATION_ARCHITECTURE.md`, `USER_FLOWS.md`, prototype, usability reports |
| Relative effort | L |
| Dependencies | Phase 3 tokens and core components (for high fidelity) |
| **Gate 2 exit criteria** | Usability: ≥80% task success on the core tasks in the last round, with returning users logging an activity in ≤10 seconds · design-system audit passed · architecture, threat model and privacy assessment reviewed · legal items needed for beta resolved |

### Phase 5: MVP build

Build in **vertical slices** so that something testable exists early:

| Slice | Content | Why this order |
|---|---|---|
| 1 | Accounts, profile basics, create group, invite link, join from link (incl. deferred deep link after install) | Invites are the growth loop and the hardest flow to get right |
| 2 | Create challenge from template, personal commitment, check-in, server-side scoring ledger, group progress | Core loop |
| 3 | Group activity feed, reactions, comments | Social energy |
| 4 | Weekly recap, gentle reminders, push notifications with user control | Retention without pressure |
| 5 | Privacy settings, leaderboard visibility, report/block, account deletion, data export | Required for trust and store approval; built in, not bolted on |
| 6 | Store compliance, analytics (privacy-conscious), crash reporting, admin and moderation tools | Release readiness |

| | |
|---|---|
| Relative effort | XL |
| Dependencies | Gate 2 |
| Main risks | Scope creep; offline and time-zone edge cases in scoring; app review rejection |

### Phase 6: Testing and validation (closed beta)

| | |
|---|---|
| Goal | Prove the product keeps real groups active, safely |
| Activities | TestFlight / Google Play closed testing with 20–50 real groups · functional, device, accessibility and performance testing · security testing (SAST, dependency and secret scanning, API authorisation tests, mobile checks against MASVS; external penetration test before public launch) · retention and wellbeing measurement · iteration |
| Outputs | `QA_STRATEGY.md`, `TEST_CASES.md`, `SECURITY_AUDIT.md`, `RELEASE_CHECKLIST.md`, `KNOWN_ISSUES.md`, beta report |
| **Gate 3 exit criteria (provisional)** | Week-4 group activity in beta at least matches the concierge pilot's best variant · no open critical or high security findings · DPIA completed and accepted · wellbeing signals acceptable (few reports of pressure; see success metrics) |

### Phase 7: Expansion (only after Gate 3)

Candidates, each needing its own evidence: health integrations (Apple Health, Health Connect), team battles between groups, group progression visual, premium group plan, student community and sports club plans, gym partnerships. Each is evaluated on user value, cost, risk and business potential in `FEATURE_PRIORITISATION.md` before work starts.

## 4. Work that can run in parallel

| While this is happening... | ...this can run in parallel |
|---|---|
| Phase 1 interviews | Pilot recruitment; brand naming shortlist and trademark pre-check; tech spike on deep links |
| Phase 1 pilot weeks | Phase 2 data inventory draft; Phase 3 visual exploration (moodboards, type tests) |
| Phase 2 | Phase 3 |
| Phase 4 wireframes | Phase 3 components |
| Phase 5 slices | Security tests per slice; usability checks of built slices |

## 5. Continuous practices (all phases)

- **Decision log:** every substantial decision is recorded in [DECISION_LOG.md](../governance/DECISION_LOG.md) with context, alternatives, evidence and status.
- **Risk register:** reviewed at every gate ([RISK_REGISTER.md](../security/RISK_REGISTER.md)).
- **Design system governance:** no undocumented visual changes, from Phase 3 onwards.
- **Security and privacy by design:** threat model updated whenever a feature adds a new data type, entry point or third party.
- **Stage summaries:** each gate ends with a summary covering what was investigated, found, recommended and left uncertain, the artefacts, the risks, and the approvals needed.

## 6. What we are deliberately not planning yet

- Exact dates and budgets (team unknown).
- Phase 7 feature commitments.
- Fundraising strategy. This depends on Phase 1 evidence and the founder's goals.
