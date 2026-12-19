# Character Art Direction

| | |
|---|---|
| Status | **Proposal v0.1 (2026-12-19). Not approved.** Needs founder decisions CD-001 to CD-004 in [CHARACTER_DECISIONS.md](CHARACTER_DECISIONS.md) |
| Covers | First assignment items 1–4: project audit, competitor research, panda directions, human avatar directions |
| Visual evidence | [`characters/explorations/index.html`](../../characters/explorations/index.html). Run the `characters-board` entry in `.claude/launch.json`, or open the published board |
| Related | [Design direction](../design/DESIGN_DIRECTION.md) · [Design tokens](../design/DESIGN_TOKENS.json) · [Avatar system](AVATAR_SYSTEM.md) · [Rive guide](RIVE_IMPLEMENTATION_GUIDE.md) |

Evidence labels follow the project convention: **[Fact]** verified, **[Research]** published source, **[Assumption]**, **[Recommendation]**, **[Open]**, **[Founder]**.

---

## 1. Project and design-system audit

### 1.1 What exists

| Area | State on 2026-12-19 | Consequence for characters |
|---|---|---|
| Product | Phase 0 complete; slice 1 built (sign-in, groups, invites). Seasons, commitments and check-ins exist in the schema but have no screens yet | No screen yet has a celebration moment to attach a mascot to. Character work runs ahead of the product |
| Design system | No Figma file. The source of truth is [`DESIGN_TOKENS.json`](../design/DESIGN_TOKENS.json) v1.0.0 (colour light/dark, 8 member colours, type, space, radius, motion) and [`DESIGN_DIRECTION.md`](../design/DESIGN_DIRECTION.md) (proposal) | Characters must use these tokens. **[Fact]** There is no Figma design system to inspect or extend; creating one is a separate decision (see §1.3) |
| Motion tokens | `duration.fast 150 / base 220 / slow 320 / celebrate 1200 ms`, `easing.standard (0.2,0,0,1)`, rule: "replace movement with opacity fades; never remove meaning" | Adopted directly by [MOTION_GUIDELINES in ANIMATION_LIBRARY.md](ANIMATION_LIBRARY.md#4-motion-principles) |
| Current avatar | `app/src/components/Avatar.tsx`: initial on a member colour, decorative (`accessibilityElementsHidden`), the name is always shown next to it | Keep as the **permanent fallback** and the default until a user builds an avatar |
| App stack | Expo SDK 58, React Native 0.88, TypeScript, Expo Router, Supabase (Stockholm) | The Rive RN runtime requires RN ≥ 0.78 and Expo SDK ≥ 53 **[Fact, Rive docs]**: compatible. It is a native module, so a development build is needed **[Assumption: Expo Go not stated in Rive docs]** |

### 1.2 Conflicts with earlier decisions (must be resolved, not ignored)

**[Fact]** Three Phase 0 documents exclude characters from the MVP:

- [D-009](../governance/DECISION_LOG.md#d-009-design-principles-and-direction) (status: *Proposed*): "No mascot in the MVP."
- [MVP_DEFINITION.md](../product/MVP_DEFINITION.md): "Daily streaks, XP, levels, avatars, mascot, virtual world" excluded.
- [DESIGN_DIRECTION.md §6.6](../design/DESIGN_DIRECTION.md): mascot "not recommended for the MVP… easily becomes childish"; avatars "a later decision".

This brief from the founder confirms the panda. Neither position is wrong. They differ on **timing**, and the earlier documents' risks (childishness, cost, unproven value) are real constraints for this work. **[Recommendation, CD-001]:** build the character system as a post-slice-2 workstream behind a feature flag, with initials as the fallback. Ship the panda only in onboarding, the empty state and season completion, and measure it in the closed beta (D-021) before it spreads. The guardrails in [CHARACTER_PLACEMENT_GUIDELINES.md](CHARACTER_PLACEMENT_GUIDELINES.md) answer the "childish" risk directly.

### 1.3 Tool inventory (what was actually available)

| Tool in the brief | Status in this session | Used for |
|---|---|---|
| Rive CLI | **Available**, `rive 1.15.0`, signed in | Shared-rig spike: built, verified, rendered ([guide](RIVE_IMPLEMENTATION_GUIDE.md)) |
| Rive Editor | Installed (`/Applications/Rive.app`), not driven | The `.rml` source opens in the editor via `rive push` or `.rev` export when a designer takes over |
| Rive MCP | **Failed to connect** (ECONNREFUSED). Not needed: the CLI is Rive's agent workflow | — |
| Figma MCP | Connected (team plan, Full seat) | **Not written to yet.** No design-system file exists to inspect; creating a Figma library is proposed as CD-008 after direction approval |
| GitHub | `gh` CLI signed in; the GitHub MCP plugin needs auth (`/mcp`) | Version control in this repo |
| Context7 | Not connected | Rive RN docs were read directly from rive.app instead |
| LottieFiles Creator MCP | Not connected | Not needed yet (confetti and other effects come later) |
| Blender MCP | Blender installed, MCP not connected | Not used. 3D is not recommended (§3.5) |
| DiceBear / Open Peeps | Researched, **no artwork used** | Licence notes in [CHARACTER_ASSET_LICENCES.md](CHARACTER_ASSET_LICENCES.md) |

---

## 2. Character and mascot research

What to learn, not what to copy. Sources were accessed 2026-12-19.

| Reference | What it does well | Lesson for us | What we avoid |
|---|---|---|---|
| **Duolingo** (Duo + World Characters) | A consistent cast with distinct personalities. The mouth and expressions are driven by a **Rive state machine** fed with timing data from code **[Research: [Duolingo blog](https://blog.duolingo.com/world-character-visemes), [Rive case study](https://rive.app/blog/duolingo-s-ai-powered-video-call-brings-lily-to-life)]** | Proves the architecture: one state machine plus data from the app scales to many characters and states. Expression consistency across the cast matters more than detail | The owl's proportions and colour; guilt-driven notifications; a mascot in every screen |
| **Headspace** | Soft, rounded, low-anxiety illustration; a calm brand voice | Warm character art can lower stress around a behaviour (rest, meditation, coming back) | Childlike moments in a fitness context (already flagged in DESIGN_DIRECTION §4) |
| **Finch** | A companion whose wellbeing is linked to the user's self-care | **Warning case:** it ties the character's state to user behaviour. We must never make the panda sad or the avatar weaker because someone missed a week (D-005, no-shame) | Character state as punishment |
| **Apple Memoji / Bitmoji / Mii** | Modular face builders with huge combination spaces; identity through a few strong features (hair, skin, glasses) | Users recognise friends by silhouette (hair and headwear) and colour first, faces second, so invest in hair and headwear variety | Uncanny realism; long, intimidating creators at onboarding |
| **Gentler Streak** | Compassionate framing of rest | The panda's "resting" pose is positive, never lazy | — |
| **Open Peeps / DiceBear** | Proof that a parts library plus a seeded config gives millions of combinations from tiny assets | Confirms the data-driven approach and the static SVG fallback | Using their art as our identity (licence and distinctiveness, see licences doc) |

**Principles distilled**

1. Silhouette first: the character must be identifiable as a solid shape at 24 px.
2. Few, strong features beat many small ones.
3. Expression comes from eyes, brows and mouth; motion carries the personality.
4. The character's state must never mirror the user's performance.
5. Restraint makes the character special: frequency is a design parameter.

---

## 3. Panda directions

All three use the same proportions, the same 7 expressions and the same poses, generated by one script ([`characters/explorations/lib/panda.js`](../../characters/explorations/lib/panda.js)), so they differ only in drawing language. Every colour comes from the tokens: fur is `#FFFFFF`, the black is `color.light.text #14202B`, and the accents are lake `#1E6B73` and cloudberry `#E8A33D`.

**Design finding that applies to all directions:** a panda drawn as a white body with floating black arms does not read as a panda below 48 px. The real panda marking, a black band over the shoulders into the arms with a white chest, fixed recognisability at 24 px. It is now part of every direction.

### 3.1 Direction A: Pebble *(recommended)*

| | |
|---|---|
| Visual rationale | Soft geometry: a rounded-square head (superellipse), circular ears, **upright pebble eye patches** that tilt slightly outward. Most pandas use teardrop patches that droop downward, which reads as sad; upright pebbles read as alert and kind, and are ownable |
| Colour philosophy | Two tones: ink and white. Accent colour appears only through props (woven scarf at milestones, cloudberry tongue when laughing). Works unchanged in dark mode, where the white fur gains contrast |
| Proportions | Head ≈ 63% of figure width; ears 1/3 of head width; eyes inside patches at the head's vertical centre. Adult proportions (no oversized baby eyes) |
| Expression language | Eye shape inside the patch (dot / arc / closed / wide) + mouth + head tilt ±6–8° + arm pose. Patches never move, which keeps it on-model |
| Silhouette | Ears + rounded-square head + shoulder band: unmistakable at 24 px |
| Animation potential | Highest. Flat rigid parts map 1:1 to Rive nodes; the patches act as natural "eye sockets" for blinks; the shoulder band hides arm joints |
| Mobile suitability | Best: few paths, no strokes to thin out, readable at 24 px on light and dark |
| Strengths | Calm, adult, brandable; shares a shape language with the human avatars (§4) |
| Weaknesses | The safest option. Personality must come from motion and a few signature gestures, or it risks feeling generic |

### 3.2 Direction B: Line

Monoline drawing matching the 1.75 px icon family. **Strengths:** editorial, unmistakably "design-studio Nordic". **Weaknesses:** the outline thins to nothing below 32 px, doubles the path count, and makes deformation harder (strokes scale with bones); it is also the least warm. Good for iconography, weak for a character.

### 3.3 Direction C: Felt

Hand-cut shapes with a textile feel and a **woven scarf in the group's member colours**, which links the mascot to the season-weave signature visual and to the group. **Strengths:** the warmest and most crafted; the scarf is a strong storytelling device. **Weaknesses:** the wobbly edges must stay consistent across every animated frame; textile detail turns into noise at small sizes; the highest production cost.

### 3.4 Recommendation

**[Recommendation, CD-003]** Direction **A · Pebble** as the base identity, borrowing **C's woven scarf** as a *milestone-only prop*: when a group completes a season, the panda wears a scarf woven from that group's member colours. That gives A the signature it lacks without putting texture on everyday screens.

Name proposals (optional, to check in Phase 1 naming): **Pinja** (Finnish, from *pinja*, stone pine), **Kivi** (Finnish, "stone", echoing Pebble). A name is not required; the product voice can say "the panda". **[Open]**

Personality, in one line: *a calm training partner who notices when you show up and never comments when you don't.* Signature gestures to develop in Phase 4: a small two-hand "you did it" clap, a slow approving nod, and the scarf toss at season completion.

### 3.5 3D

**[Recommendation]** Not for the product UI. A 3D panda raises file size, render cost and production time, and moves the brand toward "game". Blender is worth revisiting only for marketing renders after the 2D identity is approved.

---

## 4. Human avatar directions

The same six people drawn in three styles on the board ([`characters/explorations/lib/avatar.js`](../../characters/explorations/lib/avatar.js)).

| Style | Description | Verdict |
|---|---|---|
| **A · Pebble people** | Flat soft geometry, no outlines, ink features (dot or almond eyes, stroked brows and mouth), with a skin-shade rim on the face | **Recommended (CD-004).** Same language as the Pebble panda, readable at 32 px, rigs cleanly |
| B · Line | A with an ink outline around the silhouettes | Crisp at 120 px but noisy at 24–32 px, which are the sizes most avatars are shown at |
| C · Minimal | No nose or skin details | The calmest, but faces become less distinct, which defeats the purpose of identity |

**Relationship to the panda:** shared shape grammar (soft geometry, ink features, flat fills, the same ink colour) with different anatomy and palette. The panda is never one of the avatar options, and users are never animals (brief, Part I).

**Representation built into v0.1:** 10 skin tones with neutral ids (`skin-01`…`skin-10`, ordered only for picker layout), coily and textured hair styles (afro, coily puff, curls, box braids, locs) treated as first-class, hijab and turban as head coverings (not costumes), a hearing aid as an ear item, and no gender, age or body-type field anywhere. Mobility aids need full-body framing and are planned for Phase 4 (see [AVATAR_SYSTEM.md §2](AVATAR_SYSTEM.md)). **[Open]** Hijab, turban and textured-hair art should be reviewed by people who wear them before release.
