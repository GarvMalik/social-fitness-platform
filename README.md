# Social Fitness Platform: Project Knowledge Base

Working codename: **Talkoot** *(not a brand decision; see [D-017](docs/governance/DECISION_LOG.md))*

> *Talkoot* is the Finnish tradition of neighbours and friends doing a shared job together, each contributing what they can, and celebrating when it is done. It describes the product idea well: individual effort that adds up to something shared.

**Current stage:** Phase 0, Discovery. Awaiting founder approval at **Gate 0**.
**Start here:** [Stage 0 summary and decisions needed](docs/STAGE_0_SUMMARY.md)

---

## Document map

Documents are created when they have real content. Planned documents that don't exist yet are listed in [the execution plan](docs/product/PRODUCT_ROADMAP.md) under the phase that produces them.

### Research
| Document | Purpose | Status |
|---|---|---|
| [Research dossier](reports/Social%20fitness%20app%20discovery.md) | Deliverable A: market, competitors, feature matrix, user problems, behavioural evidence, opportunities, risks, target audience. Combines the planned `MARKET_RESEARCH`, `COMPETITOR_ANALYSIS`, `BEHAVIOURAL_RESEARCH` and `RESEARCH_SOURCES` documents for this stage | v1 |
| [Research notes](research_notes/Social%20fitness%20app%20discovery/) | Raw, source-tagged notes behind the dossier | v1 |
| [User research plan](docs/research/USER_RESEARCH_PLAN.md) | How we will test the riskiest assumptions with real people | Draft, needs approval |

### Product
| Document | Purpose | Status |
|---|---|---|
| [Product assessment](docs/product/PRODUCT_ASSESSMENT.md) | Deliverable B: critical assessment of the original idea | v0.1 |
| [Product strategy](docs/product/PRODUCT_STRATEGY.md) | Deliverables C and D: opportunity, audience, positioning, concept, responsible gamification | v0.1 |
| [MVP definition](docs/product/MVP_DEFINITION.md) | Deliverable E: MVP scope, prioritisation, exclusions, validation metrics | v0.1 |
| [Business model](docs/product/BUSINESS_MODEL.md) | Deliverable F: monetisation, pricing hypotheses, unit economics scenarios | v0.1 |
| [Execution plan and roadmap](docs/product/PRODUCT_ROADMAP.md) | Deliverable I: phases, gates, dependencies | v0.1 |

### Design
| Document | Purpose | Status |
|---|---|---|
| [Design direction](docs/design/DESIGN_DIRECTION.md) | Deliverable H: principles, Nordic direction, identity, signature visual candidates | Proposal |
| [Character system](docs/characters/README.md) | Panda mascot and human avatars: art direction, avatar architecture, Rive rig spike, animation, placement, accessibility | Proposal v0.1 |

### Engineering
| Document | Purpose | Status |
|---|---|---|
| [Preliminary technical assessment](docs/engineering/TECH_STACK.md) | Deliverable G: mobile and backend options, scoring design, security baseline, costs | Preliminary |

### Security, privacy and risk
| Document | Purpose | Status |
|---|---|---|
| [Risk register](docs/security/RISK_REGISTER.md) | Deliverable J: product, market, behavioural, business, security, privacy and technical risks | v0.1 |

### Governance
| Document | Purpose | Status |
|---|---|---|
| [Decision log](docs/governance/DECISION_LOG.md) | All substantial decisions with context, alternatives, evidence and status | v0.1 |

## Conventions

- **Evidence labels** used across documents: **[Fact]** verified from a primary source · **[Research]** published study or report · **[User]** primary user research (none yet) · **[Assumption]** · **[Hypothesis]** (testable, with an ID such as H3) · **[Recommendation]** · **[Open]** open question · **[Founder]** decision needing founder approval.
- **Dates** are absolute (YYYY-MM-DD). All web sources in this stage were accessed 2026-12-14.
- **No fabricated data.** Missing information is marked as missing.
- **Legal content is not legal advice.** Items marked *needs legal review* must be checked by a qualified lawyer or DPO.

## Development (started 2026-12-14, decision D-021)

| Part | Where | Check |
|---|---|---|
| Mobile app (Expo SDK 58, React Native, TypeScript, Expo Router) | [`app/`](app/) | `cd app && npm run typecheck && npm run lint && npm test` |
| Database schema, row-level security and server functions (Supabase Postgres) | [`supabase/migrations/`](supabase/migrations/) | `cd supabase/tests && npm install && npm test` (runs the real migrations in PGlite) |
| Design tokens (single source of truth) | [`docs/design/DESIGN_TOKENS.json`](docs/design/DESIGN_TOKENS.json) | `cd app && npm run tokens`; `npm test` checks contrast (WCAG AA) and that the app copy is in sync |

**Rules the code follows**
- Clients only *read* tables (RLS limits reads to the caller's groups). Every write that changes membership, seasons or scoring goes through a `SECURITY DEFINER` function; the points ledger is append-only (D-011). Helpers used by RLS live in a `private` schema that the API does not expose.
- Rest weeks store no reason; the group sees only "Paused" (D-013).
- Minimum age 16, confirmed at sign-in (D-016). Sign-in is a 6-digit email code: no passwords.
- All UI strings are in `app/src/copy/en.ts`, ready for Finnish (D-019). All styling comes from theme tokens.

**Running the app**
1. Create a Supabase project in the Stockholm region (eu-north-1), apply `supabase/migrations/`, and set the email OTP template to send a 6-digit code.
2. Copy `app/.env.example` to `app/.env.local` and fill in the URL and publishable key.
3. `cd app && npx expo start` (press `w` for web). Without step 2 the app shows a "Backend not connected" screen.

**Built so far (slice 1):** sign-in with emailed code and age confirmation, profile name, list of your groups, create a group, invite by code (share sheet), join by code or `talkoot://join?code=…`, group members, leave group. The schema already includes seasons, weekly commitments, rest weeks, check-ins and the strong-week calculation, but they have no screens yet (slice 2).
