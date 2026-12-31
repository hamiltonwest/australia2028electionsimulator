# Evening News & Local Dispatches Rework · Beta (`?effects=1`)

> **Scope:** Beta only (`questions.json`, `events.ts`, `EventPaper.tsx`, `headlines.ts`, `groups.ts`, `cardRun.ts`). The standard game (`!save.experiment`) keeps its original 6-card `events.ts` behaviour unchanged.

## Why Rework It
Currently, [questions.json](file:///home/antigravity/hamiltonwest/australia2028electionsimulator/campaign-v2/questions.json) has only **6 local stories**, and [events.ts](file:///home/antigravity/hamiltonwest/australia2028electionsimulator/campaign-v2/events.ts) forces every story into the exact same 3-option template (`Promise +0.09 / −0.28`, `Gamble +0.22 / −0.21`, `Sure Thing +2 PP / −0.07`). Every campaign plays the same 6 stories with identical numbers.

---

## 1. 30 New Local Stories (36 Total)

Drawn from the main non-beta campaign’s `campaign-data.js` / `campaign-data2.js` and `campaign-photos.js` (using the existing `assets/img/qcards/*.webp` photo and credit; any story without a valid photo uses a clean blank placeholder).

| # | ID | Title | Photo Source | Theme / Groups |
| --- | --- | --- | --- | --- |
| 1 | `CAMP_ECON_01` | RBA Statement on Monetary Policy | `qcards/camp_econ_01.webp` | Mortgage holders & cost of living |
| 2 | `CAMP_ECON_03` | Negative Gearing and Super Tax Scare | `qcards/camp_econ_03.webp` | Homeowners, investors & retirees |
| 3 | `CAMP_ENER_01` | Heatwave and Grid Alert | `qcards/camp_ener_01.webp` | Energy bills & reliability |
| 4 | `CAMP_CRIS_02` | Candidate Social-Media Scandal | `qcards/camp_cris_02.webp` | Local campaign crisis & Unity |
| 5 | `CAMP_B2_05` | Western Sydney Tolls and Airport Rail | `qcards/camp_b2_05.webp` | Commuters & outer suburbs |
| 6 | `CAMP_B2_07` | Suburban Rail Loop or Outer-Suburban Roads | `qcards/camp_b2_07.webp` | Commuters & infrastructure |
| 7 | `CAMP_B2_20` | Small-Business Insolvencies | `qcards/camp_b2_20.webp` | Small business & high streets |
| 8 | `CAMP_B2_22` | Childcare Subsidies or Family Tax Splitting | `qcards/camp_b2_22.webp` | Young families |
| 9 | `CAMP_B2_24` | Rezoning Around Train Stations | `qcards/camp_b2_24.webp` | Renters vs local residents |
| 10 | `CAMP_B2_26` | Vehicle Standards and the “Ute Tax” Scare | `qcards/camp_b2_26.webp` | Tradies & outer suburbs |
| 11 | `CAMP_B2_28` | Regional Aged Care Closures | `qcards/camp_b2_28.webp` | Seniors & regional care |
| 12 | `CAMP_B3_03` | The First-Home Buyers’ Town Hall | `qcards/camp_b3_03.webp` | First-home buyers & youth |
| 13 | `CAMP_B3_08` | Student Debt and Free TAFE | `qcards/camp_b3_08.webp` | Youth & apprentices |
| 14 | `CAMP_B3_09` | Public School Funding | `qcards/camp_b3_09.webp` | Families & teachers |
| 15 | `CAMP_B3_11` | Youth Crime and Bail Laws | `qcards/camp_b3_11.webp` | Suburban safety & law/order |
| 16 | `CAMP_B3_14` | ABC Funding and Regional Newspapers | `qcards/camp_b3_14.webp` | Local media & regional towns |
| 17 | `CAMP_B3_24` | Regional Bank Branch Closures | `qcards/camp_b3_24.webp` | Local shops & seniors |
| 18 | `CAMP_B3_26` | Food or Energy: Solar on Farmland | `qcards/camp_b3_26.webp` | Rural voters vs green transition |
| 19 | `CAMP_B3_27` | Regional Doctor Shortages | `qcards/camp_b3_27.webp` | Local GPs & bulk-billing |
| 20 | `CAMP_B3_40` | A Hot-Mic Gaffe at a Bakery | `qcards/camp_b3_40.webp` | Trail gaffe & media spin |
| 21 | `CAMP_B3_43` | The Marginal-Seat Grants Row | `qcards/camp_b3_43.webp` | Local integrity & funding |
| 22 | `CAMP_B4_02` | The Insurance Affordability Crisis | `qcards/camp_b4_02.webp` | Homeowners & flood/fire zones |
| 23 | `CAMP_B4_03` | The Minimum Wage | `qcards/camp_b4_03.webp` | Retail, hospitality & unions |
| 24 | `CAMP_B4_04` | Rules for the Gig Economy | `qcards/camp_b4_04.webp` | Casual workers & small business |
| 25 | `CAMP_B4_08` | Builder Collapses | `qcards/camp_b4_08.webp` | Homebuyers & tradies |
| 26 | `CAMP_B4_09` | The “Pub Tax” | `qcards/camp_b4_09.webp` | Local hospitality & voters |
| 27 | `CAMP_B4_11` | Childcare Safety and Fee Caps | `qcards/camp_b4_11.webp` | Families & carers |
| 28 | `CAMP_B4_14` | Dental Care in Medicare | `qcards/camp_b4_14.webp` | Health & seniors |
| 29 | `CAMP_B4_15` | Power Bill Rebates or Tariff Reform | `qcards/camp_b4_15.webp` | Households & retirees |
| 30 | `CAMP_B4_21` | Buses, Ferries and Commuter Car Parks | `qcards/camp_b4_21.webp` | Daily commuters |

---

## 2. Varied Mechanics & Stakes (Breaking the Template)

Instead of identical numbers on every card, each story gets **customised rewards and trade-offs** using existing campaign levers:
- **Option 0 · Local Commitment / Action:** Promise a `Community Forum` or `Listening Session` next turn (`+0.10` to `+0.16 pts` + `+1 Standing` if kept; `−0.25 pts` if broken).
- **Option 1 · Media Clash / Bold Gamble:** Variable odds (`45%`–`75%`), e.g. high-risk `50%` for `+0.30 pts` & `+6 Support`, or `70%` for `+0.20 pts` & `−4` rival pressure.
- **Option 2 · Tactical / Organisational Play:** Varied by story — either gain `+4` to `+8 PP` / `+6` to `+10 Unity`, **spend `8–12 PP`** for a zero-risk `+0.18 pts` & `+5 Support` local blitz, or trade `−1` stamina tomorrow to calm rival pressure (`−4`).
- **Rotating 6-Option Suite:** Each of the 30 beta stories carries 6 total options (2 Promises, 2 Gambles, 2 Sure Things) — each slot independently rotates between its primary and `alt` variant per seed and turn (8 combinations per story) with matching stakes, odds, and voter group shifts.
- **Voter Groups:** Each story shifts 1–2 relevant voter groups per option in `betaNews.ts` (`groups` / `alt.groups`) and `groups.ts` (`eventGroups`).

---

## 3. Newspaper Polish & Follow-Ups (`EventPaper.tsx`, `headlines.ts`)
- **Rival Reaction Box:** A short line in the morning edition showing the rival’s angle on the same story (hinting which voter group is in play).
- **Stop Press Follow-Up:** When a promise is kept/broken or a gamble lands big/backfires, show a **"Stop Press"** callout on the next newspaper edition.
- **Clean Blank Photo Fallback:** If a card’s `photo.src` is missing or empty, render a clean engraved newspaper placeholder frame without broken image icons.

---

## 4. Implementation Phases
1. **Phase 1 · Story Bank & Mechanics (`questions.json`, `events.ts`, `groups.ts`, `cardRun.ts`):**
   - Add the 30 stories with their `CAMPAIGN_PHOTOS` entries, custom option effects (Unity, Support, PP, Standing, Rival Pressure, variable odds, PP-spend options), and `eventGroups` shifts (gated to beta).
2. **Phase 2 · Newspaper Copy & UI (`EventPaper.tsx`, `headlines.ts`, `paper.css`):**
   - Add story intros, option blurbs, Rival Reaction line, Stop Press follow-up banner, and blank photo fallback.
3. **Phase 3 · Checks & Docs:**
   - Add unit tests for the 36-story bank and custom option effects, update `ROADMAP.md`, run `npm run check`, `npm run build`, and browser checks (`beta-browser.py`, `keep-browser.py`).
