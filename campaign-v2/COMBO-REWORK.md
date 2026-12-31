# Card Combo Rework · Beta (`?effects=1`)

> **Scope:** Beta only (`newRules.ts`, `newRulesNational.ts`, `recipes.ts`, `hand.ts`, `cardRules.ts`). The standard game (`!save.experiment`) is unchanged.

## 1. x2 & x3 Link Bonuses

Currently, [`pay`](file:///home/antigravity/hamiltonwest/australia2028electionsimulator/campaign-v2/newRules.ts#L38-L45) only awards **+2 reach** for **One Link (x2)** and **+4 reach, −1 stamina** for **Both Links (x3)**.

### x2 · One Link (Venue↔Diary *or* Diary↔Crew)
- **Reach:** `+3` (up from `+2`)
- **Success bonus:**
  - **Local x2:** `+2 Unity`
  - **Media x2:** `+1 Support` (local) / `+1 Confidence` (national)
  - *(Cross-links via `also` or `endorsed` use the Diary’s tag bonus.)*

### x3 · Both Links (Venue↔Diary↔Crew)
- **Reach:** `+6` (up from `+4`)
- **Stamina:** `−1 stamina` (kept when natural Venue↔Diary↔Crew links hold)
- **Success bonus:**
  - **Local x3 (*Retail Politics*):** `+4 Unity`, `+2 Support` (local) / `+2 Confidence` (national), and **`−4` rival pressure**
  - **Media x3 (*Prime Time*):** `+3 Support` (local) / `+3 Confidence` (national), `+2 Unity`, and **`+5 PP`**
  - **Mixed x3 (*Both Links*):** `+3 Unity`, `+2 Support` (local) / `+2 Confidence` (national)
- **Backfire cushion:** Halves the Unity penalty on a backfire.

### Stacking with Signature Named Combos
- A **2-card Named Combo** counts as at least **x2**; adding a matching 3rd card upgrades it to **x3** on top of its signature reward.
- A **3-card Named Combo** automatically grants **x3** bonuses on success.

---

## 2. Realism Pass & Strict Exclusions

### Tag & Link Fixes
1. **`Shopping Centre Pre-Poll` (`prepollshop`):** Retag from `media` to `local` (handing out how-to-vote cards at a shopping centre is ground game, not broadcast media).
2. **`Photo Opportunity` (`photo`):** Allow linking with **any non-rest Venue** (`local` or `media`), so a photo op at a Shopping Strip, Town Hall, or Polling Booth still completes a **x3** link with `Camera Operator`.

### Strict Venue↔Diary Exclusions
Prevent nonsensical Venue + Diary links even when both share the `local` tag:
- **`Office` (`office`):** Does **not** link with `Marathon Rally` (`rally`), `Doorknocking` (`doors`), or `Street Walk` (`walk`). *(Links with `letters`, `forum`, `listen`, `commute`.)*
- **`Friendly Crowd` (`home`):** Does **not** link with `Marathon Rally` (`rally`). *(A backyard/friendly crowd isn’t a marathon rally.)*
- **`Town Hall` (`hall`):** Does **not** link with `Doorknocking` (`doors`) or `Street Walk` (`walk`). *(Links with `forum`, `listen`, `rally`, `commute`, `letters`.)*
- **`Station` (`platform`):** Does **not** link with `Doorknocking` (`doors`) or `Marathon Rally` (`rally`). *(Links with `commute`, `walk`, `listen`, `forum`.)*
- **`Shopping Strip` (`market`) & `Road Trip` (`road`) & Polling Venues:** Keep full `local` links.

---

## 3. Complete Combo List (10 Signature + 2 Link Tiers = 12 Total)

### Signature Named Combos (10)
| # | Name | Cards Required | Effect (on top of x2/x3 link bonuses) |
| --- | --- | --- | --- |
| 1 | **Taking the Fight to Them** | Rival’s stop (`contested`) + (`Community Forum` / `Talkback Calls` / `Doorknocking`) + `Volunteers` | `+1 Standing` (local & national) |
| 2 | **Morning Rush** | `Station` (`platform`) + `Station Greetings` (`commute`) | Choose tomorrow’s first Diary (`+1` next stamina if no deck) |
| 3 | **Packed Hall** | `Town Hall` (`hall`) + (`Community Forum` / `Listening Session`) | `+1 Standing` (local & national) |
| 4 | **National Audience** | `TV Studio` (`tv`) + `TV Debate` (`night`) | `+1 Standing` in a second area (local) / `1/3` gain in a second seat (national) |
| 5 | **Inbox Cleared** | `Office` (`office`) + `Reply to Residents` (`letters`) | Holds the rival’s target (no Standing lost tonight) |
| 6 | **Front Page** | `Photo Opportunity` (`photo`) + `Camera Operator` (`camera`) | Banks a story (`+8` reach to tomorrow’s Media Diary) |
| 7 | **Highway Blitz** *(new)* | `Road Trip` (`road`) + `Volunteer Drivers` (`drivers`) | Free travel + `+1 stamina` tomorrow |
| 8 | **Briefing Room** *(new)* | `Policy Launch` (`policy`) + `Research Desk` (`research`) | Halves scrutiny risk + `+4 reach` |
| 9 | **Airwaves Blitz** *(new)* | `Talkback Calls` (`callin`) + (`Phone Bank` / `Digital Team`) | `+4 reach` + `+2 Support` (local) / `+2 Confidence` (national) |
| 10 | **Booth Captain** *(new)* | Polling Day Booth (`sausage`, `schoolbooth`, `church`, `showground`) + `Volunteers` (`volunteers`) | `+5 reach` + `+3 Unity` |

### Generic Link Tiers (2)
| # | Tier | Condition | Bonus |
| --- | --- | --- | --- |
| 11 | **x2 · One Link** | Venue↔Diary *or* Diary↔Crew | `+3 reach`, `+2 Unity` (Local) or `+1 Support/Confidence` (Media) |
| 12 | **x3 · Both Links** | Venue↔Diary↔Crew | `+6 reach`, `−1 stamina`, `+4 Unity / +2 Support / −4 rival pressure` (Local) or `+3 Support / +2 Unity / +5 PP` (Media) |

---

## 4. Implementation Phases
1. **Phase 1 · Core Rules & Realism (`newRules.ts`, `newRulesNational.ts`, `campaignEffects.ts`, `cardRun.ts`, `tour.ts`, `leadership.ts`) — DONE (31 Dec 2026):**
   - Retagged `prepollshop` → `local` under `newRules.ts`, added `Photo Opportunity` universal non-rest Venue link, enforced strict Venue↔Diary exclusions, and added the 4 new signature combos (*Highway Blitz*, *Briefing Room*, *Airwaves Blitz*, *Booth Captain*).
   - Implemented x2 (`+3 reach`, `+2 Unity` or `+1 Support/Confidence`) and x3 (`+6 reach`, `−1 stamina`, `+4 Unity / +2 Support / −4 rival pressure` for Local, `+3 Support / +2 Unity / +5 PP` for Media, and halved Unity loss on backfire) in `pay()`, `comboEffects()`, `previewEffects()`, `cardRun.ts`, and `leadership.ts`.
2. **Phase 2 · Card Text & UI (`newRules.ts`, `newRulesNational.ts`, `compare.ts`, `Table.tsx`, `Resolution.tsx`, `Federal.tsx`) — DONE (31 Dec 2026):**
   - Added `comboLine()` and `betaPartners` so x2/x3 tiers and all Unity/Support/PP/pressure bonuses appear in the plan bar, turn summary, resolution tag, and national itinerary, while keeping standard-game `cardRules.ts` `partners` untouched.
3. **Phase 3 · Balance & Checks — DONE (31 Dec 2026):**
   - Added `combo-rework.test.mjs`, updated `new-rules.test.mjs`, `office-campaign.test.mjs`, `office-national.test.mjs`, `everyday.test.mjs`, and regenerated `nationalNight.fixture.json`. Verified with `npm run check` (34 test files), `npm run build`, `beta-browser.py`, and `keep-browser.py`.
