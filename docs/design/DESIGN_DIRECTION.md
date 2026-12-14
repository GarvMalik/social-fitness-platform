# Initial Design Direction

| | |
|---|---|
| Status | Proposal v0.1, **not** the design system. Needs founder approval before Phase 3 |
| Deliverable | H (initial design direction) |
| Related | [Product strategy](../product/PRODUCT_STRATEGY.md) · [MVP definition](../product/MVP_DEFINITION.md) · [Decision log](../governance/DECISION_LOG.md) · [Execution plan](../product/PRODUCT_ROADMAP.md) |

> This document sets direction and principles. It deliberately contains **no final tokens**. Colour values below are *indicative starting points for exploration*. They have not been contrast-tested or validated with users. The binding source of truth will be `DESIGN_SYSTEM.md` and `DESIGN_TOKENS.json`, created in Phase 3 after this direction is approved.

---

## 1. What the design has to achieve

From the product strategy, the interface has five jobs:

1. **Show the group's state at a glance.** Who has shown up this week, how close the group is to its target, and what changed since you last looked.
2. **Make checking in effortless.** A returning user should be able to log a session in about 10 seconds, one-handed.
3. **Make absence feel okay.** Missing a week must never look like failure, and coming back must feel welcome.
4. **Carry a lot of information calmly.** Group, personal and challenge data on small screens without clutter.
5. **Earn trust.** It should always be obvious who can see what.

## 2. Design principles

| Principle | What it means in practice | What it rules out |
|---|---|---|
| **Calm every day, joyful at the right moments** | The everyday interface is quiet. Expressive colour, motion and illustration are kept for real moments: a group milestone, a season completed, a friend returning. | Confetti on every tap; constant badges; animated everything |
| **Group first, me second** | The home screen opens on the group's week, not on personal stats. Personal progress is always shown in the context of what it adds to the group. | A personal dashboard with a social tab bolted on |
| **Dense, never crowded** | Hierarchy comes from typography, alignment and spacing rather than boxes. Lists and rows are preferred to cards. Cards are only for discrete objects (a challenge, a post). | A card for every number; "dashboard soup" |
| **One thumb, ten seconds** | The primary action (check in) is always within thumb reach. Common tasks take three taps or fewer. Sensible defaults remember the last activity. | Long forms; required photos; deep menus |
| **Kind numbers** | Consistency is shown before performance. Misses are neutral, not red. Comparisons are opt-in and framed as "together". | Red crosses for missed days; flame streaks; "you're last" |
| **Visible privacy** | Every share shows its audience. Privacy state uses words and icons, not just colour. | Hidden defaults; surprises about who saw what |
| **Crafted, not decorated** | Personality comes from carefully made details: numerals, small motion, a signature visual and good writing. It does not come from ornament. | Gradients, glassmorphism, drop-shadow stacks, stock illustration |

## 3. The Nordic reference, interpreted

"Nordic" is easy to reduce to "white and empty". What we want from it:

- **Functional clarity:** in the tradition of Finnish and Scandinavian functional design, form follows use, and decoration has to justify itself.
- **Natural light and materials:** warm off-whites rather than pure white, soft ink rather than pure black, colours drawn from landscape (lake, birch, moss, cloudberry, lingonberry) used sparingly.
- **Everyday craft:** the warmth of things made by hand and used daily, such as woven textiles and wooden tools. This informs the signature visual (section 7), not literal folk patterns.
- **Seasonality and light:** Finnish winters are long and dark, and many people will log a 6 a.m. workout in the dark. **Dark mode is a first-class theme, not an afterthought**, and it should feel warm, not like a neon gaming UI.
- **Understatement and humour:** quietly confident tone, dry and kind wit in writing, never loud.

What we avoid: aurora gradients, Viking or folklore stereotypes, cold sterile minimalism that hides information, and imitation of any specific Nordic brand.

## 4. Quality references (what to learn, not what to copy)

| Reference | What to study | What not to take |
|---|---|---|
| Strava | Density of the activity feed; data visualisation; social reactions as a light touch | Performance-first framing; public-by-default culture; brand orange |
| Hevy | Speed of logging; clear structure for repeated actions | Spreadsheet-like density for casual users |
| Apple Fitness | Ring metaphor (simple, glanceable goal completion); celebration moments; accessibility of charts | Daily-ring pressure; award inflation |
| Linear | Typographic hierarchy; restraint; precise spacing; fast, quiet motion | Desktop/keyboard-centric patterns |
| Things 3 | Calm, tactile micro-interactions; delight without noise | — |
| Headspace | Warmth; illustration that lowers anxiety; kind copy | Mascot-heavy, childlike moments in a fitness context |
| Arc | Confident personality in a utility product | Novel navigation that fights platform conventions |
| Gentler Streak (2024 Apple Design Award, Social Impact) | Compassionate framing of rest and activity: rest days keep a streak alive; break, sick and injured modes | It has no social features; we need group-level equivalents |

## 5. Information hierarchy

### 5.1 Hierarchy levels (applied to every screen)

1. **Level 1, one hero per screen:** the single most important fact (for example "Group: 23 of 40 sessions this week"). Large numerals or the signature visual.
2. **Level 2, sections:** grouped information with a short heading (Members this week · Recent activity · Your commitment).
3. **Level 3, rows:** individual items, aligned on a shared grid, with secondary information right-aligned and tabular.
4. **Level 4, meta:** timestamps, audience indicators, helper text.

### 5.2 Home screen priority (proposed, to validate in usability tests)

1. Group's current week: who has checked in (avatars with a neutral "not yet" state), progress toward the weekly or season target.
2. Check-in action, reachable with the thumb.
3. What changed since you last opened the app (new check-ins, reactions, a member back after a break).
4. Your own commitment for the week, framed as part of the group.
5. Season progress and the next milestone.

### 5.3 Density rules (to be formalised in `DESIGN_PATTERNS.md`)

- Prefer one well-structured list over several cards.
- Numbers use tabular (fixed-width) figures so totals don't jitter when they update.
- Show a sparkline or small chart only when it answers a question the user actually has. Every chart has a text summary for screen readers.

## 6. Visual identity principles

### 6.1 Colour

- **Strong neutral foundation:** warm off-white and warm near-black (light theme); deep blue-black and soft off-white (dark theme).
- **One brand accent** for primary actions and the active state. **One celebration colour** used only for milestones.
- **Semantic colours are separate from brand colours.** Errors are a clear red. Because misses are not errors, missed weeks never use red or warning colours.
- **Chart palette:** a small, ordered categorical set for members in a group (up to 8), designed so it still works for common colour-vision deficiencies and is always paired with initials or labels.
- **Competitor distance:** avoid Strava's orange as the brand accent.

**Indicative exploration directions** (to test in Phase 3, not decisions):

| Direction | Mood | Indicative values | Risk |
|---|---|---|---|
| **A. Birch & Lake** *(recommended to explore first)* | Calm, natural, trustworthy | Paper `#F6F4EF` · Ink `#14202B` · Lake accent `#1E6B73` · Cloudberry celebration `#E8A33D` | Could feel too quiet; the teal accent must stay distinct from the success green |
| B. Midnight Sun | Energetic, nocturnal, dark-first | Night `#0E1620` · Snow `#EEF1F4` · Sun accent `#E9C46A` | Yellow-on-dark needs careful contrast; more "sporty", less calm |
| C. Sauna & Ember | Warm, social, cosy | Smoke `#1F1B18` · Linen `#F3EEE7` · Ember accent `#C2553A` | Ember is close to error red and to Strava's orange |

All pairs must pass WCAG 2.2 AA (4.5:1 for normal text, 3:1 for large text and UI component boundaries) in both themes before they become tokens.

### 6.2 Typography

- **UI text: platform system fonts** (SF Pro on iOS, Roboto on Android). They support Dynamic Type and font scaling best, render Finnish characters (ä, ö, å) well, and keep the app feeling native.
- **Display and numerals: one distinctive typeface** for large numbers, headings and the brand, with tabular figures, a clear 1/7 and 0/O distinction, and full Finnish and Swedish character support. Candidates to evaluate in Phase 3 (licence, legibility at size, character): open-source grotesques such as Manrope, Figtree or Instrument Sans, or a licensed Nordic foundry typeface if budget allows.
- **Scale:** a small, fixed type scale (about 6–8 styles), defined in Phase 3. Large statistics get their own named styles so that numbers are never sized ad hoc.

### 6.3 Shape, space and depth

- **Corner radius:** one family with a few steps (for example small for inputs and chips, medium for cards and sheets, full for pills and avatars). It should feel soft but not bubbly.
- **Spacing:** a 4-point base scale. Mobile margins of 16–20 pt. Final values in Phase 3.
- **Depth:** mostly flat. Separate content with surface tone and hairline dividers. Use elevation only for sheets, menus and dialogs.

### 6.4 Iconography

- One outline family, consistent stroke (about 1.5–2 px at 24 px), rounded joins, filled variant only for the selected state.
- Custom icons only for activity types and the signature visual. Everything else from the base set.

### 6.5 Motion and haptics

- UI transitions are short and functional (roughly 150–250 ms) with consistent easing.
- Celebrations are longer (under about 1.5 s), can be skipped, and only happen for real milestones.
- A light haptic tap confirms a check-in.
- Every animation has a reduced-motion alternative that keeps the meaning (for example a cross-fade and text instead of a moving sequence).

### 6.6 Illustration, avatars and imagery

- **Illustration:** restrained, flat and slightly textural (paper or textile feel) for empty states, onboarding and milestones. People are shown with varied bodies, ages and abilities, not just athletic stereotypes.
- **Avatars:** user photo or initials on a colour from the member palette. Expressive avatars or characters are a later decision, only if research shows they add value.
- **Mascot:** **not recommended for the MVP.** A mascot is expensive to do well, easily becomes childish, and its benefit for this audience is unproven. Reconsider in Phase 7 with evidence.
- **Photography:** only users' own photos. No stock fitness models. Photos are never required, and the layout must look complete without them.

## 7. Signature visual: candidates to explore

A recognisable identity needs one ownable visual idea that also does real information work. Three candidates, in recommended order of exploration:

### 7.1 "Season weave" (recommended to explore first)

The group's season is shown as a woven band. Each member is a thread (their colour plus initials). Each week, a member who meets their personal commitment colours their part of that week's row. When everyone in the group meets their commitment, the row becomes a complete band, which is the moment the group celebrates.

- **Meaning:** individual effort visibly becomes something shared, which is the core idea of the product. It draws on everyday Finnish textile craft (such as rag rugs woven from many strips) without copying any pattern or brand.
- **Kindness:** a missed week is a plain, neutral thread, not a hole or a red mark. The weave still looks good with gaps.
- **Identity:** every group's finished season is a unique pattern. It can be kept as a season memento and shared as an image to the group chat.
- **Cost:** generated from data, so no large illustration production.
- **Accessibility:** colour is never the only signal. Each cell has a pattern or mark state, and the whole weave has a text summary ("Week 6: 4 of 5 members met their commitment").
- **Risk:** it could be too abstract on first sight. Test comprehension in Phase 4.

### 7.2 "Trail"

Collective progress drawn as a journey along a route (for example a well-known Finnish hiking trail). It is easy to understand, but common in virtual-challenge products, and it suits distance more than session counts.

### 7.3 "Place"

A shared place (a cabin, a sauna, a campsite) that gains details as the group progresses. It is emotionally rich, but expensive to illustrate well, at risk of feeling childish, and needs constant new content.

## 8. Platform approach

- **One design language, native behaviour.** Shared tokens and components. Platform conventions for navigation (back gestures, Android system back), sheets, pickers, share sheets, haptics, permission prompts and typography.
- **Bottom navigation** with a small number of destinations, based on the most common tasks (decided in Phase 4 from research, not from the feature list).
- Respect safe areas, keyboard avoidance and one-handed reach on the largest current phones.

## 9. Accessibility commitments (built into components, not audited at the end)

- WCAG 2.2 AA as the minimum reference, plus Apple Human Interface Guidelines and Material accessibility guidance.
- Touch targets at least 44×44 pt (iOS) and 48×48 dp (Android).
- Layouts tested at the largest Dynamic Type and Android font-scale settings.
- Status never shown by colour alone.
- Reduced-motion alternatives for every animation.
- Charts and the season weave have text equivalents.
- Screen-reader labels and a logical focus order are part of each component's definition.

## 10. Anti-patterns (do not ship)

- Generic "AI dashboard" look: gradient cards, glassmorphism, glowing charts.
- Flame streak icons, red missed-day markers, countdown pressure.
- Default podium or "last place" visuals.
- Inconsistent radii or ad hoc colours, even "just for this screen".
- Confetti or full-screen celebration for routine actions.
- Photos or real names shown outside the group without explicit consent.

## 11. Next steps and decisions needed

1. **Approve the principles** in section 2 as the basis for the design system. ([D-009](../governance/DECISION_LOG.md))
2. **Choose which colour directions to explore** (recommendation: A first, B as the dark-theme reference).
3. **Approve exploring the "season weave"** as the signature visual, with a comprehension test in Phase 4.
4. **Agree on no mascot for the MVP.**
5. Product name and brand: run naming and a trademark pre-check during Phase 1 (the working codename is not a brand decision).
