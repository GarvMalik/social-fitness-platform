# Risk Register

| | |
|---|---|
| Status | v0.1, initial register from discovery. Review at every stage gate |
| Deliverable | J (risk register) |
| Related | [Product assessment](../product/PRODUCT_ASSESSMENT.md) · [Tech assessment](../engineering/TECH_STACK.md) · [User research plan](../research/USER_RESEARCH_PLAN.md) · [Decision log](../governance/DECISION_LOG.md) |

**Scoring:** Likelihood (L) and Impact (I) on a 1–5 scale; Score = L × I. These are **team judgements at the discovery stage**, not measured probabilities. ≥15 = critical, 10–14 = high, 5–9 = medium, ≤4 = low.

**Status values:** `Open` (no mitigation yet) · `Mitigating` (plan in place) · `Monitoring` · `Closed`.

---

## 1. Top risks (score ≥ 15)

| ID | Risk | Score | Why it is critical | First mitigation |
|---|---|---|---|---|
| P1 | The core mechanic does not keep groups active beyond the novelty weeks | 20 | This is the product. If it fails, nothing else matters | Concierge pilot with format variants before any build |
| U2 | Invited friends don't make it from WhatsApp link to first check-in | 20 | Each group needs ≥3 active members; invites are the growth engine | Join-first onboarding; deferred deep links; web join page; measure the funnel in the pilot |
| P2 | Not different enough from GymRats or a WhatsApp group to make people switch | 16 | GymRats already covers group challenges; WhatsApp costs nothing | Differentiate on cooperative design, inclusivity, privacy and organiser effort; test in interviews and pilot |
| BZ1 | Willingness to pay too low to sustain the business | 16 | Consumer social fitness is a low-price category | Free participation; group-level premium; test WTP early; keep costs very low |
| L1 | Workout data treated as health data (GDPR Art. 9) and handled without a valid basis | 16 | Regulatory and trust risk in the launch market | Treat as potential health data from day one; explicit consent; DPIA; legal review before beta |

## 2. Full register

### Product (P)

| ID | Risk | L | I | Score | Mitigation | Early warning | Status |
|---|---|---|---|---|---|---|---|
| P1 | Core mechanic doesn't sustain participation beyond the first 2–4 weeks | 4 | 5 | 20 | Concierge pilot (S4) with variants; seasons of 4–8 weeks instead of one long year; weekly (not daily) cadence | Week-3 active contributors falling below 50% in pilot groups | Mitigating |
| P2 | Insufficient differentiation from GymRats, Strava group challenges or WhatsApp | 4 | 4 | 16 | Cooperative-first format; personal commitments; no-shame design; privacy; less organiser effort; "feed the chat" sharing | Interviewees describe the concept as "GymRats but…" with no strong pull | Open |
| P3 | Scope creep into a general tracker, social network or coaching app | 3 | 4 | 12 | Written "what it is not" list; MVP exclusions; every new feature needs an evidence case | Backlog filling with logging detail, nutrition, public profiles | Mitigating |
| P4 | Cold start: a solo user finds no value before friends join | 4 | 4 | 16 | Onboarding is group-first (create or join); personal "warm-up" mode only as a fallback; organiser tools to invite quickly | High share of users with no group after day 1 | Open |
| P5 | Groups die when the organiser loses interest | 4 | 4 | 16 | Shared admin roles; automatic weekly recaps so the organiser doesn't have to post; season templates; ownership transfer | Organiser inactivity precedes group inactivity in data | Open |
| P6 | End of a challenge becomes the point where everyone leaves | 4 | 3 | 12 | Season recap ritual and a one-tap "next season" with recommended adjustments | Few groups renew within 14 days of a season ending | Open |

### Market (M)

| ID | Risk | L | I | Score | Mitigation | Early warning | Status |
|---|---|---|---|---|---|---|---|
| M1 | Finland alone is too small to prove growth | 3 | 3 | 9 | Use Finland as a test market; English and Finnish from day one; no Finland-only features in the core | Growth stalls in a saturated pilot network | Monitoring |
| M2 | Large platforms (Strava, Apple, Garmin) add cooperative group features | 3 | 4 | 12 | Compete on focus (friend groups, all activity types, inclusivity), not on breadth; move fast in the niche | Competitor release notes | Monitoring |
| M3 | Corporate wellness channel in Finland is crowded | 4 | 2 | 8 | Don't lead with B2B; treat organisations as a later channel | — | Monitoring |

### Usability (U)

| ID | Risk | L | I | Score | Mitigation | Early warning | Status |
|---|---|---|---|---|---|---|---|
| U1 | Logging in the app feels slower than posting a photo in the chat, so people keep using the chat | 4 | 4 | 16 | ≤10-second check-in; remembered defaults; share the check-in card to the group chat; home-screen widget later | Pilot users post in chat but not in the scoreboard | Open |
| U2 | Invite → install → account → join funnel leaks | 4 | 5 | 20 | Group context preserved through install (deferred deep link); minimal sign-up; first check-in prompt; web preview of the group | Invite open-to-join rate < 50% | Open |
| U3 | Challenge creation is too complex (configurable scoring) | 3 | 3 | 9 | Templates first; advanced rules hidden behind "customise"; sensible defaults | Organisers abandon the creation flow | Mitigating |
| U4 | Accessibility gaps exclude users and fail EU requirements | 3 | 3 | 9 | Accessibility in component definitions; screen-reader participants in every usability round | Audit findings in Phase 4 | Mitigating |

### Behavioural and wellbeing (B)

| ID | Risk | L | I | Score | Mitigation | Early warning | Status |
|---|---|---|---|---|---|---|---|
| B1 | Competition and visible rankings discourage less-fit members, who quietly leave | 3 | 4 | 12 | Cooperative default; leaderboards optional and per-person hideable; consistency over performance; per-person commitments | Drop-off concentrated among the lowest contributors | Mitigating |
| B2 | Free-riding: a few members carry the collective target | 3 | 3 | 9 | Pair the group target with personal commitments ("everyone counts" weekly band); make each person's part visible in a positive way | Gini-like concentration of contributions rising | Mitigating |
| B3 | The app encourages overtraining or compulsive exercise, or triggers disordered behaviour | 2 | 5 | 10 | Daily caps; no rewards for intensity, calories or body change; rest framed positively; no weight or body metrics in MVP; signposting to help resources | Reports, very high-frequency logging patterns | Mitigating |
| B4 | Rewards wear off (novelty) or crowd out intrinsic motivation | 3 | 3 | 9 | Few, meaningful rewards tied to group moments; emphasise autonomy and relatedness | Engagement spikes then decay after each reward | Open |
| B5 | Notifications feel like nagging, leading to uninstalls | 3 | 3 | 9 | Default digest; quiet hours; never shaming copy; easy per-type control | Notification opt-out and uninstall after notification | Mitigating |
| B6 | Dishonest or mistaken logs cause disputes and erode trust. No peer-reviewed evidence was found on whether photo proof improves honesty or adds burden | 3 | 3 | 9 | Trust-based default among friends; optional photo; dispute flow with transparent admin decisions and audit trail | Dispute rate per group | Open |
| B7 | The cooperative group band behaves like the weak "shared team score" arm seen in two Penn trials, and adds little motivation | 3 | 4 | 12 | Personal commitments framed as "my contribution to the group"; teams compared against teams; test V2 vs V4 in the pilot | Pilot V2 underperforms V3/V4 | Open |
| B8 | Effects fade after each season, as in nearly every gamified PA trial | 4 | 3 | 12 | Short seasons with fresh starts; renewal ritual; measure season-over-season retention, not just within-season activity | Week-1 vs week-6 activity gap growing across seasons | Open |

### Business (BZ)

| ID | Risk | L | I | Score | Mitigation | Early warning | Status |
|---|---|---|---|---|---|---|---|
| BZ1 | Conversion to paid too low | 4 | 4 | 16 | Charge organisers / groups, not participation; test price early; low cost base | Fake-door interest low; beta conversion below plan | Open |
| BZ2 | Store commission and VAT shrink revenue per subscriber | 5 | 2 | 10 | Include in pricing model; consider web purchase where permitted and sensible | — | Monitoring |
| BZ3 | Revenue pressure pushes towards dark patterns, ads or data deals | 2 | 4 | 8 | Monetisation principles recorded as decisions; no ads or data sale in MVP | Proposals that conflict with principles | Mitigating |
| BZ4 | Team capacity or funding insufficient for the plan | ? | 4 | — | Clarify team and runway ([D-012](../governance/DECISION_LOG.md)); keep the MVP small | — | Open |

### Security (S)

| ID | Risk | L | I | Score | Mitigation | Early warning | Status |
|---|---|---|---|---|---|---|---|
| S1 | Broken object-level authorisation exposes private group data, photos or activities | 3 | 5 | 15 | Server-side membership checks on every object; automated cross-tenant access tests; security review per endpoint | Any finding in tests | Mitigating |
| S2 | Account takeover | 2 | 4 | 8 | Passwordless or social login; rate limits; session management; device notifications for new sign-ins | Credential-stuffing patterns | Mitigating |
| S3 | Photo leakage (shared signed URLs, EXIF location) | 3 | 4 | 12 | Metadata stripping, re-encoding, short-lived signed URLs, private buckets | — | Mitigating |
| S4 | Invite link abuse, spam or harassment in groups | 3 | 3 | 9 | Expiring and revocable links, admin approval option, report and block, rate limits | Reports per group | Mitigating |
| S5 | Supply-chain compromise via dependencies | 2 | 4 | 8 | Dependency pinning and scanning, minimal dependencies, CI hardening | Advisories | Mitigating |
| S6 | Fake accounts and bots | 2 | 2 | 4 | Platform attestation later if needed; invite-based growth limits exposure | — | Monitoring |

### Privacy and legal (L)

| ID | Risk | L | I | Score | Mitigation | Early warning | Status |
|---|---|---|---|---|---|---|---|
| L1 | Activity data is "data concerning health" and is processed without a valid Art. 9 basis or DPIA | 4 | 4 | 16 | Conservative classification; explicit consent; minimisation; DPIA; legal/DPO review before beta | Legal review findings | Mitigating |
| L2 | Processors outside the EU create transfer risk | 3 | 3 | 9 | EU regions; DPAs; prefer EU-based processors where practical; processor inventory | Change in transfer frameworks | Mitigating |
| L3 | Minors use the app without appropriate safeguards; EU rules on minors and social features tighten (KIDS Act proposal of 17 Sept 2026: minimum age 15 for social media accounts, bans on addictive features and night-time notifications for under-18s) | 3 | 4 | 12 | 16+ at launch (decision [D-016](../governance/DECISION_LOG.md)); age gate; no public discovery; no addictive mechanics for anyone | Reports; legislative progress | Open |
| L4 | Subscription consumer-law obligations missed (withdrawal, renewal, cancellation) | 2 | 3 | 6 | Use store billing at first; legal review of terms | — | Monitoring |
| L5 | App store rejection (UGC moderation, account deletion, health data rules) | 3 | 3 | 9 | Build report, block, filtering and in-app deletion into the MVP; follow HealthKit and Health Connect rules | Review feedback | Mitigating |
| L6 | Third-party API terms block planned integrations. **Confirmed for Strava:** its API Agreement (from 1 June 2026) only allows showing a user's data to that same user | 5 | 3 | 15 | Manual logging in MVP; Apple Health and Health Connect as the integration route; never design a feature that depends on Strava data | — | Mitigating |
| L7 | Digital Services Act obligations for user-generated content | 2 | 2 | 4 | Notice-and-action and statements of reasons in moderation tooling (DSA Arts. 16–17 apply to all hosting services); invite-only groups are likely not "dissemination to the public" | — | Monitoring |
| L9 | Operator liability for sensitive data in user posts. The CJEU's *Russmedia* judgment (C-492/23, Dec 2025) treats a platform operator as a controller for sensitive data in user content and points to screening before publication. How it applies to private groups is unclear | 3 | 3 | 9 | Legal review; minimise free text and photo exposure; clear content rules; reporting tools; avoid prompts that invite health disclosures | Legal review findings | Open |
| L10 | Analytics or attribution SDKs used without prior consent (Finnish Electronic Communications Services Act s. 205; Traficom guidance) | 3 | 3 | 9 | Consent before any non-essential SDK; prefer anonymous or first-party analytics | — | Mitigating |
| L8 | Product name conflicts with an existing trademark | 3 | 3 | 9 | Trademark pre-check before brand work | — | Open |

### Technical (T)

| ID | Risk | L | I | Score | Mitigation | Early warning | Status |
|---|---|---|---|---|---|---|---|
| T1 | Scoring errors (time zones, DST, offline sync, concurrency) damage trust | 3 | 4 | 12 | Server-authoritative ledger; idempotency; property-based tests for time boundaries; recompute tools | Discrepancy reports | Mitigating |
| T2 | Deferred deep links unreliable across platforms and messaging apps | 3 | 4 | 12 | Early technical spike; web fallback join page with a short code | Spike results | Open |
| T3 | Push notifications unreliable on some Android devices | 3 | 2 | 6 | In-app recap as the source of truth; don't rely on push for critical flows | Delivery metrics | Monitoring |
| T4 | Vendor lock-in to a backend-as-a-service | 2 | 3 | 6 | Keep domain logic in portable server code; standard Postgres | — | Mitigating |
| T5 | Health integration libraries immature or unmaintained | 3 | 2 | 6 | Defer to post-MVP; spike before committing | — | Monitoring |

### Operational (O)

| ID | Risk | L | I | Score | Mitigation | Early warning | Status |
|---|---|---|---|---|---|---|---|
| O1 | Moderation workload exceeds team capacity | 2 | 3 | 6 | Private groups limit exposure; admin tools; reporting queue | Report volume | Monitoring |
| O2 | A small team cannot respond to a security or privacy incident in time (GDPR 72-hour notification) | 3 | 3 | 9 | Incident response plan before beta; on-call agreement; logging and alerting | — | Open |

## 3. Review log

| Date | Gate | Changes |
|---|---|---|
| 2026-12-14 | Discovery (v0.1) | Initial register |
