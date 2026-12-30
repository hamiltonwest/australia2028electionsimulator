# Candidate and Leader Trait Rework

[Campaign V2 roadmap](ROADMAP.md) · [Leader traits](LEADER-TRAITS.md) · [Card effects beyond reach](CARD-EFFECTS.md)

Design proposal for reworking `leaderTraits.ts`, `candidateTraits.ts` and `memberEffects.ts` in the beta (`experiment` / `daily`). The standard game keeps its existing rules unchanged.

---

## 1. Where Things Stand (The Sweep)

An audit of the current trait tables shows why most leaders and candidates feel interchangeable in play:

| Scope | Source | Count | Reach-only | Stamina (`s`) | Odds (`o`) | Other levers |
| --- | --- | --- | --- | --- | --- | --- |
| Leader strengths | `leaderTraits.ts` | 143 | 110 (77%) | 32 (22%) | 1 (1%) | 0 |
| Leader weaknesses | `leaderTraits.ts` | 143 | 124 (87%) | 0 (0%) | 19 (13%) | 0 |
| Candidate strengths | `memberEffects.ts` (`good`) | 28 | 28 (100%) | 0 | 0 | 0 |
| Candidate weaknesses | `memberEffects.ts` (`bad`, `risky`) | 13 | 11 (85%) | 0 | 2 (15%) | 0 |

Three structural problems stand out:

1. **Almost everything is flat reach.** Nearly four in five leader strengths and almost nine in ten leader weaknesses only add or subtract reach. Every single candidate strength in `memberEffects.ts` is reach-only (`+2` to `+9`). In practice, players barely notice who they picked once the deck is dealt.
2. **Rarity and parliamentary service do not translate into gameplay.** `service.ts` already sorts all 142 catalogue leaders into six tiers by years in Parliament (`E` ≤3y, `D` 4–8y, `C` 9–14y, `B` 15–20y, `A` 21–29y, `P` 30+y), alongside 19 Vault Legends (`legends.ts`). Yet a Tier A 21-year Deputy Prime Minister (`richard_marles`: *Defence White Paper* — Rival’s stop + Local Diary +8 reach; *AUKUS Backlash* — Press Delegation −7 reach) plays almost identically to a Tier D 4-year backbencher (`ben_small`: Big stop +5 reach; Road Trip −7 reach). Even `P`-tier leaders and Vault Legends mostly just have slightly larger reach numbers or a `−1`/`−2` stamina discount.
3. **Leader traits disappear in national campaigns.** `leaderTraits.ts` is only called in local beta campaigns (`cardRun.ts:53`). National runs (`leadership.ts`) read `fx` from `nationalLeaders.ts` (Albanese and Taylor only) or `leaderProfiles.ts`, leaving the other 140+ collected leaders with no national trait identity.

---

## 2. Design Goals and Guardrails

1. **Every trait should change decisions, not just arithmetic.** A good trait should make you want a different card, visit a different area, manage Unity/Support differently, or take a calculated risk.
2. **Rarer and longer-serving leaders should feel genuinely special.** Tier `E`/`D` leaders can stay clean and straightforward; Tier `A`, `P` and Vault Legends should bend rules or open playstyles nobody else has.
3. **Keep one source of truth.** Rules and player-facing text must continue to be generated from the same object (`words()` in `leaderTraits.ts`, `effectWords()` in `memberEffects.ts`) so a card can never say one thing and do another.
4. **Preserve existing test invariants.**
   - No strength or weakness text printed twice; trait titles ≤ 34 chars, descriptions ≤ 80 chars (`leaderTraits.test.mjs`).
   - Strength and weakness overlap stays ≤ 60% (`leaderTraits.test.mjs`).
   - Same-person candidate + leader combinations (sitting members and Vault Legends) remain complementary (≤ 52% cross-cancellation on Legends).
   - Mark Latham remains the single deliberate dud (two weaknesses, no strength), but with more memorable non-reach penalties.
5. **Standard game untouched.** All new `Pays` fields and candidate effects remain gated behind `g.experiment`.
6. **Rename perks to fit reworked abilities.** Strength and weakness titles should be updated whenever a rework shifts a leader’s or candidate’s mechanical focus (keeping titles ≤ 34 chars and unique across `leaderTraits` / `candidateTraits`). Public-record and role-based naming rules remain in place.

---

## 3. Expanding the Effect Palette

The beta engine already has rich systems (`cardRun.ts`, `campaignEffects.ts`, `attributes.ts`, `politicalPower.ts`, `groups.ts`, `newRules.ts`) that traits never touch. Extending `Pays` in `leaderTraits.ts` and `Effect` in `memberEffects.ts` unlocks these levers cleanly:

| Lever | Proposed `Pays` field | How it works in `cardRun.ts` | Gameplay feel |
| --- | --- | --- | --- |
| **Candidate Support / Unity** | `sup?: number`, `uni?: number` | Applied alongside `resolveEffects` (`cardRun.ts:266`) and shown in the plan preview | Builds or drains row capacity (3/2/2 deal) and high-band interventions |
| **Political Power (PP)** | `pp?: number` | Added/deducted at turn close (`politicalPower.ts`) | Fuels Decisions, redraws, and summit/blitz plays |
| **Map Standing** | `stand?: number` | Extra `+1` Standing step in the visited area (clamped `−3..3`), or prevents Standing loss | Locks down key booths or suburbs faster |
| **Travel Waiver** | `freeTravel?: boolean` | Sets `travel = 0` for the turn (`cardRun.ts:61`) | Lets regional/far-flung leaders roam without Volunteer Drivers |
| **Rival Pressure** | `rival?: number` | Adjusts `nextPressure` (`cardRun.ts:70`), e.g. `−4` or freezes pressure (`hush`) | Shuts down opponent momentum without needing Full Mobilisation |
| **Backfire Shield** | `shield?: number` | Reduces `riskCost` on a failed check (`cardRun.ts:67`), or ignores low-Support `scrutiny` (`cardRun.ts:55`) | Encourages bold contested or media plays |
| **Stamina (both ways)** | `s?: number` | Already works for discounts; allow negative `s` on weaknesses (`costs 1 more stamina`) | Makes certain heavy plays genuinely awkward for tired or niche leaders |
| **Issue / Repeat Rule** | `onIssue?: boolean`, `noRepeat?: boolean` | Treats a matching scene as on today’s issue (`+9` reach), or waives the `−9` repeat penalty | Breaks normal Diary rules for signature specialists |
| **Early-Vote Scale** | `early?: number` | Modifies `voteScale` (`cardRun.ts:72`) in week 1 or 2 | Rewards fast-start or late-surge campaigners |
| **Hand / Deck Utility** | `redraw?: number`, `pin?: number` | Grants a free redraw or extra hold slot when triggered | Smooths awkward draws for organisers and strategists |

---

## 4. Tiered Leader Identity by Rarity and Service

Leader rarity in `collection/service.ts` already reflects parliamentary tenure (`careers.ts`). Gameplay should mirror that progression:

### Tier E & D · Common & Bronze (0–8 years · 25 leaders)
*Role: Reliable fundamentals.*
- Strengths use **1 primary lever** (reach, odds, +1 stamina discount, small PP `+3`, or `+4` Support/Unity).
- Weaknesses are clean, readable drawbacks (reach loss, `−10` odds, or `−4` Unity/Support).
- Example: **Max Chandler-Mather** (Tier E, 3y) — *Free School Breakfasts*: Doorknocking gains 6 reach and +5 Candidate Support / *Shouted Down*: Town Hall stops lose 6 reach and 4 Unity.

### Tier C · Silver (9–14 years · 47 leaders)
*Role: Tactical specialists.*
- Strengths combine **a condition with a secondary lever** (free travel, `+1` Standing, rival pressure relief, or PP generation).
- Weaknesses can tax stamina (`+1` cost) or drain tracks (`−5` Unity/Support) instead of always docking reach.
- Example: **Andrew Hastie** (Tier C, 13y) — *SAS Captain*: A Media Diary at your rival’s stop gains 8 reach and 10 points of odds / *Parade-Ground Manner*: Listening Sessions lose 5 Support.

### Tier B · Gold (15–20 years · 34 leaders)
*Role: Campaign-shaping operators.*
- Strengths introduce **rule bends** (e.g. ignoring low-Support scrutiny, waiving repeat penalties on a signature card, or generating PP + track swings together).
- Weaknesses carry sharper strategic trade-offs (higher backfire risk, extra rival pressure, or stamina penalties).
- Example: **Jim Chalmers** (Tier B, 15y) — *Budget Night*: A Policy Launch gains 6 reach, costs 1 less stamina and generates 5 PP / *Cost-of-Living Squeeze*: Shopping Strip stops lose 6 reach and 5 Support.

### Tier A · Holo (21–29 years · 27 leaders)
*Role: Signature mechanics.*
- Every Tier A leader should feel like a distinct build-around archetype. Their strength either **rewrites a core constraint** (e.g. free interstate/far travel, waiving repeat penalties, adding `+1` Standing, freezing rival pressure) or **pays across multiple systems** (stamina + PP + track).
- **Case study — Richard Marles (Tier A, 21 years):**
  - *Current:* Defence White Paper (Rival’s stop + Local Diary +8 reach) / AUKUS Backlash (Press Delegation −7 reach).
  - *Proposed:* **Defence White Paper** — *A Media Diary at your rival’s stop gains 6 reach and freezes rival pressure for a turn* (`r: 6, rival: -4` or `hush`). **AUKUS Backlash** — *A Press Delegation costs 1 more stamina and loses 5 Candidate Support* (`s: -1, sup: -5`).
  - *Why it is better:* Marles becomes a deterrence specialist who duels the rival in the media while managing sensitivity around defence/press scrutiny.
- Other Tier A examples:
  - **Penny Wong (26y):** *Forensic Calm* — Media Diary gains 12 points of odds and ignores low-Support scrutiny / *Senate Estimates Stare* — Street Walk loses 5 Support.
  - **Tony Burke (24y):** *Same Job, Same Pay* — Union Organisers cost 1 less stamina, gain 5 Unity and 4 PP / *Canberra Bubble* — Small-area stops lose 4 Support.
  - **Peter Dutton (23y):** *Queensland Copper* — Rival’s stop gains 6 reach and halves backfire cost / *Lost Dickson* — Marginal Area stops lose 5 reach and 5 Support.

### Tier P · Prism (30+ years · 9 leaders) & Vault Legends (19 cards / 23 people)
*Role: Iconic, rule-breaking powerhouses.*
- These are the rarest pulls in the game and should feel exciting the moment you unlock them.
- Give them **high-ceiling signature effects** paired with **historically resonant weaknesses** (keeping the one-strength, one-weakness rule):
  - **Robert Menzies (Tier P, 38y · Legend):** *The Forgotten People* — Morning Radio gains 10 reach, costs 1 less stamina and adds +8 Support / *Communist Party Ban* — Union Organisers lose 6 reach and 6 Unity.
  - **Bob Hawke (Tier C, 11y · Legend):** *The Accord* — Union Organisers cost 2 less stamina, gain 6 reach and add +8 Unity / *No Child in Poverty* — A Policy Launch loses 6 reach and 5 Support.
  - **Paul Keating (Tier A, 26y · Legend):** *The Big Picture* — A Diary costing 4 or more gains 8 reach and +6 PP / *The Recession We Had to Have* — A Shopping Strip stop loses 6 reach and 6 Support.
  - **Gough Whitlam (Tier A, 26y · Legend):** *It’s Time* — In week 1 and 2, plans gain +15% vote scale and +4 Support / *The Loans Affair* — A Press Delegation loses 8 odds and 5 Unity.
  - **Anthony Albanese (Tier P, 32y):** *Safe Hands* — Plans costing 6 or less gain 4 reach, +4 Unity and halve backfire cost / *Third-Term Itch* — Repeating yesterday’s Diary loses 6 reach and 6 Unity.
  - **John Howard (Tier P, 34y · Legend):** *Howard’s Battlers* — Talkback Calls gain 10 reach and +1 Standing in the visited area / *WorkChoices* — Union Organisers lose 7 reach and 6 Support.
  - **Bob Katter (Tier P, 53y · Legend):** *Let a Thousand Blossoms Bloom* — Stops that cost travel are free to reach, gain 6 reach and +4 PP / *Crocodile Tangent* — A Media Diary loses 4 Support.
  - **Mark Latham (Tier B, 20y · The Dud):** Keep two weaknesses, upgraded to non-reach penalties: *L-Plate Latham* — Plans costing 10 or more lose 5 reach and 5 Unity; *That Handshake* — A hearing at your rival’s stop loses 10 odds and adds +4 rival pressure.

---

## 5. Candidate Card Rework (`memberEffects.ts` & `candidateTraits.ts`)

Candidate traits apply in the home seat alongside the leader (`cardRun.ts:54`). Because a player fields **two** characters locally (Candidate + Leader), candidate traits should stay concise and local-focused while breaking out of the reach-only rut.

### Expand `memberEffects.ts`
Add ~10 new `good` keys and ~6 new `bad`/`risky` keys covering non-reach local levers:

- **New `good` keys:**
  - `localUnity` (`+5` Unity on Local Diary + Local Crew)
  - `forumSupport` (`+6` Support on Forums/Listening Sessions)
  - `farTravel` (Stops that cost travel are free + `+3` reach)
  - `nearStamina` (Stops near the electorate office cost 1 less stamina)
  - `pollStanding` (`+1` extra Standing at polling places)
  - `rivalShield` (Halves backfire vote loss at your rival’s stop)
  - `freshPP` (`+3` PP when playing a Diary you didn’t play yesterday)
  - `mediaOdds` (`+10` odds on Media Diary with Media Crew)
  - `grassroots` (`+1` Standing when playing three Local cards)
- **New `bad` / `risky` keys:**
  - `unityLoss` (`−5` Unity on a condition, e.g. Media Crew or Rival’s stop)
  - `supportLoss` (`−5` Support on a condition, e.g. Forums or Media Diary)
  - `heavyTravel` (Stops that cost travel cost 1 more stamina)
  - `mediaCost` (Media Diary cards cost 1 more stamina)
  - `rivalPressure` (Leaving your rival unopposed or losing at their stop adds extra pressure)

### Rebalancing `candidateTraits.ts` and `members.ts`
- **Sitting Ministers & Key Challengers (`candidateTraits.ts`):** Upgrade their candidate cards first so they complement (not copy) their leader card. For example, **Richard Marles** in Corio: *Geelong Supporter* (`nearStamina`: stops near the office cost 1 less stamina) / *Deputy PM’s Diary* (`large`: large-area stops lose 2 reach — or `heavyTravel`: stops that cost travel cost 1 more stamina).
- **240 Nominees (`members.ts`):** Gradually assign the new non-reach keys across `members.ts` by archetype (regional MPs get `farTravel`/`grassroots`, media performers get `mediaOdds`/`supportLoss`, organisers get `localUnity`/`freshPP`), keeping `seats.test.mjs` green.

---

## 6. Card Drop Chances and Deck Weighting

Today, `named(id)` in `leaderTraits.ts` guarantees 2 copies of a strength’s card in the 20-card row (`deck.ts:42`), **but only** for pure single-card leader scenes (like `union` for Tony Burke or `radio` for Menzies). Two gaps follow:
- **Compound traits get zero deck help.** If a perk pairs a specific card with another condition (e.g. a venue or rival’s stop), `named()` returns `[]`, so the card might not even appear in the 20-card deck.
- **Candidate perks get zero deck help.** `cardRun.ts:99` only passes `named(save.leader)` to `newDeck()`, ignoring the candidate’s trait.

### Proposed Deck Rules (`deck.ts` & `leaderTraits.ts`)
1. **Explicit card & tag hooks on traits:** Allow any trait (including compound scenes and candidate traits) to declare `cards?: string[]` or `biasTag?: 'local' | 'media'` alongside its `when` condition, so `named()` collects every card a strength relies on.
2. **Slightly higher drop rate for signature cards:**
   - **Raise the row cap from 2 to 3 copies** in `deck.ts` (`recipe()`, line 42) when a leader’s strength names a specific card (moving it from 10% to 15% of the 20-card row — enough to feel noticeably more reliable without guaranteeing it every turn).
   - **Soft tag weighting on open slots:** If a strength rewards a card family (e.g., *Media Diaries* or *Local Crews*), slightly weight the remaining `open` slots in `recipe()` toward that tag while still enforcing `sound()` (≥ 10 cheap cards, ≥ 5 Local, ≥ 5 Media).
   - **Candidate card boost:** Pass `[...named(leader), ...candidateNamed(nominee)]` into `newDeck()` at `cardRun.ts:99` (capped at +1 extra copy per card from the candidate side so the deck stays varied).

---

## 7. Bringing Leader Traits to the National Campaign

Currently `leadership.ts` only checks `fx` from `nationalLeaders.ts` (Albanese and Taylor) and `leaderProfiles.ts`. A `nationalTraits.ts` table (or `national` field on `leaderTraits.ts`) can give every Tier B/A/P leader and Vault Legend a national `fx` modifier, using the existing `Effects` shape (`gain`, `gainAt`, `pitch`, `pitchAt`, `risk`, `riskAt`, `repeat`, `loss`) plus national tracks (`confidence`, `unity`, `pp`):

- **Example (Marles nationally):** Bonus `pitch` on defence/security visits in marginal seats; extra `risk` on national press appearances.
- **Example (Albanese nationally):** Lower `repeat` penalty across consecutive state visits; higher `loss` if Confidence drops below 35%.
- **Example (Hawke / Keating / Howard nationally):** Stronger `gainAt` in specific state or suburban bands, or interstate travel discounts.

---

## 8. Implementation Plan and Balance Gates

1. **Phase 1 · Engine, Deck & Text Plumbing — DONE (30 Dec 2026):**
   - Extended `Pays` in `leaderTraits.ts` (`sup`, `uni`, `pp`, `stand`, `freeTravel`, `rival`, `shield`, `noRepeat`, `onIssue`, `early`, plus optional `cards` tuple element) and updated `words()`, `traitsFor()`, and `named()`.
   - Updated `deck.ts` (`recipe()` copy cap 2 → 3 for single signature strength cards) and wired all new `Pays` fields into `cardRun.ts` (`assess()`, `play()`, `ownEffect()`, `traitChange()`), `campaignEffects.ts` (`previewEffects()`), `Table.tsx`, and `verdict.ts`.
   - Updated `leaderTraits.test.mjs`, `office-campaign.test.mjs`, and `everyday.test.mjs`.
   - *Remaining from Phase 1 for Phase 3:* soft tag weighting on `open` slots in `deck.ts` and passing `candidateNamed(nominee)` into `newDeck()` at `cardRun.ts:99`.
2. **Phase 2 · Tier P, Vault Legends & Tier A Leaders — DONE (30 Dec 2026):**
   - Reworked all 9 Tier P leaders, all 18 Vault Legend entries, Mark Latham, and all Tier A leaders (45 leaders total, including `richard_marles`, `anthony_albanese`, `penny_wong`, `tony_burke`, `peter_dutton`, `bob_hawke`, `paul_keating`, `gough_whitlam`, `robert_menzies`, etc.) and regenerated `LEADER-TRAITS.md`.
3. **Phase 3 · Tier B–E Leaders & Candidate Sweep — DONE (30 Dec 2026):**
   - Reworked all remaining Tier B–E leaders in `leaderTraits.ts` (all 143 entries now use varied non-reach levers appropriate to their tier) and regenerated `LEADER-TRAITS.md`.
   - Expanded `memberEffects.ts` with 10 new non-reach `good` keys (`localUnity`, `forumSupport`, `farTravel`, `nearStamina`, `pollStanding`, `rivalShield`, `freshPP`, `mediaSafe`, `grassroots`, `rivalCalm`) and 6 new non-reach `bad` keys (`unityLoss`, `supportLoss`, `heavyTravel`, `mediaCost`, `localDrain`, `rivalHeat`), all gated behind `ownCandidate()` / `experiment` so the standard game is untouched.
   - Wired `memberExtra()` and `candidateNamed()` into `candidateTraits.ts`, `cardRun.ts` (including `newDeck()`), `Table.tsx`, and `verdict.ts`, upgraded all 109 `candidateTraits.ts` entries, and upgraded all 135 sitting MPs in `members.ts` for beta play via `betaGood`/`betaBad` without altering the standard game.
4. **Phase 4 · National `fx` Hook & Docs — DONE (30 Dec 2026):**
   - Extended `Effects` in `nationalLeaders.ts` with `pp`, `sup`, `uni`, `stand`, and `shield`, enriched all 14 `challengers`, created `nationalTraits.ts` (`nationalTraitsFx()`), and wired all new national levers into `leadership.ts` (`terms()`, `leaderAt()`, `notes()`, and `leadership()`).
   - Regenerated `LEADER-TRAITS.md`, `catalogue.json`, `made.json`, and updated `ROADMAP.md`.
