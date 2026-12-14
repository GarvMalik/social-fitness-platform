# Preliminary Technical Assessment

| | |
|---|---|
| Status | Preliminary v0.1. **Does not lock the stack.** Final choices are made as ADRs in Phase 2 |
| Deliverable | G (preliminary technical assessment) |
| Related | [MVP definition](../product/MVP_DEFINITION.md) · [Risk register](../security/RISK_REGISTER.md) · [Decision log](../governance/DECISION_LOG.md) · [Research dossier](../../reports/Social%20fitness%20app%20discovery.md) |

---

## 1. Requirements that drive the architecture

These come from the product concept and constraints. They matter more than any framework preference.

| # | Requirement | Architectural consequence |
|---|---|---|
| TR1 | Relational domain: users, groups, memberships, roles, challenges, commitments, check-ins, points, reactions | A relational database with real constraints and transactions (PostgreSQL is the default candidate) |
| TR2 | **Scoring is server-authoritative** and auditable | Clients send *facts* (an activity happened), never point totals. An append-only points ledger, with rule evaluation on the server |
| TR3 | Check-ins must not duplicate under retries, poor networks or double taps | Client-generated idempotency keys and unique constraints |
| TR4 | Logging must work on a bad connection and sync later | Local outbox queue on the device, with a server-side grace window for late submissions |
| TR5 | Weeks, days and challenge boundaries must be correct across time zones and DST | Each challenge has a fixed IANA time zone; daily and weekly limits are evaluated in that zone |
| TR6 | Invitation links must work from WhatsApp, including for people who don't have the app yet | Universal Links / App Links plus deferred deep linking, and a web fallback page |
| TR7 | Optional photos must never leak location or identity beyond the group | Server-side re-encoding, metadata (EXIF/GPS) stripping, private storage, short-lived signed URLs |
| TR8 | EU-first privacy: data residency, deletion, export, minimal analytics | EU hosting regions, processors with DPAs, deletion and export pipelines designed from the start |
| TR9 | A small team must be able to build and run it | Few moving parts: one mobile codebase, a modular monolith, managed services. **No microservices.** |
| TR10 | Accessibility (screen readers, dynamic text) on both platforms | A UI framework with mature accessibility APIs; accessibility tested per component |

## 2. Mobile framework options

### 2.1 Comparison

The evidence-based comparison table, with current versions, is in [§9.1](#91-mobile-framework-comparison-state-as-of-december-2026).

### 2.2 Preliminary recommendation

**Cross-platform, with React Native (Expo, TypeScript) as the leading candidate and Flutter as a credible alternative.** Native Swift and Kotlin is not recommended for the MVP, because two codebases roughly double the UI work for a small team and the app has no heavy native requirements (no real-time graphics, no complex background processing).

Reasons for leaning towards React Native and Expo (to confirm in a Phase 2 spike):
- **One language (TypeScript) across mobile and backend**, so a small team can share types, validation schemas and API clients.
- Large hiring pool and ecosystem.
- Uses the platforms' native UI components and accessibility APIs.
- Managed build and update tooling reduces operational work.

What would change the recommendation: if the spike shows the HealthKit / Health Connect libraries we need are poorly maintained, if custom visuals (the "season weave") perform badly, or if the team's existing skills are in Dart or native.

## 3. Backend options

| Option | Strengths | Weaknesses | Fit |
|---|---|---|---|
| **A. Backend-as-a-service on Postgres** (for example Supabase) | Fast start; Postgres underneath; auth, storage and functions included; EU regions | Temptation to let the client write to tables directly with row-level security as the only guard, which is fragile for scoring and complex permissions; vendor coupling | Good, **if** business logic (check-ins, scoring, membership changes) goes through server-side functions or an API, not client table writes |
| **B. Document BaaS** (for example Firebase / Firestore) | Very fast prototyping; real-time sync; strong mobile SDKs | Ledgers, aggregates and relational permissions are awkward in a document model; query limits; harder to export and migrate; data-transfer questions | Weaker fit for a points ledger and group permissions |
| **C. Modular monolith + managed Postgres** (for example TypeScript on Node with Fastify or NestJS, deployed to an EU region) | Full control of business rules and authorisation; portable; clear audit trail; ordinary hiring | More to build and operate yourself (auth, storage integration, jobs) | Strong long-term fit; slower start |

**Preliminary recommendation:** a **Postgres-centred modular monolith**. Either:

- **C** from the start, using managed services for the pieces that are not differentiating (auth provider, object storage, push); or
- **A used as "managed Postgres + auth + storage"**, with *all* writes that change scores, memberships or permissions going through server code, so the domain logic is not locked into database policies.

Both keep the most valuable asset, a clean relational model with an auditable ledger, portable. The choice depends on the team's skills and is made as an ADR in Phase 2 ([D-011](../governance/DECISION_LOG.md)).

## 4. Domain model sketch (preliminary)

```mermaid
erDiagram
  USER ||--o| PROFILE : has
  USER ||--o{ GROUP_MEMBERSHIP : holds
  GROUP ||--o{ GROUP_MEMBERSHIP : has
  GROUP ||--o{ INVITATION : issues
  GROUP ||--o{ CHALLENGE : runs
  CHALLENGE ||--|| CHALLENGE_RULESET : "versioned rules"
  CHALLENGE ||--o{ CHALLENGE_PARTICIPANT : includes
  CHALLENGE_PARTICIPANT ||--o{ COMMITMENT : "weekly commitment"
  USER ||--o{ ACTIVITY : logs
  ACTIVITY ||--o{ ACTIVITY_ATTACHMENT : "optional photo"
  ACTIVITY ||--o{ CHALLENGE_ENTRY : "counts toward"
  CHALLENGE_ENTRY ||--o{ POINTS_LEDGER : "produces"
  ACTIVITY ||--o{ REACTION : receives
  ACTIVITY ||--o{ COMMENT : receives
  GROUP ||--o{ AUDIT_EVENT : records
```

Key modelling decisions (preliminary):

- **An activity belongs to the user, not to a group.** One check-in can count towards several challenges (for example a group challenge and a personal one), through `CHALLENGE_ENTRY`. Visibility is set per activity and per group.
- **Rulesets are versioned.** If an admin changes scoring mid-challenge, a new ruleset version is created, the change is recorded in `AUDIT_EVENT`, and the ledger is recomputed with reversal entries, so history is never silently rewritten.
- **The points ledger is append-only.** Corrections are new entries that reverse earlier ones. Totals and leaderboards are derived (materialised) from the ledger and can always be rebuilt.
- **Memberships carry roles** (owner, admin, member) and states (active, left, removed). Leaving a group does not delete past contributions by default. What happens to them (kept, anonymised, removed) is a product and privacy decision for Phase 2.

## 5. Scoring and integrity design (preliminary)

```mermaid
sequenceDiagram
  participant App
  participant API
  participant DB as Postgres
  App->>App: Save check-in to local outbox (idempotency key = UUID)
  App->>API: POST /activities {key, type, started_at, duration?, tz}
  API->>DB: INSERT activity ON CONFLICT (user_id, key) DO NOTHING
  API->>DB: Evaluate active challenges' rulesets (eligibility, daily cap, time window)
  API->>DB: INSERT challenge_entries + ledger rows (same transaction)
  API->>DB: Update derived totals
  API-->>App: 201 with authoritative result (counted / capped / not eligible + reason)
  App->>App: Replace optimistic state with server result
```

Rules (to be detailed in Phase 2):

1. **Eligibility** is decided by the server from the ruleset: activity type, minimum duration (if any), challenge window, and the member's join date.
2. **Daily caps** (for example at most one counted session per day, or a maximum number of points) are evaluated in the **challenge's time zone**, so travel does not create extra days.
3. **Late and offline submissions** are accepted within a grace window (for example 48 hours after the activity, and up to a short period after the challenge ends). After that, an admin can add the entry, with an audit record.
4. **Duplicate detection:** exact duplicates are blocked by the idempotency key. Near-duplicates (same type, overlapping time) are flagged to the user before submission, not silently rejected.
5. **Concurrency:** ledger inserts and aggregate updates happen in one transaction. Aggregates are updated with row-level locks or rebuilt asynchronously from the ledger; leaderboards read derived tables, never computed client totals.
6. **Tie-breaks and late joiners** are part of the ruleset, not ad hoc code. For example, a late joiner's personal commitment is pro-rated by the weeks remaining.
7. **Disputes:** members can flag an entry. Admins can uphold or remove it, which creates a reversal entry and an audit event visible to the group.

## 6. Other architecture notes

- **Notifications:** an event (for example "member checked in") goes onto a job queue. A notification service applies each user's preferences, quiet hours and rate limits (for example at most one social digest per day per group by default), then sends via APNs and FCM. No notification content may shame inactivity.
- **Background jobs:** weekly recaps, season endings, digest batching and deletion requests run on a Postgres-backed job queue to start with (no separate message broker).
- **Media:** the client uploads directly to private object storage using a short-lived presigned URL. A job validates the file type from its content (not the extension), re-encodes it, strips metadata, generates sizes, and only then makes it viewable through signed URLs to group members.
- **Caching:** start without a separate cache. Add one only when measured load requires it (leaderboards and feeds can use materialised tables first).
- **Environments:** separate development, staging and production projects and databases, with no production data in non-production environments.

## 7. Preliminary security and privacy requirements

Mapped to standards in Phase 2's `SECURITY_REQUIREMENTS.md`. Current standard versions are recorded in §9.

- **Authorisation on every object.** Broken object-level authorisation (IDOR) is the main API risk for this product: every request for a group, challenge, activity, photo or comment checks membership and role on the server. Identifiers are non-sequential (UUIDs), but that is not a substitute for checks. An automated test suite tries cross-group access for every endpoint.
- **Authentication:** Sign in with Apple and Google plus an email one-time code or passkeys. Avoid storing passwords where possible. Short-lived access tokens with rotating refresh tokens, stored in the iOS Keychain or Android Keystore-backed storage.
- **Abuse:** rate limits per user and per IP on auth, invites, check-ins and uploads. Invite links can expire, be revoked, and be limited by number of uses. Report and block are available from day one.
- **Mobile:** no secrets in the app bundle; certificate validation; no sensitive data in logs; deep links validated before acting; debug features stripped from release builds.
- **Data minimisation:** the MVP does not collect location, heart rate, weight, calories or body measurements.
- **Deletion and export:** account deletion in the app (an app store requirement), with a defined process for shared content (comments and reactions on others' posts). Export in a machine-readable format.
- **Infrastructure:** secrets in a managed secret store, encryption in transit and at rest, least-privilege database roles, backups encrypted and restore-tested, dependency and secret scanning in CI.

## 8. Health and fitness platform integrations (post-MVP)

Manual logging is recommended for the MVP. Findings from the legal and platform research ([notes](../../research_notes/Social%20fitness%20app%20discovery/legal_privacy_platform_rules.md)):

| Source | Status (Dec 2026) | Implication |
|---|---|---|
| **Strava API** | API Agreement effective 1 June 2026: a user's Strava data may only be shown to that same user, and apps may not "compete with or replicate Strava functionality" | **Cannot** be used to feed group activity, progress or leaderboards. Do not plan on it |
| **Apple HealthKit** | Guideline 5.1.3: no use of health data for advertising or data mining for marketing; personal health data not stored in iCloud | Viable for importing a user's own workouts *with explicit consent*; data imported this way is very likely health data under GDPR |
| **Android Health Connect** | Google Fit APIs supported only until end of 2026; Health apps declaration required on Google Play; 30-day history by default | The only Android route. Request the narrowest permissions (workouts and sessions, not heart rate or weight) |
| **Garmin Connect Developer Program** | Free for approved businesses; new applications reportedly paused in 2026 *(unconfirmed)* | Not available on a predictable timeline |
| **Polar AccessLink** | Self-serve API, licence updated Aug 2025 | Possible later (Finnish brand, relevant audience). Check the licence terms on sharing data with other users first |
| **Suunto API** | For companies, by application | Later, if demand is shown |

**Design consequence:** an imported workout should become a *check-in* that shares only what the user chooses (for example "did a 45-min run"), never raw health metrics, and only after an explicit, separate consent step. This needs legal review because of the broad CJEU reading of "data concerning health".

## 9. Findings from research

Source: [`research_notes/.../tech_stack_security.md`](../../research_notes/Social%20fitness%20app%20discovery/tech_stack_security.md). All sources were accessed 2026-12-14. Prices exclude VAT and are list prices. Items marked *(unverified)* came from secondary sources only.

### 9.1 Mobile framework comparison (state as of December 2026)

| Criterion | React Native + Expo | Flutter | Native (Swift + Kotlin) | Kotlin / Compose Multiplatform |
|---|---|---|---|---|
| Current release | RN 0.89 (9 Dec 2026), New Architecture only since 0.82, Hermes V1 default since 0.84. Expo SDK 58 (15 Oct 2026) | Flutter 3.50 (11 Nov 2026), Dart 3.13, Metal-only rendering on iOS | Platform SDKs | Compose MP for iOS stable since 1.8.0 (May 2025); Swift Export still pre-stable |
| Speed for a small team | Fastest for a TypeScript team: managed builds (EAS), file-based routing, OTA fixes | Similar for a Dart team; very consistent UI across platforms | Roughly double the UI work | Shares logic; UI sharing on iOS is newer |
| Language reuse with backend | TypeScript end to end | Dart only on mobile | None | Kotlin possible on the backend |
| Accessibility | Maps to native accessibility APIs; respects font scaling | Own semantics tree; 3.50 added reduce-motion and semantics improvements | Most direct | Depends on Compose on iOS |
| Health libraries | `@kingstinct/react-native-healthkit` 14.x, `react-native-health-connect` 3.5/4.x (community-maintained; versions conflict across sources) | `health` 14.0.0 covers both platforms behind one API | First-party SDKs | First-party SDKs through expect/actual |
| Release churn | About 3 Expo SDKs a year; SDK 58 broke custom navigators | About 4 stable releases a year; CocoaPods sunset (Dec 2026) pushes plugins to SwiftPM | Annual OS cycles | Fast-moving |
| Hiring-pool proxy (Stack Overflow 2025) | TypeScript ~44% of respondents | Dart ~6% | Swift ~5%, Kotlin ~11% | Kotlin ~11% |
| OTA updates | Allowed for JS and asset fixes only. Apple guideline 2.5.2 forbids adding features | Not applicable in the same way (store releases) | Store releases | Store releases |

**Conclusion:** the research supports the preliminary lean towards **React Native + Expo**, mainly for TypeScript reuse, tooling and the hiring pool. Flutter remains a sound alternative if the team knows Dart. Budget quarterly upgrade time for Expo SDK changes.

### 9.2 Backend and hosting findings

- **Supabase:** EU regions include Stockholm and Frankfurt. The database, Auth, Storage and backups stay in the chosen region, but support, telemetry and CDN-cached content may be processed elsewhere. The contracting processor is in Singapore with US support; transfers rely on SCCs. The SOC 2 report is only available on the Team plan ($599/month). Pro is $25/month including 100k MAU. **Official guidance warns that service-role keys and views bypass row-level security**, which supports keeping scoring logic out of client-writable tables.
- **Firebase / Firestore:** a single-region Finland option (`europe-north1`) exists. However, new Storage buckets only get free quotas in US regions, and the document model fits ledgers and relational permissions less naturally.
- **Self-managed or managed Postgres in the Nordics:** AWS `eu-north-1` (Stockholm), GCP `europe-north1` (Hamina, Finland), UpCloud (Finnish; managed Postgres from €30/month per its docs, though the marketing page says €8, so this needs checking) and Hetzner Helsinki (VMs only, no managed Postgres; prices rose twice in 2026 and some instance types have limited availability). Fly.io has no Nordic Postgres region.
- **Job queues:** Postgres-backed queues (pg-boss, Graphile Worker) can enqueue jobs in the same transaction as the data change, so no extra broker is needed at this scale.

### 9.3 Vendors with privacy implications

| Need | Option | Residency note |
|---|---|---|
| Push | Direct APNs + FCM from our backend | No extra processor (preferred) |
| Push | Expo Push | Stores push tokens; reportedly hosted in the US *(source is an undated forum post)*: needs a DPA and transfer assessment |
| Push | OneSignal | States its primary data centres are in the EU |
| Analytics | PostHog | EU cloud chosen at sign-up; generous free tier |
| Analytics (anonymous) | Aptabase / TelemetryDeck | Collect no personal data (vendor claims); may reduce consent needs (legal check) |
| Crash reporting | Sentry | EU region (Frankfurt) on all plans. **The region cannot be changed after the organisation is created**, so choose EU on day one |
| Subscriptions | RevenueCat | Free below $2.5k monthly tracked revenue, then 1%. Its DPA and data location were not researched yet |
| CSAM hash matching | Microsoft PhotoDNA | Free for qualified organisations, approved case by case |

### 9.4 Security standards: current versions (verify again in Phase 2)

| Standard | Current version | Use in this project |
|---|---|---|
| OWASP MASVS | v2.1.0 (adds MASVS-PRIVACY) | Mobile security requirements baseline |
| OWASP MASTG | v2.0.0 (first stable v2, 2026) | Mobile test procedures |
| OWASP MASWE | v1.0.0 (Aug 2026, *vendor-reported*) | Weakness catalogue linking tests to controls |
| OWASP ASVS | 5.0.0 (30 May 2025) | API and backend requirements, Level 2 target for areas with personal data |
| OWASP API Security Top 10 | 2023 edition (still current) | API threat checklist; BOLA is our main risk |
| OWASP Top 10 | 2025 edition (A03 Software Supply Chain Failures) | Awareness checklist |
| NIST SSDF | SP 800-218 v1.1 (v1.2 still a draft) | Secure development process |
| SLSA | v1.2 | Build provenance (aim for build level 1–2 through CI) |

Platform notes:
- **Apple guideline 4.8:** if we offer Google sign-in, we must also offer an equivalent privacy-preserving option (Sign in with Apple is the simplest). An own email or passkey account system is exempt.
- **Apple 5.1.1(v):** in-app account deletion is required.
- **Apple 1.2 (user-generated content):** filtering, reporting with timely response, blocking, and published contact information are required for the feed and photos.
- **Play Integrity:** default quota 10,000 requests per day. From 16 Feb 2027, Cloud projects not linked to the app are capped at that limit.
- **Google Fit APIs are supported only until the end of 2026.** Any Android integration must target Health Connect, which by default only returns data from 30 days before the permission was granted.

### 9.5 Infrastructure cost estimates

**Assumptions (hypothetical, not benchmarks):** about 20 check-ins per active user per month, half with a ~300 KB photo, 12-month photo retention, thumbnails generated by our own worker, one production and one small staging environment. List prices, excluding VAT, staff time, support and discounts.

| Scale | Supabase-style (Stockholm) | Self-managed Postgres-style (EU) |
|---|---|---|
| ~1k MAU | ≈ $25–40 / month | ≈ €15–60 / month |
| ~10k MAU | ≈ $40–100 / month (+≈ $575 if the Team plan is needed for SOC 2) | ≈ €80–200 / month |
| ~100k MAU | ≈ $300–600 / month (Pro), ≈ $850–1,200 (Team) | ≈ €300–700 / month **plus significant operations time** |

Fixed tooling adds roughly $0–200 per month for builds (EAS), $0–89 for crash reporting, and RevenueCat's 1% above $2.5k monthly revenue. **At 1k–10k users, tooling and people cost more than infrastructure.** The biggest cost levers are photo size and retention, CDN caching, and not running extra environments.

### 9.6 What the research changes in this assessment

1. Confirms the lean to a **cross-platform TypeScript stack** and a **Postgres-centred** backend.
2. Adds a concrete rule: **if Supabase is used, scoring and membership changes go through trusted server code**, and ledger and leaderboard tables are read-only to clients.
3. **Prefer direct APNs and FCM** over Expo Push, to avoid an extra US processor holding push tokens. To be confirmed in Phase 2.
4. **Create EU-region accounts from day one** for analytics and crash reporting.
5. Health integrations are **Health Connect only on Android** (Google Fit is ending), and their libraries are community-maintained, so integrations stay post-MVP.
6. Infrastructure cost is not a constraint at MVP scale. Team time is.
