# Campaign Office Overhaul · Perks & Advantages

[Campaign V2 roadmap](ROADMAP.md) · [Trait rework](TRAIT-REWORK.md) · [Card effects beyond reach](CARD-EFFECTS.md)

Design brief for overhauling Campaign HQ **Perks** and **Advantages** (`office.ts`, `officeStock.ts`, `officeEffects.ts`) in the beta (`experiment` / `daily`). The standard game (`!experiment`) is untouched.

---

## 1. Why Overhaul Perks & Advantages

Right now, `officeStock.ts` holds **51 perks** and **25 advantages**, but most feel like minor flat stat tweaks rather than a satisfying 20-day build:

1. **Commons and Uncommons blur together.** Over half the perks are small conditional `+3` or `+5` reach bumps (*Phone Tree*, *Local Paper*, *Weekend Crowd*, *Corner Store*, *The Regulars*). Buying five of them rarely changes how you play a turn.
2. **No build structure or growth.** You can hold up to `PERK_LIMIT = 5` perks, but they have no categories, no synergies, and no way to level up. A Day 1 perk stays a tiny `+3` effect on Day 20.
3. **Legendaries are too timid.** Only 4 Legendaries exist (at 4% shop weight), and most just double a number (*Political Dynasty*) or trigger once (*The Messiah*). None break the rules of the Campaign Office or hand itself.
4. **Advantages are mostly flat numbers.** *Rally Cry* (`+8 reach`), *Open House* (`+10 Support`), *Team Barbecue* (`+10 Unity`), and *Dress Rehearsal* (`−15% risk`) are useful, but rarely create memorable tactical turns.

---

## 2. Core Design Pillars

### A. Five Campaign Categories (1 Per Category by Default)
Every Perk belongs to one of **five Categories**, turning your 5 perk slots into a complete Campaign Cabinet:

| Category | Focus | Typical Levers |
| --- | --- | --- |
| **Field** | Booths, areas, travel & Standing | Standing steps, travel waivers, pre-poll & marginal bonuses |
| **Media** | Broadcast, press, issues & stories | Issue alignment, repeat waivers, Press Stories, pitch & odds |
| **Machine** | Crew, deck, bookings & stamina | Stamina discounts, extra holds/draws, Bookings, multi-card plays |
| **War Chest** | PP economy, shop & Advantages | PP generation, shop discounts, refreshes, Reserve slots |
| **Morale** | Unity, Support & rival pressure | Track recovery, backfire shields, rival pressure suppression |

- **Default rule:** You may hold **at most 1 Perk per Category** (5 categories = 5 slots). The shop never wastes a slot offering a second perk in a category you already filled—**unless you hold a Legendary that breaks that rule** (such as *Factional Pact*).

### B. Perk Leveling (Levels 1 → 2 → 3)
Perks grow stronger over the 20-day campaign instead of going stale:

- **How you level up:**
  - Every odd-night visit offers **Upgrade Owned Perk** (once per visit, or whenever an owned perk rolls in the shop) for `50%` of its base PP price (Lv 1 → Lv 2) and `75%` (Lv 2 → Lv 3).
  - **Lv 1 → Lv 2** boosts the core numbers cleanly (~1.5×).
  - **Lv 3 (Mastered)** adds a **qualitative twist** (e.g., an extra PP refund, a free hold, a Standing echo, or waiving a drawback) so maxing a perk feels genuinely rewarding.

### C. Rule-Breaking Legendaries
Legendaries should let you do things that are otherwise **impossible** in the rules:
- Holding **2 perks of the same Category** (and unlocking a **6th perk slot**).
- Holding **2 Bookings at once** (one Diary + one Crew) at **0 stamina**.
- Playing **2 Crew cards** or **2 Advantages** in a single turn.
- Raising the **PP cap from 100 to 150** with **free shop refreshes**.
- Turning **backfires into zero-loss press stories**.

To make Legendaries a real part of a 20-day run rather than a 4% lottery ticket, raise Legendary shop weight across the campaign: **4% in Week 1 → 8% in Week 2 → 14% in Week 3**, with at least one guaranteed Rare+ offer from Visit 4 onward.

---

## 3. Reworked Perks by Category (40 Total · 2 Per Rarity Per Category)

### Field (Booths, Travel & Standing — 2C / 2U / 2R / 2L)
| Perk | Tier | Lv 1 | Lv 2 | Lv 3 (Mastered) |
| --- | --- | --- | --- | --- |
| **Doorstep Blitz** | Common | Doorknocking costs 1 less stamina; first new area/day adds +4 Support. | −1 stamina; +6 Support and +3 reach in new areas. | Also adds **+1 Standing** on your first new area win each week. |
| **The Long Road** | Common | Travel stamina is waived once every 2 turns and far stops gain +4 reach. | Travel waived every turn on Local stops; +5 reach. | Far stops also **add +1 Standing** on a win. |
| **Marginalia** | Uncommon | Rival stops & marginal areas gain +4 reach. | +6 reach; wins at rival stops cut rival pressure by 4. | Wins at rival stops also **add +1 Standing**. |
| **Counter-Ground** | Uncommon | When your rival takes Standing, your next visit gains +6 reach. | +9 reach and **−10% backfire risk** on that visit. | Also **strips 1 rival Standing** if you meet them at their stop. |
| **Grand Tour** | Rare | Visit 3 different areas to gain +4 reach for the rest of the run. | +6 reach after 3 areas; +10 PP on the 4th. | After 5 areas, **every win adds +1 extra Standing** in small/medium areas. |
| **Pre-Poll Blitz** | Rare | Polling places gain +5 reach. | +8 reach and −1 stamina at polling places. | Pre-poll **full vote scale opens 3 days early** & polling wins add +1 Standing. |
| **The Groundswell** | **Legendary** | Whenever you win while trailing in the seat, **echo +1 Standing** to another area you hold. | Echoes **+1 Standing to 2 other areas** and +25% of the vote gain. | Echoes **50% of the vote gain to up to 3 areas** every time you overtake or trail within 2%. |
| **Grassroots Wildfire** | **Legendary** | Three-Local plans add **+1 Standing to two areas** (visited + 1 held). | Travel is **free on all Local stops** and Local trios add +2 Standing. | Winning in a 3-Standing area **echoes +4 reach & +1 Standing** to held neighbours. |

### Media (Broadcast, Press & Issues — 2C / 2U / 2R / 2L)
| Perk | Tier | Lv 1 | Lv 2 | Lv 3 (Mastered) |
| --- | --- | --- | --- | --- |
| **On Message** | Common | Playing a Diary on today’s issue adds +3 reach and +3 Support. | +5 reach and +5 Support on issue. | First off-issue Media Diary each week **counts as on-issue**. |
| **Spin Room** | Common | Media Diaries are 6% safer; a backfire gives +4 Support. | 10% safer; backfire gives +6 Support. | First Media backfire each week **costs 0 Support**. |
| **Story Factory** | Uncommon | Every 2nd successful Media Diary banks a Press Story (+8 reach tomorrow). | Every Media win banks a story. | Banked stories also **cut rival pressure by 4**. |
| **Prime-Time Slot** | Uncommon | TV Studio & Local Studio stops gain +4 reach and cost 1 less stamina. | +6 reach, −1 stamina, and **+10% odds**. | Studio wins also **add +4 Support**. |
| **Master Debater** | Rare | TV Debate costs 1 less stamina, gains +6 reach, and restores 6 Unity on a win. | −1 stamina, +10 reach, +8 Unity, and **+15% odds**. | TV Debate **never needs a rest** and banks a Press Story on win. |
| **Editorial Board** | Rare | Press Delegation & Media Advisers gain +5 reach and cut rival pressure by 3. | +8 reach, −4 pressure, and −1 stamina. | Press wins **align tomorrow’s Issue** to your Media Diary. |
| **Saturation Bombing** | **Legendary** | **Media Diaries also link as Local** (at no Support penalty on wins). | Media Diaries link as Local **and waive the Repeat Diary penalty**. | Media Diaries **link as Local, never repeat-penalise, and draw +1 Media Diary** on reshuffle. |
| **24-Hour News Cycle** | **Legendary** | Playing a Media Diary **draws +1 extra Media Diary** tomorrow. | Media wins add **+15% early-vote scale**. | Media combos **pay double reach** and bank a Press Story every turn. |

### Machine (Crew, Deck, Bookings & Stamina — 2C / 2U / 2R / 2L)
| Perk | Tier | Lv 1 | Lv 2 | Lv 3 (Mastered) |
| --- | --- | --- | --- | --- |
| **Roster Captain** | Common | Cheap Crews (cost ≤2) give +1 stamina tomorrow. | Cheap Crews cost 1 less stamina and give +1 tomorrow. | Cheap Crews **never trigger fatigue** on consecutive days. |
| **Prepared Brief** | Common | Pinned cards gain +3 reach when played. | Pinned cards gain +5 reach and **−1 stamina** if Diary+Crew are both pinned. | Gain **+1 free Hold slot** in any row (can pin 2 cards in one row). |
| **Party Machine** | Uncommon | Crews costing 4+ cost 1 less stamina. | Cost 1 less and gain +4 reach. | Big Crews also **protect against low-Support scrutiny**. |
| **Quiet Operators** | Uncommon | Rest / Quiet Preparation restores +5 extra Unity and earns +4 PP. | +8 Unity, +6 PP, and +4 reach next turn. | Rest plans **prevent the rival from taking Standing**. |
| **Advance Team** | Rare | Booked cards cost 1 less stamina and gain +4 reach. | Cost 2 less stamina and +6 reach. | Booked cards **are never blocked** by a full/resting row. |
| **Deep Bench** | Rare | Your Crew row deals **+1 extra card** every morning. | **+1 Crew and +1 Diary** dealt every morning. | **+1 card in all 3 rows** every morning. |
| **Double-Booked** | **Legendary** | You may hold **2 Bookings per night** (1 Diary + 1 Crew). | Both Bookings cost **1 less stamina** and gain +4 reach. | Both Bookings cost **0 stamina** and **1 Booking/week is free of PP**. |
| **Shadow Cabinet** | **Legendary** | Once per week, **play 2 Crew cards in the same turn** (combining their reach and effects). | Twice per week, play 2 Crew cards. | **Every turn** you have 1 extra Crew option in hand, and 2-Crew plays save 1 stamina. |

### War Chest (PP Economy, Shop & Advantages — 2C / 2U / 2R / 2L)
| Perk | Tier | Lv 1 | Lv 2 | Lv 3 (Mastered) |
| --- | --- | --- | --- | --- |
| **Penny Pincher** | Common | Plans costing ≤5 stamina earn +3 PP; Bookings cost 5 less PP. | +5 PP on cheap plans; Bookings −5 PP. | **First refresh each visit is 5 PP cheaper.** |
| **Street Stall** | Common | Shopping Strip & Town Hall wins earn +3 PP. | +5 PP and +3 reach at Shopping Strip / Town Hall. | Also **refunds 1 stamina** on a win there. |
| **Deep Pockets** | Uncommon | On days starting with ≥40 PP, gain +4 reach. | +6 reach and **+4 PP** on odd nights when ≥35 PP. | Also **+10% odds** while holding ≥50 PP. |
| **Member Drive** | Uncommon | Gaining Support or Unity from a card earns +2 PP (up to 6/turn). | +3 PP (up to 9/turn). | Also **cuts the price of Advantages by 5 PP**. |
| **War Chest** | Rare | Spare stamina at dusk becomes 2 PP each (up to 6 PP). | 3 PP per spare stamina (up to 9 PP). | Up to **12 PP/night** and +5 PP whenever you win at a polling place. |
| **The Fixer** | Rare | First Advantage played each week stays in reserve (not consumed). | First Advantage each week stays in reserve **and costs 5 PP less to buy**. | **Gain a 3rd Reserve slot** for Advantages. |
| **Blank Cheque** | **Legendary** | **Shop refreshes cost 0 PP** and your PP cap rises from **100 to 150**. | Also earn **+8 PP every odd night** on entry. | **All shop items cost 25% less PP** and you can **play 2 Advantages on the same day**. |
| **Kingmaker** | **Legendary** | **Selling a Perk refunds 100% PP** and **doubles the bonus of your lowest-level perk**. | Also **adds +1 Level** to any new perk you buy. | **All your other perks count as +1 Level** (up to Lv 3). |

### Morale (Unity, Support & Backfire Shields — 2C / 2U / 2R / 2L)
| Perk | Tier | Lv 1 | Lv 2 | Lv 3 (Mastered) |
| --- | --- | --- | --- | --- |
| **Steady Hands** | Common | After a backfire, gain +12% odds and +4 Support next turn. | +18% odds and +6 Support next turn. | Also **waives low-Support scrutiny** for 2 turns after a backfire. |
| **Day Off** | Common | Plans with a Rest card or ≤4 stamina add +5 Unity. | +7 Unity and +3 Support. | Also **restores +2 extra stamina** for tomorrow. |
| **Broad Church** | Uncommon | Mixing Local + Media Diary/Crew adds +4 Support on a win. | +6 Support and +3 Unity on mixed wins. | Mixed wins also **cut rival pressure by 3**. |
| **Iron Discipline** | Uncommon | Lighting both links adds +3 Unity; while Unity ≥67%, gain +4 reach. | +4 Unity on double links; +6 reach at ≥67% Unity. | Double-link wins also **add +4 Support**. |
| **Political Survivor** | Rare | First time Unity or Support would drop ≤33%, it stops at 34%. | Triggers **once per campaign week** (not once per run). | When it saves you, **gain +5 PP and +10% odds next turn**. |
| **True Believers** | Rare | While Support and Unity are ≥67%, gain +5 reach and +10% odds. | +7 reach, +15% odds, and −1 stamina on 3-card combos. | Threshold drops to **≥55%**. |
| **Teflon Don** | **Legendary** | First backfire each week loses **0 votes and 0 Support/Unity**. | Also **banks a Press Story** when a backfire is absorbed. | Absorbed backfires **still add +1 Standing** in the visited area. |
| **Factional Pact** | **Legendary** | **Breaks the Category cap:** You may hold **2 Perks in the same Category**. | Also unlocks a **6th Perk slot** for your Cabinet. | If two perks share a Category, **both gain +5 reach and +4 Unity** when either fires. |

---

## 4. Reworked Advantages (Tactical Playmakers)

Replace flat stat-stick Advantages with high-impact tactical plays, grouped into four clear roles:

1. **Hand & Deck Manipulation:**
   - **Snap Polling** *(replaces Internal Polling)* — See the next 3 cards in **all 3 rows** AND **draw +1 card** in every row today.
   - **Leak to the Press** *(new)* — **Flip today’s Issue** (`Local` ↔ `Media`) to match your planned Diary card.
   - **Night-Before Blitz** *(new)* — Pin **all 3 cards** from today’s hand into tomorrow without them expiring.
   - **Fresh Pack** — Shuffle all discards back into all 3 piles AND **draw 1 fresh card** in any row right away.
   - **Encore** — Return today’s Crew card to the top of its pile **with −1 stamina cost tomorrow**.
2. **Map & Rival Disruption:**
   - **Hostile Takeover** *(replaces Hold the Line)* — If today works at your rival’s stop, **steal 1 Standing from the rival** and freeze rival pressure for 2 days.
   - **Spoiler Campaign** — Cancel the rival’s announced tactic today AND **reduce their next pressure by 6**.
   - **Deep Canvass** — On a win, gain **+2 Standing** in the visited area (instead of +1).
   - **Postal Push** — Today’s stop counts at **100% vote scale** even in Week 1, and adds **+4 reach**.
3. **Rule-Bending Combos:**
   - **Double Shift** *(replaces Extra Shift)* — Play **two Crew cards** today (pick a second Crew from your hand for free stamina).
   - **Last-Minute Endorsement** — Force both links to light today **and gain +5 reach per link** (absorbs *Perfect Match*).
   - **Viral Moment** — On a win, gain **+50% extra votes** AND **+10 Support** (or +10 Confidence nationally).
4. **Emergency Pivots & Economy:**
   - **Dead Cat** *(replaces Crisis Management)* — Set today’s backfire risk to **0%** and clear all rival pressure, at the cost of **−5 Unity**.
   - **Donor Dinner** — Trade **8 Support for +35 PP** (and unlock an extra shop refresh tonight).
   - **Overtime** — Gain **+4 stamina today** (costs 2 tomorrow).

---

## 5. National Campaign Integration

Every reworked Perk and Advantage keeps a clear `national` adaptation in `officeStock.ts` (`ruleOf(x, true)`):
- **Field** perks map **area → state** (`Standing`, travel across states, state echoes on *The Groundswell*).
- **Morale** perks map **Support → Public Confidence** and **Unity → Party Unity**.
- **Rule-breakers** (*Factional Pact*, *Blank Cheque*, *Double-Booked*, *Teflon Don*, *Shadow Cabinet*) work identically in national runs (`leadership.ts` + `officeEffects.ts`).

---

## 6. Implementation Roadmap

1. **Phase A · Categories & Leveling (`office.ts`, `officeStock.ts`, `OfficeDesk.tsx`, `office.css`) — DONE (31 Dec 2026):**
   - Added `category: 'field'|'media'|'machine'|'warChest'|'morale'` and `level: 1|2|3` to `Owned` and `Item`.
   - Enforced the 1-per-category cap in `buyBlock()` / `stockFor()` (bypassed by `factionalPact`), added `upgrade` action + `upgradeBlock()` + `upgradePrice()` in `office.ts` (with Undo support), scaled Legendary weights by week (`4% → 8% → 14%`), and added Category/Lv badges + Upgrade button in `OfficeDesk.tsx`.
2. **Phase B · Reworked Perks & Rule-Breakers (`officeStock.ts`, `officeEffects.ts`, `office.ts`, `politicalPower.ts`, `cardRun.ts`, `OfficeDesk.tsx`) — DONE (31 Dec 2026):**
   - Replaced the 50 old perks with the 40 reworked perks (2C/2U/2R/2L per category) with Lv 1/2/3 descriptions and scaling, plus rule-breaking Legendaries (*Blank Cheque* 150 PP cap + free refreshes + 25% off + 2 Advantages/day, *Kingmaker* 100% sell refund + +1 Lv on new/other perks + double lowest-level bonus, *Double-Booked* 2 bookings + free weekly booking, *Teflon Don* zero-loss backfires + story/standing, *Factional Pact* 6th slot + category pairing, *Shadow Cabinet* 2 Crew plays/extra Crew, *24-Hour News Cycle*, *Grassroots Wildfire*).
3. **Phase C · Reworked Advantages & National Parity (`officeEffects.ts`, `officeStock.ts`) — DONE:**
   - Implemented the upgraded tactical Advantages (*Snap Polling*, *Hostile Takeover*, *Double Shift*, *Donor Dinner*, *Perfect Match*, *Postal Push*, *Viral Moment*, *Spoiler*, *Overtime*, *Crisis Comms*, *Endorsement*) and updated `national` descriptions.
4. **Phase D · Balance & Checks — DONE:**
   - Verified with `npm run check` (33 test files including `office.test.mjs`, `office-campaign.test.mjs`, `office-national.test.mjs`), `npx tsc --noEmit -p .`, `npm run build`, and `office-browser.py` / `beta-browser.py`.
