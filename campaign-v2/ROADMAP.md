# Campaign V2 roadmap

**Collection card text.** The strength and weakness panels share the available height according to their text, so longer traits fit inside the existing card frame.

**Local evening news.** Paid answers use the PP balance at the time the answer settles, before trait and perk income from that evening.

**Local stamina.** The fallback for a hand with no affordable plan uses the final price of each trio, including travel and candidate or leader traits.

**Phone main menu.** The folded newspaper fits the masthead and headline to one line each, updating when the font or page width changes. The folded front page sets collection counts beside Play and bends the main story around the bottom edge. Play flips the folded paper over to reveal setup on its back.

**Beta starters.** Blank collections get leader editions for Anthony Albanese and Angus Taylor, plus one random sitting Liberal candidate and one random sitting Labor candidate. The draw is saved with the profile.

**Campaign setup.** Unlocked identifies seats and leaders available to play. New local setups pick an unlocked seat with its sitting MP and an available default leader. Random Ticket also randomises the candidate and leader.

**Wikipedia election history.** Seat change arrows use each party’s previous election result. Confidence-and-supply seats stay visible in the government bar and are excluded from party changes.

**Mobile Election Night.** Live Count has its own browser tab between the video and Wikipedia. Desktop retains the two-screen broadcast. Tapping a tab keeps its selected fill continuous with the address bar.

**Phone election night.** The playback controls scroll behind the pinned video, including when the local count is running.

**Perk limit.** Both local and national campaigns allow five perks at a time. Selling one opens a slot immediately. Sold perks remain out of the offer pool.

**Phone map.** Local campaign views leave extra space around the route and limit automatic zoom for clustered stops. Manual zoom is unchanged.

**Campaign office prices.** Halve the original PP cost of each perk, advantage, booking and refresh, rounding down to a multiple of 5. Apply earned discounts afterwards. Refunds still use the amount paid.

**Standard game cards.** The cost and tag row uses `cardCostRow` so the collection binder’s absolute positioning cannot move it over card text or beyond the viewport.

**Mobile office.** Offers use a two-column icon and description layout beside Buy. The tab supplies the heading when Campaign Wall is available.

**Beta photos.** The 142 cards in the workbook each use their own photo in `assets/img/campaign-cards/beta/`. See `betaPhotos.ts` and the About page for credits. The standard game retains its original artwork. Treasurer uses the parliamentary photograph by Hilary Wardhaugh (Getty Images). Viral Stunt is now a local photo. On 30 December 2026 the owner supplied replacements for 19 unsuitable photos, including all the old shared deck photos; several are editorial or stock with rights unverified (see About). Street Stall shows Gympie Labor at Tin Can Bay Markets. Friendly Crowd and Policy Unit use the supplied Prahran and conference room photographs. Wind Farm uses the Arthur Rylah Institute landscape. Doorknocking uses the Canberra Daily lead photo. Whip’s Office uses the Prime Minister’s desk at Old Parliament House. Talkback Calls shows Tony Abbott on 2GB. Doorstop Interview uses Tony Burke’s Parliament House press photo. Handwritten Notes uses a satirical image from Have I Got News For You. Route Planners shows the Melway street directory photographed by Felicity Greenland. Showground Booth and School Polling Place have dedicated photos in addition to the 142 original slots.

New to this project? Read [AGENTS.md](../AGENTS.md) first.

## Where things stand · 30 December 2026

**In the beta now**

- **Evening news rework (31 December).** Expanded local beta dispatches from 6 to **36 stories** (`betaNews.ts` drawn from `campaign-data.js` / `campaign-data2.js` and `campaign-photos.js`), with each of the 30 beta stories carrying **6 rotating options** (2 Promises, 2 Gambles, 2 Sure Things — 8 combinations per story), tailored option stakes (Unity, Support, Standing, Rival Pressure, variable odds, and PP-spend blitzes), **Rival Watch** cues, **Stop Press** follow-ups, and blank photo fallbacks. See [News rework](NEWS-REWORK.md).

- **Card combo rework (Phases 1–3, 31 December).** Upgraded **x2** (`+3 reach`, `+2 Unity` or `+1 Support/Confidence`) and **x3** (`+6 reach`, `−1 stamina`, `+4 Unity / +2 Support / −4 rival pressure` for Local, `+3 Support / +2 Unity / +5 PP` for Media, plus halved Unity loss on backfire) link bonuses, added 4 new signature combos (*Highway Blitz*, *Briefing Room*, *Airwaves Blitz*, *Booth Captain*) for 12 total combo types, retagged `prepollshop` to `local`, let *Photo Opportunity* link with any non-rest Venue, and enforced strict Venue↔Diary realism exclusions. See [Combo rework](COMBO-REWORK.md).

- **Campaign Office perk & advantage rework (Phases A–D, 31 December).** Rebuilt the 40 perks (2C/2U/2R/2L per category) with 1-per-category builds, Lv 1→2→3 upgrades (with Undo), week-scaled Legendary weights, rule-breaking Legendaries (*Blank Cheque*, *Kingmaker*, *Double-Booked*, *Teflon Don*, *Factional Pact*, *Shadow Cabinet*, *24-Hour News Cycle*, *Grassroots Wildfire*), upgraded tactical Advantages, rarity borders/tier colours, and venue stopNo / Rival card badges. See [Office rework](OFFICE-REWORK.md).

- **Leader & candidate trait rework (Phases 1–4, 30 December).** Extended `Pays` in `leaderTraits.ts` beyond reach, raised signature deck weighting to 3 copies in `deck.ts`, reworked all 143 leaders, upgraded all 240 beta candidate cards via `memberEffects.ts` and `candidateTraits.ts` (keeping the standard game untouched), and wired national trait levers (`pp`, `sup`, `uni`, `stand`, `shield`) into `nationalLeaders.ts`, `nationalTraits.ts` and `leadership.ts`. See [Trait rework](TRAIT-REWORK.md) and [Leader traits](LEADER-TRAITS.md).

- **Main menu** opens the beta with Play, Shop, Binder, Options and Quit Game. Use [direct setup](https://electionsimulator2028.au/campaign-build/?effects=1#play) to skip it. The menu shares the setup screen’s typography and rounded controls. The map respects reduced motion. [Menu brief](BUILD-BRIEF.md#main-menu).

- **Menus and card inspection** share responsive controls and panel transitions. Politician cards keep Classic’s canonical 340 × 475 px frame everywhere (setup, pack reveals, inspector and turn dispatches), scaling uniformly via `--cs` when space is tight on phones or multi-card fans. Cards lift in a 3D spring arc with a diagonal foil sheen while hiding the resting card underneath so it never doubles up, and backs show real Electorate Profile or Political Profile dossiers instead of Classic rules. [Interaction brief](BUILD-BRIEF.md#card-pickup). A card leans on a spring worked out frame by frame (`useCardMotion` in `TradingCard.tsx`), only its flat outline listens for the pointer, and its stars sit inside `.tc-flip` so they lean and turn with it. In hand it rests front-on and can be grabbed and spun like the series cards in the binder: a drag turns it and it settles on the nearer side, a tap flips it, and a quick flick with a finger goes to the next card.
- **Options → Save / Load Profile** transfers Classic and beta progress by text file or code. The beta offers four cheats. CheatMachine unlocks playable leaders for local and national campaigns. Setup portraits are in colour once you own them. [Profile controls](BUILD-BRIEF.md#profile-controls)
- All 150 seats, each played for its sitting member's party, with its own map, areas, stops, par and how-to-vote card.
- **H5 · National preference deals** give both leaders an editable party ticket on day 8. Preview House changes, then see the rival response on day 9. [Rules](PREFERENCES-BRIEF.md) and [first measurements](BALANCE-B2.md).
- **M5 · National map** includes six base cities, weekly travel relief, state standing, both planes, three recent legs and competitive seats in the forecast and city insets.
- National campaigns for Labor and the Coalition, with bigger stakes and a named goal for each opening, such as Stay in Government on 76 seats.
- Three starting conditions from real polls: Mid-Term Blues, Labor Recovers and Coalition Rebirth.
- Full map screen, collector cards, news ticker, newspaper events, voter groups, preference deals on day 8 and a live election night for local seats.
- **Margin Goal:** seats where par is 55% or more ask for a strong campaign (par plus 1.5). It shows on the build page, in the news ticker and on election night, and earns the Bigger Mandate achievement.

- **Wikipedia on Election Night · WIKI-1–4** — After both counts finish, switch from the map to the [election article and ten-year PM list](DESIGN-BRIEF.md#2h-wikipedia-on-election-night). The local beta now automatically negotiates minority government, names supporting MPs or parties and resolves a defeated incoming leader before generating the PM list. [Stages and checks](#wikipedia-delivery-plan).

- **N1.0 and N1.1 · Pairs you can see** — Special pairs you can afford are marked from the deal, on both campaigns. The pairs list now opens on PC as well, and says what each unfinished pair is waiting for. The plan panel shows what a plan costs, why one pair paid over another, and every source of reach. A swap names the pair it breaks. No rule, price or result changed. [What is checked](#n1--prove-the-core-game).

- **Vault Legends as leaders and candidates (stage 1 of 5).** The 18 hidden leaders are now ordinary leader cards with a rarity, a number, one strength and one weakness. Everyone on a Vault Legend also has a candidate card with a different pair of perks: 22 new ones (C–151 to C–172), plus Katter’s own for Kennedy. Former members stand in any seat their party holds, and the Democrats stand where an independent does. All 40 hidden cards stay out of the binder, pickers, totals and photo credits until found. Every leader’s rarity now follows years in Parliament. `guests.ts` says who can stand where, and `leaderTraits.test.mjs` checks that nobody’s two cards undo each other.

- **One kind of pack (29 December).** Eight state packs, 1 token each, holding three candidates and a leader. The leader is a card from the [leader series](#leader-series). Leader packs and Dust Vault packs are gone. A Vault Legend can take the leader’s place: Portrait 1 in 20, Signed Portrait 1 in 40, The Dismissal 1 in 80, Leadership Spill 1 in 120, and always one by the 25th pack without. Each has a random print number, kept for good. The pack shows only the special card, and the plain leader and candidate cards of everyone on it unlock behind the scenes. Rudd, Gillard, Abbott, Turnbull and Morrison now come only from their signature cards. Tap a Vault Legend to tilt, spin and flip it, with real thickness. Rules are in `collection/legends.ts` and `draw.ts`. `collection-balance.mjs`: a typical player finds the first by pack 7, every regular card by 141 and all 19 by 273.

**Live: the binder and Daintree**

- The binder is a ring binder on the desk. The cover swings open, pages turn in 3D (swipe, buttons, arrow keys or state tabs), and new cards slide into their sleeves. Sleeves take the card's own shape. Gaps show the Dust price, and buying one fills the sleeve.
- Daintree is the pack shop, on the desk laptop or full screen on a phone. Search, item pages, a cart and checkout. Tokens are still spent only when a pack is torn. A parody with its own name and logo: no Amazon name, logo or smile, and no made-up reviews.
- Candidate cards always use the corkboard (`Cork.tsx`), including in the nightly results. Only leaders carry a full photo.

## Still To Go · 30 December 2026

One list of everything open, in the order to do it. Take a line out when it's done.

1. **Campaign card pictures.** 19 that don't show the card, 10 that fit loosely, the borrowed ones, and the 35 drawn instead of photographed, all listed in [CARD-PICTURES](CARD-PICTURES.md).
2. **Very safe seats.** They are still won nearly every time, and the Margin Goal is the only challenge there. Run the [Party Room](PARTY-ROOM.md#still-open)'s 1,000-seed study at the same time.
3. **Cabinet promises** in talks after a hung result, and what breaking them costs. Rest of [Phase F](#phase-f--forming-a-government).
4. **Real party branches** by electorate, checked against a source.
5. **Party Room, third candidates** as a full contest.
6. **Party Room, the bigger pieces.** A Nationals room and Coalition bargaining, governing between elections, and historical challenges.
7. **Phase G.** More leaders, parties, electorates, start dates and polling baselines.
8. **[Zero to 76](#zero-to-76--minor-party-revival)**, the minor-party Easter egg. Optional, and it needs a third party in national campaigns, so it follows Phase G.
9. **Release checks (7.0).** Final audio and balance, and remove the "Dev: skip ahead" tool (`DevSkip` and `devSkip` in `Table.tsx`, and the `dev` slot in `Menu`). `tools/play-seats.py` depends on it.
10. **Last step, before the beta replaces the standard game.**
    - Photo credits for the 19 Vault Legends, in the binder's Photo Credits. For now they are only in `assets/legends/CREDITS.md`.
    - A real iPhone check of election night in its iPhone frame (the studio, chat and Your Results), the menu zooms (smooth, and text stays sharp), pack opening, the Vault Legend reveal, the border drawer, and grabbing, spinning and flicking cards in hand.
    - Testing with real players on real phones and PCs. Everything marked "waiting for players" below has only been checked by script and simulated players.
    - Permission for the press photos and signatures, or replacements. That covers the Vault Legends, Taylor's photo and signature on The Dispatch Box, and Julie Collins on the Tasmania pack.
    - Authors and licences confirmed for 21 older portraits: the 18 from Wikimedia, and Chipp's, Stott Despoja's and Brown's.

**Whenever the owner has them:** sharper photos for the leader series (23 to replace first and 28 that are soft up close, in [LOW-RES](../art-source/LOW-RES.md); all 26 True Believers and Broad Church photos also stop at the collar), and larger portraits of Stott Despoja and Brown from their own time.

**Keep up to date:** roles on cards after any reshuffle (last checked 30 December 2026), the Chalmers surplus line after each budget, and the O'Neil housing line.

## How it works now

**Election night is an XYZ News live stream** (`LiveStream.tsx`, `liveStream.css`, [design brief](DESIGN-BRIEF.md#xyz-news-live-stream-2930-december-2026)), on the same laptop and browser as the leadership challenge, or on a phone. The site is telly, a parody with its own name and logo, and XYZ News is the sandbox's fictional broadcaster. Neither the ABC's nor YouTube's name, logo or marks are used.

- **The set** is one picture, `assets/img/night/studio.webp`, drawn with the room behind the laptop by `tools/night-art/studio.py`. Everything on it is laid out at 1280 by 720 and scaled to the player.
- **The big screen** shows the live map or any of the screens in `LiveScreens.tsx`: chamber, primary vote, swings, seats changing, close seats, defeated members and party totals. A local campaign also has the count and its booths, and the national screens wait for the national count. On a phone the map fills the picture and the other screens open below it.
- **Figures** come from `broadcast.ts`: seats are called, never declared, holds and gains are against who holds the seat now, and a state has no swing until all of it is called. The 2025 state votes are the AEC's final ones.
- **Captions** use party logos, not faces. **Live chat** is in `chatter.ts`; every viewer is invented. You react as your candidate, with emoji only, and viewers, who use your first name or surname half and half, answer to how your count is going: kind, critical, mean and funny lines for ahead, close, behind, won, lost and hung. Mean lines are only ever about the campaign and the count.
- **New Campaign** clears the finished campaign, so its seat or leader starts fresh, and fades to the main menu (`playAgain.ts`, checked by `play-again-browser.py`). Rewards, achievements and Past Elections stay. In a hung result it appears once a government is formed.
- **Wikipedia tabs.** The election article, List of prime ministers and Past elections each have their own browser tab and address (`wikiViews.ts`). My Collection → Past Elections has the same three.
- **Your Results** is styled like a video site's stats page (`liveResults.css`), with a comments section. It opens beside the video when the count closes, or straight after it on a phone. The Wikipedia tab loads until there is a government, then the address bar searches for who won and the article comes up under it.

**The country map** shows each state's seats on a small paper plate: the name over one chip per party. `chipRows` and `fitText` (`states.ts`) fit each plate onto its state, clear of pins and other plates. A state without room for numbers gets a bar of its party colours instead. Pointing at a plate names every party, and a tap opens the state. In a local campaign, an area's name moves clear of pins and other names once the map is still, or waits for a closer look (`settle` in `Atlas.tsx`). The whole country, framed by `whole()`, is as far out as the map goes.

**The main menu is a desk seen from above** (`DeskMenu.tsx`). The newspaper turns to page 3 and becomes the build screen. The phone, or a laptop on a computer, becomes the shop. The binder comes up to the camera and opens. `collection/seam.ts` joins them: what opens waits, unseen, until the camera has brought its object to the same place. If the build screen or shop front changes a lot, retake the pictures with `menu-pictures.py`. The camera's trips are worked out up front and played by the browser, so they stay smooth while a screen is being built. Don't move the camera frame by frame during a trip. The newspaper's words and layout are in `DeskPaper.tsx` and `deskPaper.css`: black and white, one gap size, a whole broadsheet on a computer and folded in half on a phone. What to press is part of each object (`.dkGo`, `.dkFoil`, `.dkBuy`) and must stay inside its edges, because Safari slices anything that hangs over the side of a 3D object. Everything on the desk is sized from real millimetres (`MM`) against the newspaper. `edges.css` colours the strips above and below the page on iPhones, one colour per screen, so give any new full-screen thing a line there. The desk lamp is the only light, and `cast()` works out every shadow from it. The binder is one shape on every screen (`SHAPE` in `collection/Binder.tsx`). The build screen is mounted and drawn behind the menu while it sits idle (`warm` in `MainMenu.tsx`), so opening the newspaper only moves things that already exist: the page turns and the camera travels as one 1.3-second move. Page 3 carries a live copy of that same screen in its own shadow root (`print` in `DeskMenu.tsx`), so nothing changes when the real one takes over, and it lands on its own layer (`bdLanded`) so its words aren't redrawn. `between` allows for the turn that straightens the paper; without it the camera aims beside the target and snaps across at the end.

**Zooming in from the desk.** The real screen rides up, not a picture of it. Play mounts the build screen unseen (`bdFlying` in `main.tsx`) and flies it off page 3 in step with the camera. The shop's own lid or phone screen does the same through `seam.ts`, both ways, and the laptop stays on the same wooden desk. Everything on the desk is drawn up to 2.2 times larger than it lies, then shrunk, so it is sharp on a big screen. Keep heights as flat layers, never upright walls: browsers cut objects up where walls cross. The mug and lamp are pictures from `art-source/desk/props.py`.

**The leadership challenge desk** has one camera, set by `focal()` in `spill/camera.ts`. `tools/spill-art/desk.py` draws the wood, mat, shadows, lamp foot and mug from the same numbers. If anything on the desk moves in `room.css`, update its entry there and run it again. Both laptops share `LaptopDeck.tsx`.

**In hand, every card has a thick edge**: nine thin layers between the two faces. **Scrollbars** are one slim brass bar, set in `scroll.css`.

**P4.0–P4.9 are in beta.** P4.0 indexes 266 editions. P4.1 brings across ownership and balances. P4.2 adds card inspection to Build. P4.3 adds the binder and pack locks. Fresh profiles start with Marles in Corio and Albanese as Labor leader. Other editions require pack ownership. P4.4 pays repeatable campaign rewards into the shared wallet. P4.5 adds regular pack opening from My Collection and doubles beta rewards. P4.6 adds the Pack Store, playable ticket previews and a shortcut to Build. P4.7 makes all 98 regular leaders playable on compatible local tickets. P4.8 enables all six Vault packs with the Classic gates, 1,000 Dust price and one new Legend per tear. P4.9 tracks mastery for each collected edition in election results, the binder and card backs. See [Build brief](BUILD-BRIEF.md#4-binder-and-store-re-skinned).

**N1 · New cards** ([CARD-CATALOGUE](CARD-CATALOGUE.md)): all 150 cards, finite decks and rarity are in New Rules, along with the B3 and B4 reviews by script, C5, and Phase E's national questions and debate. National election night and talks after a hung result are in the beta. New Rules became the beta's only rules on 28 December 2026.

**Era portraits.** All 22 former members use a portrait from their own time: 18 from the sandbox's Wikipedia pages (`commons` in `guests.ts`, with a stored photo when offline) and four supplied by the owner (`supplied` in `collection/generate.mjs`). Katter has his current one, as he is still the member.

## N1 · Prove the core game

From the design brief “The hand and the map”, Edition 3. Complete one stage at a time.

| Stage | State | What it needs |
| --- | --- | --- |
| N1.0 · Baseline | Code done | `rules-n10.mjs` is a frozen copy of the pair rules. `replay-baseline.json` holds state hashes for fixed seeds. [Figures](BALANCE-B2.md#n10--baseline-before-the-card-redesign). Still to do: watch 10 players on the pairs as they were. Lab version A plays today’s rules with an opt-in recorder, but on the N1.1 screen. |
| N1.1 · Legible rules | In code, waiting for players | On each device, 8 of 10 new players name a pair and its price before tapping, 8 of 10 explain a pair lost in a swap, and 4 of 5 read a simple card in five seconds. |
| N1.2 · Seven-day lab | In code. Provisional pass with simulated players | [How to run it](#the-n12-lab). In a 12-person comparison: 8 give up score now for a named later gain, 8 explain a delayed result, 7 describe two good lines in one hand, 8 prefer B+ for a reason tied to a decision, and at most 2 need help after day 8. |
| N1.3 · Three new cards | Simulated. One held, two cut | [Results](#n13--three-new-cards-one-at-a-time). |
| N1.4a · New rules, local campaign | The beta’s only rules since 28 December 2026 | [What it does](#n14a--new-card-rules-local-preview). |
| N1.4b · New rules, national campaign | The beta’s only rules since 28 December 2026 | [What it does](#n14b--new-card-rules-national-preview). |
| National swing | Live in the beta | Campaign quality now moves the House. Figures in [BALANCE-B2](BALANCE-B2.md#national-swing-27-december-2026). |
| HQ1 · Campaign office | Standalone test built, waiting for players | [What it does](#hq1--the-campaign-office). On each input, 8 of 10 players predict a sale’s refund and how many purchases are left. |
| HQ2a · Office in local campaigns | In New Rules, waiting for players | [What it does](#hq2a--the-office-in-local-campaigns). By day 10, 75% explain their strategy and 70% combine a perk with a card. A repeat visit takes under 20 seconds. |
| HQ2b · Campaign HQ in national campaigns | In New Rules, waiting for players | [What it does](#hq2b--campaign-hq-in-national-campaigns). The same tests as HQ2a. |
| C3 · Finite decks | In New Rules, waiting for players | [What it does](#c3--finite-decks). 8 of 10 predict tomorrow’s row size, pin and next card, 6 change a plan because of a card they know is coming, and ordinary turns need no extra tap. |
| HQ3 · 50 perks and 25 Advantages | Done, in New Rules | [All three batches](#hq3--more-for-the-office). 50 perks and 25 Advantages. Each design can still be changed or dropped by the owner. |
| N2 · 34 everyday cards | Done, in New Rules | [All 34](#n2--everyday-cards). Waiting for players. |
| N3 · 35 history cards | Done, in New Rules | [All 35](#n3--cards-that-remember). Waiting for players. |
| N4 · 35 rule-bending cards | Done, in New Rules | [All 35](#n4--cards-that-bend-a-rule). Waiting for players. |
| C4 · Rarity | Done, in New Rules | [What it does](#c4--rarity). Waiting for players. |
| C5 · Feel and accessibility | Checked by script, waiting for real devices | [What it does](#c5--feel-and-accessibility). |
| B3 and B4 · Economy and skill | Checked by script, waiting for players | [Figures](BALANCE-B2.md#b3-and-b4--economy-and-skill-28-december-2026). |
| Phase E · National questions and debate | Done, in New Rules | [What it does](#phase-e--national-questions-and-the-debate). Waiting for players. |
| National election night | Done, in beta | [What it does](#national-election-night). |
| Phase F · Forming a government | In beta. The rest of Phase F is open | [What it does](#phase-f--forming-a-government). |
| Leader traits | Done, in beta | [A pair of their own for all 117](#leader-traits). |

### The N1.2 lab

Open `campaign-build/?effects=1#lab`. No menu links to it. It plays days 7 to 13 in Corio from a fixed start, shows a debrief, and never saves. Closing or reloading the page ends the run. Tick Record This Session to save a file of choices and times at the end.

| Version | Rules |
| --- | --- |
| A | Today’s pairs and the rival’s tactic. |
| B | +2 reach for each Local or Media link, Venue to Diary and Diary to Crew. Both links save 1 stamina. Packed Hall and Front Page add 5 and 6 reach, so with their links they pay about what they do today. |
| B+ | The same links. Packed Hall adds 1 Standing instead. Front Page banks a story: +8 on tomorrow’s Media Diary. Doorknocking places a team that stops one loss of Standing or adds 12 reach at that area’s polling stop. The rival’s target is shown, and their hidden reach penalty is gone. |

Scripts: Main, Places and Pressure Reversed, Recovery After a Bad Start, and Hearing Due on Day 9 (S04). Each session number has its own rolls, shared by all three versions.

Left out on purpose so the cards are the only difference: candidate and leader traits, voter groups, daily news, press questions, paid decisions and redraws. The how-to-vote card is an open ticket in every version, so the brief’s day 8 spending choice is not tested. Not built: the §4 teaching hand, which needs recipes outside this test. The B top-ups of 5 and 6 are our reading of “comparable named recipes”.

`lab.ts` holds the rules. `n1-lab.test.mjs` and `n1-lab-browser.py` are the checks.

### Simulated players, in place of real ones

No players are available, so `lab-panel.mjs` stands in: twelve scripted players in three groups, differing in how far they look ahead, how much they value later gains, how often they misjudge a plan and how often they miss a new effect. The pass marks sit at the top of that file and were written before the first run. **This is evidence about the rules, not about people.** It says nothing on whether players understand a card, enjoy it, prefer B+ or come back. Those marks stay open.

Confirmed on 60 seeds not used for tuning:

| Mark | Result |
| --- | --- |
| P1 Gives up score now for later | 12 of 12, but they pass in A and B too, so this mark proves nothing |
| P2 Teams and stories get used | Pass, 98% |
| P3 Two good lines on 70% of days | **Fail**, 65% in B+, 66% in B, 49% in A |
| P4 Planning gains more in B+ than in B | Pass, 0.68 points (95% interval 0.51 to 0.83) |
| P5 No play on autopilot | Pass, Packed Hall 42%, Front Page 13% |

**Provisional decision:** B+ is the control for the next work. Repeat with people before any of it reaches the beta.

### N1.3 · Three new cards, one at a time

Each had the two revisions the brief allows. The card is offered in a good hand and in a wrong one, to the four careful players.

| Card | Taken in the good hand (needs 50%) | Taken in the wrong hand (at most 25%) | Worth a run (0 to 0.4) | Decision |
| --- | --- | --- | --- | --- |
| Public Apology | 84% | 15% | 0.00 (−0.04 to 0.03) | Hold for people. It is used well but may add little |
| Bus Crew | 0% | 0% | 0.00 | Cut in this form. Still ignored when a shadowing rival takes 2 Standing and chasing the bus clears their pressure |
| Two-Town Tour | 1% | 98% | 0.12 | Cut in this form. Spare stamina is lost each night, so a costly second stop is close to free |

Public Apology is playable in the lab under New Card. The other two are rules only, for the panel. Our own readings: the apology costs 2 for 9 reach, a missed hearing counts as a recorded loss, and the tour's second stop counts half its share of the crowd.

Two faults the panel found in the lab itself, now fixed: day 11 made Front Page pointless in every version, and the players ignored built-up rival pressure.

### N1.4a · New card rules, local preview

**The beta’s only rules since 28 December 2026, by the owner’s decision.** Every beta campaign plays them and pays the usual rewards. The choice of rules, the old Decisions screen and the old saves are gone. The standard game is unchanged. The engine still runs without `rules:'new'`, because the standard game shares it and the balance comparisons need it.

- **Links:** neighbours that match on Local or Media pay 2 reach each. Both save 1 stamina.
- **Special pairs change the map:** Packed Hall and Taking the Fight to Them add 1 Standing. National Audience adds 1 in a second area. Inbox Cleared holds the rival’s target. Front Page banks a story. Morning Rush lets you choose tomorrow’s first Diary card.
- **Rival:** says each morning whether they will canvass (1 Standing tonight) or attack the launch (+12 risk on Media Diary cards). It replaces their hidden tactic. A canvass can be met, held by a team, by Phone Bank or by Inbox Cleared.
- **Teams and stories:** as in lab version B+.
- **New jobs for 17 cards**, listed in `newRules.ts` and printed on the cards.

Difficulty, 100 seeds in six seats: a sensible script finishes 0.03 points from where it does now, with 2 more wins in 100. Random play does 0.5 points better, so the gap between good and random play is a little narrower. Watch this.

Card use, one-day-ahead script, 40 seeds in four seats (`card-use.mjs`): every card is played between 11% and 82% of the times it is offered. None is dead and none is automatic. Special pairs still come up on only about 5% of days, the same as now. The brief wants 30–50%. That needs C3’s finite decks and a visible next card, not bigger rewards.

Waiting on something else, so still on their old text: Street Walk, Morning Radio, Policy Launch, Station and Social Post need a visible next card or a new kind of promise. School Polling Place and Letterbox Run need the voter-group rules changed. Morning Rush got its real reward in C3.

Not done: the margin target on the top bar. The house rules say to leave that score note as it is.

`newRules.ts` holds the rules, `new-rules.test.mjs` and `new-rules-browser.py` the checks. `RULES=new` runs `b2-local.mjs` on them.

`recipes.ts` is the one list of pairs. Rules, hints, the pairs list and reports all read it. `n1.test.mjs` covers scenarios S01–S06 and `n1-browser.py` covers S20. Only change the frozen copy or the hashes for a deliberate rules change.

## Wikipedia delivery plan

**First release · local beta.** [Design brief §2H](DESIGN-BRIEF.md#2h-wikipedia-on-election-night) defines the page, data and acceptance checks. The reader now follows the 2025 article hierarchy with navigable headings, phone section toggles, a House table and division changes since 2025. WIKI-5 and WIKI-6 were added on 30 December 2026.
Run `python3 wiki-browser.py` from `campaign-v2` with the repository root served on port 4917. It uses Dev Skip to check the lock, the three article tabs, full count, reload, phone widths and, when government is settled, both downloads. `past-browser.py` covers the archive and My Collection.

| Stage | Deliverable | Regression checks |
| --- | --- | --- |
| WIKI-1 · Page switch | Add Election Night and Wikipedia tabs to the left window. Keep the broadcast first, with the existing results rail on desktop. | Unlock only after both counts settle. Test Skip, returning to a finished run, map position, independent scrolling and phone navigation. |
| WIKI-2 · Election record and infobox | Capture the completed 150-seat result and government formation. Feed the sandbox election infobox its campaign inputs. | Match sandbox output 1:1 at equal widths. Reconcile votes, leaders, seats, date and confidence agreements. Test independent support, a tied House and a defeated leader. |
| WIKI-3 · Election article | Write the opening paragraphs from the result, with notable contests, the player’s electorate and relevant campaign events. | Check majority, hung, upset and split local/national outcomes against the same record. |
| WIKI-4 · Prime ministers | Start a new full-width article below the first. Reuse the sandbox list, controls and ten-year generator 1:1. | Reopening preserves the timeline. The reroll was removed on 30 December 2026: one election has one future. |
| WIKI-5 · Done | Campaign section with leaders’ travel, debates, national questions and weekly forecasts (`wikiCoverage.ts`), results by state, a full table for the player’s division, what partners asked for, and defeated members. Local campaigns leave out questions and forecasts, which they don’t record. | Only what the campaign recorded. A section with nothing behind it is left out. |
| WIKI-7 · Done (30 Dec) | The election article, List of prime ministers and Past elections are three browser tabs, each with its own address (`wikiViews.ts`). The reader holds all three and `showView` chooses; the in-page nav is Article, Read and Tools only. The same three tabs are in My Collection → Past Elections. | Switching never reloads or rerolls the future. Each contents menu lists only its own article. The tab strip scrolls on a phone. Download Article still saves every article. |
| WIKI-6 · Done | The last 20 finished campaigns are kept in this browser (`wikiArchive.ts`). Read or compare them from Past Elections, in the article or in My Collection. Tools › Download Article saves one page that opens anywhere. | An election is kept once and always tells the same future. Downloads say they are simulated and not from Wikipedia. |

## Progress notes, by feature

**[Design brief](DESIGN-BRIEF.md)** · [Phase D results in CSV](phase-d-balance.csv)

**Geography in beta** — [ABS suburb and postal layers](MAP-BRIEF.md) cover all 150 seat profiles. All 150 playable campaigns use locality-based travel areas weighted by 2025 booth votes.

**C2b in beta** — Open with 3 Venues, 2 Diary and 2 Crew. Support or Confidence sets Diary and Unity sets Crew. [Results against B1](BALANCE-C2B.md).

**Trading card desk in beta** — One [top bar](DESIGN-BRIEF.md#2b-top-bar--who-am-i-am-i-winning-what-needs-me) with your politician in the top left, collector cards with standard rules text, an icon for every modifier and [new movement](DESIGN-BRIEF.md#2c-look-and-motion--trading-cards) for both campaigns.

**Between-turn events in beta** — Local events arrive as [the seat's own newspaper](DESIGN-BRIEF.md#2e-between-turn-events--the-local-newspaper). Every answer shows its full effect.

**House style** — New screens follow [section 2D of the design brief](DESIGN-BRIEF.md#2d-house-style).

**21-day campaign in beta · W1** — One turn is one day, counting down from Sunday 9 April to election day on Saturday 29 April 2028. The [date plate](DESIGN-BRIEF.md#w1w2--three-weeks-to-election-day) opens a campaign calendar.

**Phone hand in beta · H1–H3** — [Picking cards on a phone](DESIGN-BRIEF.md#h1h3--picking-cards-on-a-phone) takes three taps and no scrolling. Your plan stays in view, and any slot reopens its row to swap a card or build a pair.

**Polling places in beta · W2** — From Tuesday 18 April at least one stop each day is a real early voting centre, and on election day all three are booths. Polling stops count in full while other stops fade. The rival can be at any of the three stops.

**Map look in beta · M1** — Each local seat has a [drawn map](MAP-BRIEF.md) with real roads, rail, forest, water and suburbs. The national map has highways and city boxes, and loads far faster. Zoomed out, plain text inside each state counts its seats by party. Every seat's real electorate office is marked.

**New top bar in beta** — A [vote pie, gauges and 21-day track](DESIGN-BRIEF.md#2b-top-bar--who-am-i-am-i-winning-what-needs-me) beside the full portrait. Party colours now match the main simulator.

**Corio in beta** — Richard Marles is the fifth local campaign, with a drawn map of Geelong, its real booths and Torquay as a centre shared with Corangamite. He starts 8.13 points ahead, so it is a gentler seat than Dickson.

**Full map screen in beta** — The map fills the screen on phones and desktop with your [cards fanned over it](DESIGN-BRIEF.md#2f-the-campaign-screen--full-map-hand-and-news). Every card has the same layout, stamina is brass hexagons, and tapping a pin plays its card. A moving news ticker replaces the Today line.

**Before release · remove the dev skip tool** — The beta menu has a temporary "Dev: skip ahead" control (`DevSkip` and `devSkip` in `Table.tsx`, plus the `dev` slot in `Menu`). It auto-plays the cheapest plan each turn up to a chosen day: day 9 for the how-to-vote deals, or election night. It is for testing only. Delete it, or hide it behind a developer flag, before the beta becomes the standard game.

**Election night rework · in beta (22 Dec)** — Local campaigns now end with a live count: draft A's Tally Room with draft B's booth map and draft C's achievements corkboard. See [design brief 2G](DESIGN-BRIEF.md#2g-election-night--live-count-rating-and-achievements-beta-local-seats). The standard game keeps the old results card. Next is the Wikipedia page for the local count. Later work includes national election night, a share card, and more achievements once a wider achievement system exists.

The HTV card now uses member cut-outs on a blurred outdoor backdrop, with a solid bottom edge and a light drop shadow (option C), and the deal sheet shows the count preview (S2).

**B2 · local stakes in beta** — [B2](BALANCE-B2.md) found that campaigns barely moved results. Draft 4 is now live in beta local campaigns:
- campaigns worth 5–10 points;
- soft walls past the opening and below 50%;
- safe leads that slip toward a floor;
- daily news swings and good-streak momentum.

Average play now wins Dickson about half the time, Corio and Rankin about 75 and Grayndler and Sydney about 92, and bad play can lose any seat. National stakes are done. Still open: decision prices. [Primary vote, voter groups and how-to-vote cards](PREFERENCES-BRIEF.md): H1–H4 are built: primary and preference count, voter groups, the day-8 how-to-vote card with preference deals, and booth coverage. The [retune](BALANCE-B2.md) holds every target, with Corio 2 wins high for average play. Independent, Nationals and minor-party cards are done. Still open: area-level groups. H5 is in the national beta.

**Card names and pictures (22 Dec):** every card, polling place, combo, decision, rival tactic and preference deal now uses title case in Australian English. [CARD-PICTURES](CARD-PICTURES.md) lists the 19 pictures to replace (including two duplicates) and 10 to improve.

**Electorate expansion · all 150 seats in beta** — every seat can be played, for its sitting member's party. A [one-command builder and an automatic check](BUILD-BRIEF.md#how-the-expansion-happens-plan-23-dec-2026) now make each seat. National campaigns are rebalanced with bigger stakes and [seat targets](BALANCE-B2.md). National map work (M5) is in beta.

**New cards · N1–N4 (planned)** — Grow to [150 cards, 50 in each type](CARD-CATALOGUE.md), with no two sharing an effect. N1 starts straight after B2.

**Next national story milestone · Phase E, stages 4.2–4.3** — Bring back the illustrated national questions and turn-four debate. Phases A through D are available via `?effects=1` in the campaign build.

This page sets the delivery order and tracks progress. The [interface brief](UI-OVERHAUL.md), [card effects](CARD-EFFECTS.md) and [Political Power and Decisions](DECISIONS.md) describe the detailed rules and tests. E numbers identify card effects, D numbers identify decisions and UI numbers identify interface work. Each phase combines the pieces players need together.

## Delivery order

| Phase | Checkpoints | Player outcome | Status |
| --- | --- | --- | --- |
| A | E1, D1, UI-4.1 | See what a plan costs and how it changes the campaign | Implemented in playtest |
| B | E2, D2, UI-4.2 | Manage a local team, recover lost Crew slots and keep promises | Implemented in beta |
| C | E3, D3, UI-4.3 | Run a national campaign against an AI with the same constraints | Implemented in beta |
| D | E4, D4, UI-4.4 | Trade influence for opportunities and build around politician traits | Implemented in beta |
| Card overhaul | C1–C5 | Read effects, plan a turn, pin a spare and draw stronger rare cards from a finite deck | C1, C2a, C2b and most of C5 in beta, C3 next |
| Three-week campaign | W1–W2 | Feel election day getting closer, with polling places appearing when they would in real life | W1 and W2 in beta |
| Phone hand | H1–H3 | Pick, compare and change cards on a phone without scrolling or losing your place | In beta, tests with players outstanding |
| Map | M1–M5 | Where you go matters, and the map shows the story of your campaign | M1, most of M2 (with the rival's bus), M3 and M4 in beta. M5 in beta |
| Electorate expansion | X1–X4, Waves 1–4 | Run in any of the 150 seats, for any party | All 150 seats in beta |
| New cards | N1–N4 | Every card does something different, and campaigns draw different sets | Catalogue drafted, N1 follows B2 |
| Top bar | T1–T3 | See who you are, whether you are winning and what needs attention in one bar | T1–T3 in beta |
| Between-turn events | V1–V3 | See what each answer does before choosing it | In beta for local campaigns |
| Balance | B1–B5 | Separate scenario difficulty from card, leader and event balance | B2 local stakes in beta. National and Corio next |
| Wikipedia | WIKI-1–6 | Read the election result and the following decade as two articles | **Live in the beta** |
| E | E5, D4 follow-up, UI-5, 4.2–4.3 | Face a national question and a leaders’ debate | In beta |
| F | 4.4–6.0 | Resolve the election, pursue leadership and build a collection | Mostly in beta. [What's left](#still-to-go--30-december-2026) |
| G | 6.1–7.0 | Expand playable campaigns and prepare for release | Proposed |

Keep each checkpoint small enough to test, commit and push independently. Update progress here as each lands. Balance figures below are playtest targets.

### A · Campaign foundations

| Order | Checkpoint | Work and completion check |
| --- | --- | --- |
| 1 | **E1a** (implemented) | Store Campaign Unity and Candidate Support locally, Party Unity and Public Confidence nationally. Start at 50% and clamp whole percentages to 1–100%. Verify both roles reload correctly and polling remains independent. |
| 2 | E1b (implemented behind the experiment switch) | Resolve effects once from the opening state. Preview success and backfire, record the source of each change and replay saved orders. With the development switch off, identical seeds must produce the original draws and polls. |
| 3 | D1 (implemented behind the experiment switch) | Replace the local redraw reserve with one Political Power ledger for each campaign. Start at 40 PP, cap at 100 and pay about 10 per turn from turn two. Account for leader modifiers, high Unity, 10 PP redraws, press rewards and reservations. Test undo and duplicate submissions. |
| 4 | UI-4.1a (implemented in playtest) | Show both percentages and PP in the status bar. Explain thresholds, income and costs on tap or keyboard focus. Keep the map and hand usable on phones. |
| 5 | UI-4.1b (implemented in playtest) | Show conditional changes before play and animate actual changes in the dispatch. Match the journal after Skip, Replay, reduced motion and reload. |

### B · Local campaign

1. **E2** (local hearing pledges and low Candidate Support implemented in beta) — Trial Community forum, Listening session, Marathon rally, Quiet preparation, Branch mentors and Full mobilisation. Add one return promise and low Candidate Support consequences. Guarantee an affordable listening option.
2. **D2 and UI-4.2** (drawer, Team meeting, Branch mediation, Call local radio and Borrow organisers implemented) — Open Decisions beside the map or in a phone sheet. Queue one optional action with costs, cooldowns and Undo. Introduce the free Team meeting alongside restricted draws, then Branch mediation, Call local radio and Borrow organisers. Add compact card row tabs and show how holds affect tomorrow’s draw.

The table below is the original Crew-only rule. C2b replaced it in the beta.

| Opening Unity | Crew slots | Total hand including holds | Consequence |
| --- | --- | --- | --- |
| 1–15% | 1 | 7 | A held Crew occupies the only slot |
| 16–30% | 2 | 8 | Team meeting remains available |
| 31–74% | 3 | 9 | Standard hand |
| 75–100% | 3 | 9 | Earn 1 extra PP on income turns |

Team meeting restores 15 Unity points at the cost of crew benefits. Local beta hands now enforce these limits. Regression checks cover recovery at zero PP, three affordable plans, a playable hearing when due, redraws, held-only Crew and turns 19–20.

### C · National campaign

- **E3 and D3** — Adapt card effects and recovery for both leaders. Introduce Backbench Peace Summit and Outer-Suburbs Digital Blitz. Give AI campaigns equivalent costs, information and cooldowns.
- **UI-4.3** — Group crowded metro markers and highlight affected seats before and after a decision. Preserve selection and zoom.
- **Check** — Compare both parties across all three polling baselines using the same seeds, targeted travel and selective holds. Verify the map matches the dispatch.

#### Phase C balance check

Run `node national-balance.mjs 5` from campaign-v2. The script tests seeds 0–4 with targeted travel, selective holds and national decisions. Each row represents five separate 20-turn runs for each player role, so the seat totals come from different elections.

| Scenario | Labor mean seats | Labor majorities | Coalition mean seats | Coalition majorities |
| --- | ---: | ---: | ---: | ---: |
| On a knife edge | 74.2 | 1/5 | 65.6 | 0/5 |
| Labor recovery | 79.8 | 5/5 | 62.0 | 0/5 |
| Coalition surge | 63.6 | 0/5 | 78.6 | 5/5 |

The automated player used the Summit early enough to avoid low Unity in this sample. Test larger samples and players who delay recovery before changing the starting polls or decision prices. Both sides use the same visit, travel, funding, backfire and decision rules. The rival plays from its dealt hand without holding spare cards and treats the player’s previous stop as the contest venue, keeping current player choices private.

### D · Strategic choices (implemented in beta)

- **E4** — Starting at 75%, spend 20 points on a single decision. Local Unity buys a replacement Crew card and Candidate Support brings in a listening session. National Party Unity covers interstate travel when one stamina short and Public Confidence buys a Community forum. Held cards are protected. Spending is separate from the normal 20-point movement cap.
- **Traits and combos** — When keeping a return hearing with Packed hall below 90% Support, trade 9 reach for 10 Support and retain the stamina discount. Trial Ali France’s reduced media penalty at low Support, Albanese’s cheaper summit at low Unity and Taylor’s cheaper Digital Blitz at high Confidence.
- **D4** — Four optional dilemmas can appear on turns 3–4, 7–8, 11–12 and 15–16. Help exhausted volunteers or respond to a leak. Both responses trade Unity against Support or Confidence and use the turn’s decision. Passing is free. Rival campaigns use the same rules.
- **UI-4.4** — Compare multiple substitutions for expected swing, risk or stamina before applying a plan.

Run `node national-balance.mjs 5 early`, then repeat with `adaptive` and `organise`. Across three scenarios, two parties and five paired seeds per strategy, the scripts started 0, 6 and 131 of 600 turns respectively with either track at 75% or higher. Organising used 45 travel covers. On a knife edge, Labor averaged 74.0, 75.2 and 74.8 seats respectively. The Coalition averaged 65.6, 66.6 and 63.8 and won none of those 15 runs. These scripted runs test reachability. They do not estimate human win rates. Check Coalition openings and how readily players discover high-track decisions in a larger playtest before adjusting thresholds.

### Card overhaul · Alongside balance work

See [the design brief, section 2A](DESIGN-BRIEF.md#2a-proposed-card-overhaul--read-plan-pin-and-play) for a worked hand and rules. C1–C5 are card checkpoints, distinct from the completed national Phase C. Keep each change independently testable. Compare future draws against the recorded B1 control. The first beta interface pass includes labelled costs and targets, one-step Undo and mobile category tabs. Human readability testing and map previews remain open.

| Order | Deliverable | Ready when |
| --- | --- | --- |
| C1 · Card faces (in beta) | Fixed stamina corner, category, named target, signed effect, trigger, cost or downside and written rarity. Link scope to the map or affected counter. | Four of five new testers can explain cost, area, benefit and drawback in five seconds on phone and desktop. |
| C2a · Planning | Persistent stamina left and next turn, one-tap Pin per row, fresh draw count, affordable swaps, combo preview and Undo. | Pinning never plays a card. The player can predict tomorrow’s draw even with reduced Crew slots. Preview matches dispatch. |
| C2b · Draw scaling (in beta) | Always three Locations. Candidate Support or national Public Confidence controls Diary. Local or Party Unity controls Crew. Each independently gives one at 1–33%, two at 34–66%, three at 67–100%. Start 3/2/2. | Pins occupy slots. Done. Thresholds, 3/1/1 recovery, promised hearings, previews and rival parity are tested. Local difficulty needs a wider check before C3. |
| C3 · Deck | After B1, add seeded category piles, remaining copies, discards and reshuffles. Protect promises, rival venues, pins and an affordable trio. | Both roles complete 21 turns. Copy counts reconcile across redraw, replacements, save and replay. |
| C4 · Rarity | Turn on the rarity printed in the catalogue, with its foil frames and deck limits. Rare cards have unusual effects and are no longer stronger copies of a Common card. | B4 compares identical scenarios with and without Rare and Legendary cards. Rare pulls feel valuable and players can still win without them. |
| C5 · Feedback (mostly in beta) | Deal, selection, pin, combo, card flight on desktop and phones, and speed settings are in. The rare reveal waits for C4. Map scoring is open. | Rapid interactions never block, duplicate effects or move controls. Verify 320 and 375 px, desktop and keyboard. |

Use Hearthstone’s clear costs, Balatro’s visible scoring and deck inspection, and the predictable information placement of physical Pokémon cards. Retain the project’s own art. Test interaction timing from C1 onward. Keep Phase E event effects separately switchable during balance comparisons.

### Phone hand · In beta

| Order | Deliverable | Ready when |
| --- | --- | --- |
| H1 · The plan tray | Three cards side by side, a tray of three slots in place of the row tabs, and a move to the next empty row after each pick | A full plan takes 3 taps and no scrolling at 375 × 667 and up. Changing a card takes 2 taps. Every control is at least 44 px. |
| H2 · Pairs and swaps | Cards say what they pair with. Reopened rows show what each swap would change. A Pairs button lists every pair in the hand that you can afford. | Every figure shown before a swap matches the plan afterwards, in both roles. No hint suggests a plan over budget. |
| H3 · Motion | Cards fly to their slots and back, rows slide, and a gold thread joins a pair | 60 frames a second in both engines. A tap during any movement still counts. Reduced motion and Instant have no movement. |

Automated checks pass in Chromium and Safari's engine from 320 px up. Still to do: five people on their own phones. They should build a pair and change a card without help. The layout moved to the full map screen on 20 December. Picking, swaps and pairs work as before.

### Three-week campaign · W1 in beta

| Order | Deliverable | Ready when |
| --- | --- | --- |
| W1 · 21 days | One turn is one day, from Sunday 9 April to Saturday 29 April 2028. The date plate in the top bar counts down to election day. The last turn is election day itself, then the count. Local and national campaigns share the calendar. | Every date, weekday and countdown matches in tests. Events, news, Decisions, early voting and the AI rival all use the new length. Reload and Undo work on the last day. The standard game is unchanged. |
| W2 · Polling places arrive | No polling place on the map or in the hand before day 10. From then one stop is always a pre-poll and the chance of more rises daily. All three stops are polling places on day 21. The separate Rival stop card retires and the rival is at one of the three stops. | 1,000 seeded campaigns match the daily table below. Tests find none before day 10, at least one after and three on day 21, including after redraws and pins. Every stop uses a real centre or booth in that seat. |

W1 and W2 are live in the beta. B2 measures the new 21-day game, with B1 and C2b kept for reference.

**W2 checks.** 1,000 seeded local campaigns and 24 national ones kept to the daily table through redraws, pins and borrowed organisers. Every polling stop in a local seat is a real 2025 booth inside it, or a real early voting centre that took at least 500 of its votes. Some of those centres are shared with the seat next door. In 150 matched local runs, a careful player finished about 0.3 points lower than before and a random one about 0.1 lower. National seats moved by less than 1 on average. B2 should check whether the local drop needs correcting.

### New cards · Planned

The [card catalogue](CARD-CATALOGUE.md) lists all 150 planned cards with cost, reach, rarity and effect. 38 are in the game today. The rival’s stop becomes a marker.

**Working order** — M2, M3, M4, B2, N1, C3, N2, N3, N4, then C4. Phase E questions can run alongside from N2 onward.

| Order | Deliverable | Why here | Ready when |
| --- | --- | --- | --- |
| N1 · Unique effects | 19 live cards gain or change an effect, with the same cost and reach. The eight polling cards from W2 get their own effects. | It improves every hand now and needs no deck. It follows B2 so there is a fair baseline to compare against. | Every live card has its own effect. Seat and win changes against B2 are recorded. |
| C3 · Decks | Draw, hand, pinned and discard piles. Each campaign uses about 20 cards per type from the pool of 50. Polling cards sit outside the deck and follow the calendar. | A pool of 50 only matters once cards run out and return. Some new cards also change draws. | See C3 above. |
| N2 · 34 new cards | Cards built from effects the game already has, such as Support, Unity, Power, risk and tomorrow’s stamina | Lowest risk | Printed rules match the game in tests. No card is picked on over 80% of affordable offers. |
| N3 · 35 new cards | Cards that look at your record, your position or your whole plan | Needs the play history that decks keep | The same checks, plus reload and Undo |
| N4 · 35 new cards | Draw, pin, swap and second-stop cards, and the Legendaries | These bend the rules, so they come last | The same checks in both roles, with the AI rival using them too |
| C4 · Rarity | Rarity goes live | It needs enough different cards to be worth finding | See C4 above. |

Each new card also needs a cropped, credited photo and a flavour line. That is 112 photos, checked for licence.

### Top bar · In beta

Plan, wireframe and results are in [design brief sections 2B and 2C](DESIGN-BRIEF.md#2b-top-bar--who-am-i-am-i-winning-what-needs-me).

| Order | Deliverable | Ready when |
| --- | --- | --- |
| T0 · Choose a look (done) | D, trading cards, was chosen. A and E are saved. | Built for both roles in the beta. |
| T1 · One bar (in beta) | Portrait, score, resources, Decisions and turn in fixed positions for both roles. One Today line for the issue, rival and top alert. | Desktop target met, with the map starting at 113 px. The phone map starts at about 230 px against a 200 px target. Every item from the old strips has one home. |
| T2 · Panels (in beta) | Portrait opens Your campaign. Each number opens a four-line explanation. Menu holds rules, sound and leaving. | New players find what Support does, their liability and how to leave, each in one attempt. |
| T3 · Live changes (in beta) | Show plan changes in the bar and one prioritised alert. | Previews match the dispatch. Four of five new players say who they are, whether they are winning and what needs attention in five seconds. |

### Between-turn events · In beta

| Order | Deliverable | Ready when |
| --- | --- | --- |
| V1 · Choose a design (done) | Front page, Answer cards, Live cross, Tabloid splash, Broadsheet or Picture paper. Drafted for phone and desktop. | Broadsheet was chosen from six. |
| V2 · Question screen (in beta) | All six local events in the chosen layout, with kind, effects, condition and a distinct button for each answer. | Effects shown match the result for every answer. No rule or balance figure changes. |
| V3 · Result screen (in beta) | A late edition carries the result. Phase E national questions still need to reuse it. | Promises show their deadline. Reload and double taps cannot repeat an effect. |

### Beta interface log · 20 December 2026

| Change | What players see | State |
| --- | --- | --- |
| C2b draw rule | Hands open at 3 Venue, 2 Diary and 2 Crew. Support or Confidence and Unity change the count. | Live |
| Top bar, T1–T3 | Politician in the top left, score, resources, Decisions and one alert. Tap a number for its meaning. | Live |
| Trading card desk | Photo cards, card flight into the dispatch, gliding selection and animation speeds | Live |
| Compare, election night and map | Three key numbers per swap, result bars, and seat names that avoid the pins | Live |
| Phone layout | Larger photos, row tabs, shorter map strip and a plan bar on one line | Live |
| Phone card flight | Played cards fly into the report on phones | Live |
| Safari fixes | Card faces fill their cards, the newspaper background runs the full page, and no answer looks chosen before you tap it | Live |
| Card types | Sage, apricot and lavender cards with a type icon in place of the word | Live |
| Collector cards | Full-size card to open and read, standard rules text, flavour lines, and all 46 in the gallery | Live |
| Modifier icons | 13 icons beside every modifier, with a key in the Menu | Live |
| House style | Colour, type, wording, icon, button and movement rules written down | In the brief |
| Full map screen | Map edge to edge, cards fanned over it, fixed card zones, hexagon stamina, named pins and routes, for both campaigns | Live |
| News ticker | Moving headlines under the top bar, a tap for the full briefing, and gold alerts | Live |
| Decisions and tags | New Decisions panel, an icon button with animated counts, and tags on what needs you | Live |
| Dispatch card table | Dispatch redesigned as a card table: fanned cards, a Won/Lost bar with a Net block, plain sentence, legend and tip, result in the footer | Live |
| Everyday decisions | 8 local and 6 leader decisions so power has somewhere to go most days (see DECISIONS.md). Seat pickers for ad buy and cabinet tour. | Live, balance to check |
| Rival's bus (M2) | A purple bus drives to the rival's stop each day, and a ghost bus forecasts tomorrow's stop (right two times in three) | Live |
| Areas and headquarters (M3) | 5 to 7 named areas per seat, the electorate office as base, +1 stamina to far areas, size bonuses, and a near stop in every hand | Live |
| Standing and payoff (M4) | Standing 0–3 per area shown as signs, +2 reach a step (+3 at polling places), lost when the rival is left unopposed | Live |
| Campaign build page (P1–P5) | [BUILD-BRIEF.md](BUILD-BRIEF.md). P1 live: one setup page with seat finder and map, card table and race dossier, phone swipe steps. All seats and parties, shared wallet and interactive cards. Binder, Store and loadout to follow | P1 through P4.2 live |
| Between-turn newspaper | Local events are a front page with three stories, full effects and distinct buttons. Results are the late edition. | In beta |

Fixed along the way: End turn ignoring quick taps at Instant speed, map moves lost during a zoom, and a Coalition portrait with three people in it. The standard game's layout is unchanged.

### Smoothness pass · 23 December 2026 · In beta

- Campaign map: continuous zoom, background street painting, no square lines in the sea.
- Election night: sliding map layers, full-sharpness booth views, party names and icons, a full-height PC layout, and a clearer zoom out with state-by-state declarations.
- Build page: seat chips centred.
- Build page: the seat map zooms and drags.
- Three real-poll scenarios: Mid-Term Blues, Labor Recovers and Coalition Rebirth.
- Title case applied across the game (rule in the design brief).
- Seat difficulty follows real margins (rule in BALANCE-B2).
- National campaigns are rebalanced (23 Dec 2026). Safe seats have a Margin Goal (24 Dec 2026).
- Capital Hill logo. The pie carries your vote with figures set into it, and the bar beside it carries the House.
- Loading screen while the campaign map is drawn.
- Fast zooms stay sharp: streets and seats paint separately, and the seat's streets are kept ready at five heights.
- To confirm: how it feels on real PCs and phones. Timings so far come from a test browser.

### Balance · Work alongside Phase E

**Start with the map.** On a knife edge opens at Labor 75, Coalition 64 and 11 others. The majority gaps are one and twelve seats. Distinguish losing government’s majority, winning government outright and a hung House. Preserve the existing scenario as a control. The benchmark uses five shared seeds, so avoid tuning to the observed win counts alone.

| Order | Deliverable | Review question |
| --- | --- | --- |
| B1 · Complete | Reproduce the [90-run snapshot](phase-d-balance.csv), then run 100 seeds per party, policy and scenario. Save per-seed opening and final seats, majority gaps, hung results and home-seat outcomes. | How much did each campaign move the opening map? |
| B2 · Measured 21 Dec | Compare no visits, matched targeting and selective holds. Measure seats within 1, 3 and 5 points. Trial a separate competitive baseline if needed. | Answered in [BALANCE-B2](BALANCE-B2.md): the opening map. Campaigns move about one seat. Five adjustments are proposed there, to be tested one at a time. |
| B3 · Economy | Split high turns into legal, offered, taken and skipped decisions. Test low Unity and recovery in both roles. | Can players find useful actions and recover from a bad hand? Investigate four low turns despite recovery. |
| B4 · Cards and traits | Test all four local seats with beta effects enabled. Compare each trait on and off across multiple strategies. | Do different plans win? Review cards picked on over 80% of affordable offers and tracks that rarely change a choice. |
| B5 · Phase E | Replay matched seeds with events off, questions only and debate enabled. Confirm changes on fresh seeds and in desktop and mobile playtests. | Can players explain the outcome? Are national effects counted once and local choices still meaningful? |

See the [design brief](DESIGN-BRIEF.md) for the test matrix, proposed thresholds, development commands and handoff instructions. Record one adjustment per comparison and update the benchmark before adopting new values.

### E · Questions and debate

- **4.2, E5 and D4 follow-up** — Give the PM and opposition leader a compulsory national question every turn. Reuse classic questions and photographs, review each answer’s effects and avoid counting the same benefit twice. Connect prepared responses and role-specific decisions.
- **4.3 and UI-5** — Present the four-question leaders’ debate on turn four. Integrate illustrated events, accessible controls and phone layouts with the dispatch.
- **Check** — Playtest complete candidate, PM and opposition runs on desktop and phone. Back, resize and reload must preserve unanswered questions and prevent duplicate effects.

### F · Election night, careers and collection

| Stage | Planned work |
| --- | --- |
| 4.4 | Election night, seat counting and minority government negotiations |
| 5.0 | Verify real branch locations by electorate and build relationships through meetings |
| 5.1 | [Party Room](PARTY-ROOM.md), factions, individual commitments and leadership challenges |
| 5.2 | Cabinet appointments, promises and the consequences of breaking deals |
| 6.0 | Pack opening, binder and achievements using existing trading card designs and unlocks |

### G · Proposed expansion and release

| Stage | Suggested scope |
| --- | --- |
| 6.1 | Expand candidates, parties, playable electorates and start dates with tested polling baselines |
| 6.2 | [Zero to 76](#zero-to-76--minor-party-revival), a silly Easter egg for Katter, Chipp and Stott Despoja |
| 7.0 | Final visual identity, audio, balance and release checks |

### Zero to 76 · Minor-party revival

**Wanted eventually, not scheduled.** An Easter egg from the standard game, played for laughs. Unlock Bob Katter, Don Chipp or Natasha Stott Despoja and their party takes off out of nowhere, then has one national campaign to reach a 76-seat majority.

| Leader | Party | Starts with |
| --- | --- | --- |
| Bob Katter | Katter’s Australian Party | 1 seat, Kennedy |
| Don Chipp, Natasha Stott Despoja | Australian Democrats | 0 seats |

- **From the standard game:** the party runs candidates nationwide. The Democrats’ results are Still Outside the House, Parliamentary Revival (5 seats), Balance of Power (25, or 8 in a hung parliament) and Majority Government (76). They also have their own rival lines, events and election-night stories. The code is in `campaign-vault.js`, `campaign-ui.js` and `news-text.js` under `assets/js/`.
- **Needs first:** a third party in the beta’s national campaign, which only has Labor and the Coalition today.
- **Stays hidden:** nothing mentions it until the player has pulled one of the three.
- **Balance:** 76 should be very hard but possible. Its results stay out of the normal balance figures.

## Implemented milestones

The 20-turn pilot lets a Labor candidate defend one of four seats while the full 150-seat House is counted. Stages 1–3.7 established the map, election count, stamina, random hands, rivals, promises, illustrated press questions, trading-card roles, career progression and live national simulation.

**Design principle:** Every meaningful decision deserves a visible, understandable and satisfying consequence.

| Stage | Feature | Status |
| --- | --- | --- |
| 1–3.7 | Core gameplay, trading cards, progression and national simulation | ✅ Implemented |
| **3.8** | **Dedicated end-of-turn results screen** | **✅ Implemented** |
| **3.81** | **Sequential card scoring and ability animations** | **✅ Implemented** |
| **3.82** | **Event consequences and illustrated headlines** | **✅ Implemented** |
| **3.83** | **National seat changes, milestone presentations and sound** | **✅ Implemented** |
| 3.84 | Pinned poll and House results, compact reports, mobile trait cards and venue map fixes | Implemented |
| 3.85 | [Play three, keep up to three](CARD-PLAN.md) · optional holds, dealing and card interactions | Implemented |
| **3.9** | **Competing AI national campaigns** | Implemented |
| 4.0 | Playable PM and Opposition Leader modes | Implemented |
| 4.1 | National campaign cards and travel | Implemented |
| UI-0 through UI-4c | Board baseline, map inspection, hand comparison, animated deals and dispatches | Implemented |

A leadership change replaces the active party effect. Candidate effects stay in the home seat. A politician holding both roles gets each set once. Politician collection ownership stays separate from the planned rarity of campaign draws. Local-only cards use distinct IDs and do not consume classic numbers. Save compatibility is optional during development.

## Board interface · first implementation

- **UI-0** — Reproduce the starting boards with `python3 board-browser.py 4871` on a build served from the repository root. The original 1280 × 720 baseline showed three full card faces in each campaign. Both updated starting boards show nine.
- **UI-1** — Shared map and hand layout, compact status and turn summary. Map, Hand and Plan views retain tentative picks on mobile. Short phone screens use the Map view for the full map.
- **UI-2** — Inspect a seat, then apply a venue change explicitly. National mode includes search, a route line, close races and changes of control since the last turn. Undo restores the previous national venue and pin until another venue or venue pin is chosen. Local mode separates inspection of a booth from playing a stop.
- **UI-3** — Complete a hand, then choose Compare to see six single-card swaps. Keyboard focus and pointer hover give short previews. A stamina shortfall prompts an affordable single swap when one exists.
- **UI-4a** — Both hands use the same interruptible deal. Carried cards stay face up. Completed combos mark their contributing cards.
- **UI-4b** — Dispatches share Normal, Fast, Instant, sound, Skip and Replay controls. National cards, leader effects, risk and election results reveal in sequence. Local scoring retains the detailed breakdown and completes in about 1.6 seconds, or 1.98 seconds for significant results. Reopening a committed turn or journal starts with the settled report. Reduced motion selects Instant.
- **UI-4c** — Both dispatches show a 150-division overview, change of control, separate gains and losses, and a seat selector for inspecting changes. The map is simplified for national scale. The gold ring locates a division approximately. Use the main map for booth detail.

Follow-up board improvements are scheduled in phases B–E above.

## Stage 4.1 national cards and travel

Play one venue, diary and crew card each turn. The venue row includes the rival and draws from the closest twelve races involving your party. The map and list can redirect a fresh venue anywhere. The one-turn Keep, stamina and combo rules follow the local hand. Changing states costs one stamina unless drivers are selected. The first journey starts in the leader’s home seat.

Diary cards costing at most two stamina trigger a volunteer drive. Media costing three or more triggers an ad blitz when affordable. Other plays use town halls. Reach, crew, contest risk and travel are calculated before committing. Dispatches record the hand, combo, cost and pitch adjustment.

Run `node --experimental-strip-types tour-balance.mjs 10` for a small comparison on the tight baseline. Seeds 0–9 gave Labor 70.4 mean seats from random legal play and 74.9 from planned play. Coalition means were 61.4 and 65.2. Planned play won 5 Labor majorities and no Coalition majorities. Neither script reroutes or holds cards. Test a larger sample including seat targeting, selective holds and each baseline before rebalancing the parties.

## Stage 4.0 national leadership

Choose National campaign on the main screen. The two starting cards follow the classic roster. Anthony Albanese defends government for Labor and Angus Taylor leads the Coalition. Their national effects are adaptations of the original card traits. Each role has independent saves on all three fictional starting baselines.

A player chooses any one of 150 seats on the map or in the margin list, then funds one visit. The opposing AI decides from the previous forecast. Stop effects, national headlines, regional bonuses and the 150 preference counts use the same rules as Stage 3.9. Leader traits modify the player's own visits. Visiting a seat again within three turns halves the gain. Spending more improves headline prospects but increases backfire risk. Reopen previous dispatches from the journal.

A party needs 76 seats for a majority. The leader's personal result is reported separately. Hung parliaments remain unresolved until 4.4. Stage 4.1 replaces the three spending buttons with the national hand. Classic national questions and the interactive debate follow in 4.2 and 4.3. No career unlocks are awarded by this prototype.

## Stage 3.9 national campaigns and local pressure

- **3.9a** gives Labor and the Coalition separate budgets. They start with six funds and receive two before each move, up to eight. Each party targets close races where it is first or second, prefers attacking below 76 seats and defending at or above 76, and discounts its last three stops.
- **3.9b** resolves simultaneous moves against a fresh 150-seat projection each turn. A volunteer drive, town hall or ad blitz costs 1, 2 or 4 and has a 5%, 14% or 30% backfire risk. A successful visit shifts 0.14, 0.28 or 0.46 primary points locally. A backfire costs 0.10, 0.10 or 0.25. Both visits count even in the same seat. Spend, backfires and a seeded roll decide the national headline. Early voting reduces effects from turn 17.
- **3.9c** shows plans before play and outcomes in the dispatch and national diary. Targets use the scenario and previous federal moves, excluding local player shifts. The displayed pre-visit margin is the federal planners’ estimate. The live House and election results include local shifts.
- **3.9d** adds four points of local rival pressure for each consecutive unanswered stop, up to twelve. Pressure reduces reach. Visiting the rival with a non-rest diary clears it for the next turn, even on a backfire. This is independent of the federal visits. The ten-turn campaign is unchanged.

### Balance snapshot

Use `node --experimental-strip-types cards-balance.mjs 100 anthony_albanese ali_france adaptive none` and repeat with `random` and `purposeful`. In Dickson on the tight baseline, seeds 0–99 gave 89 wins with no holds before adding local pressure. Steps of 2, 3 and 4 reach capped at three steps gave 87, 79 and 75 wins respectively. With the selected step of four, random holds won 60 seats in 100 runs and holds ranked by reach, cost and recovery won 67. Both holding strategies fill every eligible slot. Test selective holds and human decisions before treating these figures as player win rates.

## Stage 3.8–3.83 end-of-turn resolution overhaul

Pressing **End turn** in the 20-turn campaign opens an itemised Campaign Dispatch modal before any between-turn press question. Every turn receives one of seven colour-coded classifications (*Exceptional breakthrough* to *Campaign disaster*), an authored Australian press headline and subhead paired with one of six contextual editorial vignettes, and a nine-phase sequential scoring sequence showcasing triggered candidate and party-leader trading cards. The dispatch includes a **National Campaign Report** tracking national two-party-preferred movement, House seat totals across Labor, Coalition and the crossbench, individual seats changing hands and projected government status, alongside achievement-style **Milestone Presentations** (crossing or losing a 76-seat majority, taking or losing the local electorate lead, debate wins, policy breakthroughs, campaign scandals and rare combinations) and optional Web Audio sound cues. Answering a between-turn press question opens a dedicated Event Consequences report retaining the original credited photograph, check stamp, directional effects and any newly created forum commitment. Every turn and press report persists in the Campaign Journal.

## Stage 3.5 career progression (historical, superseded in beta by P4.3)

Dickson, Rankin, Sydney and Grayndler start with their sitting members. A home win unlocks that candidate across seats. Labor starts with Anthony Albanese. The picker imports successful Labor government results from the original Hall of Fame and remembers them across runs. Ordinary ownership alone does not unlock a leader. Owned Vault Legends are guests in either role, regardless of their historical party. Local progress and classic rewards require the same browser profile and site origin.

## National count and scenarios

Normalise each division's 2025 primary vote columns and transfer 5.6 points from Labor to the Coalition (3.4 in Dickson) in the central scenario. Labor recovery gives Labor one point back nationwide. Coalition surge takes a further 2.5 points. These are game settings, not poll estimates. The simulation keeps the Liberal and National primary split within each seat. National primary percentages use 2025 formal vote weights.

A seeded national headline changes that transfer every turn. Some effects are concentrated in a state or electorate type. Local actions and local dispatches affect only the home seat. Each division runs through the shared preference engine using its own region and leading crossbench candidate. The last forecast including the election eve update becomes the result. A hung House has no automatic government winner. These local campaigns award candidate unlocks only.

## Historical Stage 3.4 pilot benchmark

The first four Stage 3 checkpoints are implemented for Dickson. Run `node --experimental-strip-types cards-balance.mjs 100 jim_chalmers ali_france adaptive` with each leader and candidate ID. Each cell shows wins in seeds 0–99. The script scores expected swings, promised hearings and stamina, always takes the second press answer and never redraws. These results describe one strategy, not expected human win rates.

| Candidate / Leader | Albanese | Chalmers | Plibersek |
| --- | ---: | ---: | ---: |
| Ali France | 63 | 70 | 69 |
| Anthony Albanese | 72 | 67 | 72 |
| Jim Chalmers | 73 | 68 | 80 |
| Tanya Plibersek | 63 | 68 | 65 |

All twelve pairings use the same fictional local race. Only the three numbered cards can lead this pilot. Choosing the same politician twice starts with both roles. Mid-game promotions require the later Party Room work.

### N1.4b · New card rules, national preview

The same for either leader.

- **Standing** is held by state, and each step is worth 0.08 points on a visit there.
- **Teams** are placed in a state and spent on a later visit for half the day’s gain in a second seat.
- **Rival:** says each morning whether they will canvass a state or attack the launch. They play by the same rules.
- **Report:** On the Map lists what each card changed.

`newRulesNational.ts` holds the rules, `new-rules-national.test.mjs` and `new-rules-national-browser.py` the checks.

### HQ1 · The campaign office

Open `campaign-build/?effects=1#office`. No menu links to it. It touches no campaign, collection or reward, and keeps its place in the tab if you reload.

- **When:** ten visits, on odd evenings from day 1 to day 19. Even evenings are for questions, the leaders’ debate (day 4) and preference deals (day 8).
- **Offers:** two perks on top and two of anything below. Each has its own random stream, so a reload shows the same desk.
- **Trades:** tap or drag to one bar. Sales pay half the price paid. One undo. Refresh costs 10, then 15.
- **Limits:** five perks, two reserves, one booking. The test offers both versions of the five-perk limit.
- **Refused, with the reason shown:** a booking with no free place, a sale that would waste power over 100, a sixth perk.

Six fixed starts cover the brief’s cases H01–H05, H07, H08 and H10. H06 (a loan still owed after its perk is sold) is tested in HQ2a. H09 needs people. The map peek is in campaigns only, because this page has no map.

`officeStock.ts` holds the first 12 perks, 8 Advantages and 13 Bookings. `office.ts` holds the rules, `OfficeDesk.tsx` the screen, and `office.test.mjs`, `office-browser.py` and `office-sim.mjs` the checks. The office replays a list of actions, and each names the state it was made against, so a double tap or reload can’t charge twice.

### HQ2a · The office in local campaigns

New local campaigns on New Rules open the Electorate Office every second evening. All 12 perks, 8 Advantages and 13 Bookings work. The forecast shows each effect before you end the turn, and the report names it after.

- **Office button:** replaces Decisions. It holds your Advantages, your perks and where each is up to, today-only questions and the free Team Meeting.
- **Power:** a flat 10 each morning for everyone, plus press answers as before. The 10 PP redraw stays. It gives up a booked card, and says so.
- **Questions:** days 2, 6, 10, 14, 16 and 18, so they never share an evening with the office or the day 8 preference deal.

Where the old Decisions went:

| Old Decision | Now |
| --- | --- |
| Extra Volunteers | Emergency Team |
| Branch Mediation, Thank-You Barbecue | Party Intervention |
| Phone Bank | Local Hero, Personal Brand |
| Crisis Comms on Standby | Friendly Press, Crisis Management |
| Community Host, Call In Reserves | Bookings, Late Schedule Change, Extra Shift |
| Team Meeting and today-only questions | Kept, free |
| Borrow Organisers, Call Local Radio, Doorknock Blitz, Press Release, Shadow the Rival, Postal Vote Drive | Gone from New Rules |

Our readings, where the brief didn’t fit the local rules:

- **Crisis Management** saves votes. A local backfire costs votes, not Candidate Support.
- **Late Schedule Change** covers Diary and Crew cards. Venues are real places tied to the map.
- **Internal Polling** shows likely cards for the plan you’ve chosen. Pins, hearings and bookings can change them. With a deck (C3) it is exact.
- **Extra Shift** only works when your Crew row has a free place.
- **Bookings** can’t be a card that changes stamina if you played it that day, because those rest for a day.

`officeEffects.ts` holds what each purchase does. `office-campaign.test.mjs` plays 56 full campaigns and checks that every forecast matches its result. `office-balance.mjs` has the matched simulations. `rules:'new'` without `office` still plays the preview with Decisions, for comparisons.

### HQ2b · Campaign HQ in national campaigns

New national campaigns on New Rules open Campaign HQ every second evening, with the same perks, Advantages and Bookings. The Office button replaces Decisions. Leaders read Confidence where candidates read Support.

| Purchase | For a leader |
| --- | --- |
| Local Hero | +5 Confidence for the first visit to a seat |
| The Underdog | Counts when you start the day with fewer seats than your rival |
| Campaign Bus | Free travel to another state |
| Crisis Management | A backfire costs no votes and no Confidence. The headline pitch is still lost |
| Whatever It Takes, War Chest and the rest | As in a seat |

Gone from New Rules: Frontbench Travel, Public Hearing, Backbench Peace Summit, Digital Blitz, Fundraiser Dinner, Targeted Ad Buy, Shadow Cabinet Tour, Debate Prep, Preference Deal and Pre-Poll Staffing. The day 8 preference choice, Team Meeting and today-only questions stay.

Not done from the brief:

- **Leader questions on even evenings.** The brief wants PM and opposition questions there. National campaigns have never had them, so this is a new feature, for B5.
- **The debate on day 4.** Ours is on day 15, so HQ says so on day 13.
- **A 10 PP redraw.** National campaigns don’t have one.

Local and national share one set of rules in `officeEffects.ts` for the morning, the evening and the forecast. `office-national.test.mjs` plays 32 full campaigns and checks every forecast against its result.

### C3 · Finite decks

New campaigns on New Rules, local and national, draw from a deck of 20 cards a row. The rival leader keeps the old hands.

- **What you see:** each row says what comes next and how many cards are left. Tap it for the whole deck: what is still to draw, what is discarded, and when it reshuffles.
- **What comes first:** a hearing you owe, the Listening Session that low Support guarantees, then bookings. The tag names them. Everything else comes off the top in order.
- **Polling places** come from the calendar and aren’t in the deck.
- **The weekly exchange:** at the office on days 7 and 15, before the offers. Swap one spare for a second copy of a card your deck can use, or keep your deck. The deck always keeps four cheap cards a row and two hearings.
- **Unlocked cards:** Station with a Local Diary shows two Diary cards ahead. Morning Rush lets you choose which of them comes first.
- **Office changes:** a Booking must have a copy left in the draw pile. Internal Polling shows three cards ahead for Diary and Crew. Campaign Manager shows three Diary cards once a week.

Our readings: cards that change stamina no longer rest for a day, because playing one already sends it to the discard. Only everyday cards have second copies at the start.

Street Walk, Morning Radio, Policy Launch and Social Post still wait. They need to show the rival’s next area, the issue in two days, a promise to an audience and a banked headline. None of those is about the deck.

`deck.ts` holds the rules, `DeckViewer.tsx` the screen, and `deck.test.mjs` the checks. `office` without `deck` still plays the old hands, for comparisons.

**Fixed along the way:** answering a press question could make a campaign unreadable if you held The Underdog. The answer replayed the campaign without your preference deal, which could change your Unity and so your hand.

### HQ3 · More for the office

The brief names four of the first batch and leaves the rest open, for the owner to approve. The owner saw the first batch on 27 December and said to go on.

| Perk | PP | What it does | From |
| --- | ---: | --- | --- |
| Walking Shoes | 25 | Doorknocking costs 1 less stamina | Ours |
| Steady Hands | 25 | 10 points safer the day after a backfire | Ours |
| Phone Tree | 30 | Phone Bank and Letterbox Run gain 3 reach | Ours |
| The Regulars | 35 | +3 reach where you hold 2 or more Standing | Ours |
| Party Machine | 40 | Crew costing 4 or more cost 1 less | Named in the brief, effect ours |
| Message Discipline | 40 | Both links lit and a good day give 2 Unity | Ours |
| Political Survivor | 55 | Stops the first fall of Unity or Support into the lowest band | Named in the brief, effect ours |
| Political Dynasty | 85 | Doubles one number on another perk. Never Power, stamina or cards | The brief |
| The Messiah | 90 | One comeback visit echoes in up to three other areas you hold | The brief |

| Advantage | PP | What it does | From |
| --- | ---: | --- | --- |
| Press Exclusive | 15 | Banks a story for tomorrow | Ours |
| Fresh Legs | 20 | 3 more stamina tomorrow | Ours |
| Team Barbecue | 20 | 10 Unity | Ours |
| Spoiler Campaign | 25 | The rival’s announced move does nothing today | Ours |

The Messiah goes off by itself on the first good day you start behind, once you hold two other areas. Letting the player choose the day would be better, and needs its own button.

For leaders, Local Hero now pays once a state, not once a seat.

`trial.perks` in `office.ts` gives perks to a simulated campaign. It is always empty in the game. The full-campaign tests use it to play every perk for real.

**Second batch.** All ours. All four Legendary places are filled, so none are here.

| Perk | PP | What it does |
| --- | ---: | --- |
| Day Off | 25 | Any Rest card in the plan gives 4 Unity |
| Local Paper | 25 | Photo Opportunity and Reply to Residents gain 5 reach |
| Weekend Crowd | 25 | +5 reach on Saturdays and Sundays |
| Front Foot | 30 | +3 reach at the rival’s stop |
| The Long Road | 30 | +3 reach at a far-off stop, or in another state |
| Penny Pincher | 30 | 3 PP for a plan that costs 5 stamina or less |
| Well Prepared | 30 | +3 reach for each pinned card you play |
| Pre-Poll Crew | 35 | +3 reach at polling places |
| Open Door | 35 | A good forum or Listening Session gives 3 Support |
| Broad Church | 40 | One Local and one Media, Diary and Crew, give 3 Support on a good day |
| On a Roll | 45 | +3 reach after two good days, until a backfire |
| Happy Team | 45 | +4 reach while Unity is 67% or more |
| Spin Doctor | 55 | The first backfire each week costs no votes |
| The Fixer | 60 | The first Advantage each week stays in reserve |

| Advantage | PP | What it does |
| --- | ---: | --- |
| Rally Cry | 20 | 8 reach today |
| Open House | 20 | 10 Support |
| Dress Rehearsal | 20 | 15 points safer today |
| Encore | 20 | Today’s Crew card goes back on top of its pile |
| Deep Canvass | 25 | 1 more Standing if today works |
| Viral Moment | 35 | Half as many votes again if today works |

**Last batch.** All ours.

| Perk | PP | What it does |
| --- | ---: | --- |
| New Faces | 25 | First visit to an area or state gains 5 reach |
| Packed Lunch | 25 | Volunteers and Volunteer Drivers give 1 more stamina tomorrow |
| Regular Customer | 25 | Bookings cost 5 PP less |
| Thick Skin | 25 | A backfire gives 4 Support |
| Corner Store | 25 | Venues costing 1 stamina or less gain 4 reach |
| Change of Tune | 30 | Swapping between Local and Media gains 3 reach |
| Night Owl | 30 | TV Debate and Talkback Calls cost 1 less |
| Final Stretch | 30 | +3 reach from day 15 |
| Favours Owed | 35 | A kept promise earns 10 PP |
| Counterpunch | 35 | +6 reach the day after the rival takes a Standing |
| Fortress | 40 | 10 points safer where you hold 3 Standing |
| Story Factory | 45 | Every third good Media Diary banks a story |
| Deep Pockets | 45 | +3 reach on days you start with 40 PP |
| Advance Team | 50 | A booked card costs 2 less stamina |
| Grand Tour | 60 | +4 reach once you have been to four areas or states |

| Advantage | PP | What it does |
| --- | ---: | --- |
| Overtime | 15 | 3 stamina today, 2 less tomorrow |
| Apology Tour | 15 | 10 Support if today backfires |
| Donor Dinner | 15 | 30 PP for 10 Support |
| Fresh Pack | 15 | Shuffles your discards back in |
| Perfect Match | 20 | +3 reach for each lit link |
| Postal Push | 25 | Today’s stop counts in full, for better or worse |
| Hold the Line | 30 | The rival can’t take a Standing for three days |

`reachPerks` in `officeEffects.ts` lists every perk that adds reach, so a new one is a line.

**Desk scene (live in New Rules).** The owner chose “late night war room” on 27 December from the drafts. The office is Backbench Bargains, a marketplace for campaign favours, on a monitor for PC or a phone lying on the desk.

**Built to the leadership desk's standard (30 December).** The window is the same browser as the laptop in the leadership room: a tab with the site's own icon, back and forward, a padlock and address that follows the page, and a taskbar with the evening's clock. The site is a modern marketplace: masthead with the wordmark, the evening and your PP, a search line with the page tabs, then listings with a picture, title, what it does, its type and price, and one Buy button each. Tonight's offers, the weekly card swap, what you own and tomorrow's hand all share the one list style. Phones get the same site with a slim address bar and no taskbar.

- `OfficeRoom.tsx` lays out the room. `layoutFor` keeps the words at a readable size and crops the edges of the room first. Under 960 px wide it’s a phone, and under 560 px tall there’s no room at all.
- `tools/office-scene.py` draws the fixed parts to one scale and writes `officeScene.ts`. Change the drawing there. Every cord ends somewhere: the mouse and keyboard behind the monitor, and the lamp and monitor at the power point.
- `OfficeWall.tsx` draws the graph and map. They hang on the wall on a PC and open full size in the Campaign Wall tab on both. Local: your two-party share each day, area Standing, your stops in order and where the rival last took ground. National: seats each day, every seat’s leader and your stops.
- `play()` returns `trend`, the share at the start and after each settled day. A test checks earlier days never move.
- Each offer has its own Buy button. Undo still works. The practice page at `#office` has no campaign, so its wall is blank paper.

## N2 · Everyday cards

All 34 are in New Rules, in `everyday.ts`: one entry has the card, its effect and its words, so the forecast, result and card face can’t disagree. They are only in decks, so the standard game and the current beta rules never draw one.

With more than 20 designs a row, each campaign now gets its own deck. `recipe` in `deck.ts` keeps a fixed core, doubles one special pair for the campaign, and fills the rest from the seed. A weekly exchange can bring in a card you were not dealt.

| Card | Type | Stamina | Reach | What it does |
| --- | --- | ---: | ---: | --- |
| Front Bar | Venue, Local | 2 | 5 | If it works: +5 Unity, doubled at 33% or less |
| School Fete | Venue, Local | 2 | 7 | If it works: +5 Support |
| Mine Site | Venue, Contest | 4 | 21 | −5 Support |
| Budget Reply | Diary, Media | 5 | 21 | If it works: +10 PP. If it works: +5 Unity |
| Business Lunch | Diary, Media | 2 | 7 | Tonight: +15 PP. −5 Support |
| Fundraisers | Crew, Local | 2 | 4 | Tonight: +15 PP |
| Youth Wing | Crew, Local | 2 | 13 | Unity above 33%: −5 Unity. Unity 33% or less: −3 reach |
| Wharf Gates | Venue, Local | 3 | 14 | +5 Unity. −5 Support |
| Trade School | Venue, Local | 2 | 8 | With a Local Crew costing 3 or more: −1 stamina |
| Storm Clean-Up | Venue, Local | 3 | 9 | With no Media cards: +10 Support if it works. With no Media cards: No special pair |
| Viral Stunt | Diary, Media | 3 | 10 | If it works: +10 reach. Risk: +30 points |
| Live Cross | Diary, Media | 4 | 20 | Support 67% or more: No Diary risk. Support under 67%: +25 risk |
| Celebrity Guest | Crew, Media | 5 | 27 | If it backfires: −10 Support |
| Safety Marshals | Crew, Local | 2 | 6 | At a rival or Contest stop: Halves the stop’s risk |
| Surf Club | Venue, Local | 2 | 7 | With cards costing 6 or less in all: +6 reach |
| Growers’ Market | Venue, Local | 3 | 11 | With a Local Diary: Wins rural voters if it works |
| University Campus | Venue, Media | 3 | 12 | With a Media Crew: Wins renters if it works |
| Fire Station | Venue, Local | 2 | 8 | If it backfires: +5 Unity, +5 Support |
| Childcare Centre | Venue, Local | 3 | 11 | Today’s Issue: +5 Support and families, not +9 reach |
| Memorial Hall | Venue, Local | 2 | 7 | Pressure: Halves rival pressure |
| Wind Farm | Venue, Media | 3 | 14 | Today’s Issue: +10 PP, not +9 reach |
| Doorstop Interview | Diary, Media | 2 | 12 | If it works: Calms rival pressure. Risk: +35 points |
| Charity Run | Diary, Local | 2 | 6 | Tomorrow: Your stop costs 1 less |
| Attack Ad | Diary, Media | 3 | 13 | If it works: Calms rival pressure twice. −5 Support |
| Newspaper Column | Diary, Media | 2 | 11 | Risk: No Diary risk. No links |
| Community Barbecue | Diary, Local | 3 | 10 | With all Local cards: +10 Unity if it works. With all Local cards: No discount |
| Debate Prep | Diary, Rest | 1 | 4 | Tomorrow: Media Diary 20 points safer |
| Front-page Feature | Diary, Media | 3 | 21 | Tonight: −15 PP. With under 15 PP: −10 reach |
| Fact Checkers | Crew, Media | 2 | 6 | If a Media Diary backfires: +5 Support |
| Pollster | Crew, Media | 2 | 6 | Risk: Biggest risk cut by a third |
| Interns | Crew, Local | 0 | 4 | Tomorrow: Your Crew costs 1 less. Risk: +5 points |
| Rival Watchers | Crew, Local | 2 | 7 | At the rival’s stop: No Standing lost tomorrow |
| Whip’s Office | Crew, Local | 1 | 3 | With 10 PP or more: +10 Unity. Tonight: −10 PP |
| Local Band | Crew, Local | 2 | 7 | At a stop costing 4 or more: +6 reach |

## N3 · Cards that remember

All 35 are in New Rules, in `history.ts`. The campaign keeps a record of finished days, and each card reads it. Its panel shows what it is waiting for, and a ✓ when it’s ready.

| Card | Type | Stamina | Reach | What it does |
| --- | --- | ---: | ---: | --- |
| Regional Show | Venue, Local | 3 | 11 | Somewhere new this campaign: +7 reach |
| Footy Ground | Venue, Local | 3 | 12 | After a good day: Tomorrow’s Crew costs 1 less |
| Hospital Forecourt | Venue, Local | 2 | 8 | Within 3 days of a hearing: +5 Support if it works |
| Community Garden | Venue, Local | 2 | 7 | After 3 good days running: +10 Unity if it works |
| Press Club | Venue, Media | 4 | 16 | After a good Media Diary: +7 reach. After a backfire: +12 risk points |
| Caravan Park | Venue, Local | 2 | 8 | Repeating yesterday’s Diary: +9 reach |
| New Housing Estate | Venue, Local | 3 | 11 | Somewhere new this campaign: +5 Support if it works |
| Rooftop Fundraiser | Venue, Media | 3 | 7 | Each Media Diary in 3 days: +6 PP tonight |
| Bingo Night | Venue, Local | 2 | 9 | After 2 cheap stops in 3 days: Free |
| Riverside Park | Venue, Local | 1 | 6 | After a backfire: +10 Support |
| Public Apology | Diary, Local | 2 | 9 | After losing Standing: +10 Support, +5 Unity |
| Supporters’ Breakfast | Diary, Local | 2 | 8 | Each pinned card you play: +6 PP tonight |
| Good News Ad | Diary, Media | 3 | 12 | After 2 good days running: +8 reach |
| Podcast | Diary, Media | 2 | 7 | If it works: Banks a story |
| Petition | Diary, Local | 2 | 8 | Third place in 4 days: +10 Support if it works |
| Fact Sheet Drop | Diary, Local | 1 | 5 | The day after a Media Diary: +5 Support if it works |
| Tele-town Hall | Diary, Media | 3 | 12 | Beside any Local stop: Links to it |
| Parliament Clip | Diary, Media | 2 | 7 | After a bigger Diary: Matches it, up to +10 |
| Cost-of-Living Pledge | Diary, Local | 2 | 8 | +10 Support. Media Diary tomorrow: −10 Support |
| School Visit | Diary, Local | 2 | 8 | After 2 days off air: +5 Support if it works |
| Meet the Hecklers | Diary, Local | 3 | 12 | At the rival’s stop, after missing them: +9 reach |
| Handwritten Notes | Diary, Local | 2 | 8 | The day after a Local Crew: +6 reach |
| Multicultural Festival | Diary, Local | 3 | 11 | With 3 kinds of card: −2 stamina. If it works: Wins multicultural voters |
| Whistle-Stop Tour | Diary, Local | 3 | 8 | Each other place in 3 days: +4 reach |
| Route Planners | Crew, Local | 2 | 6 | Same place as yesterday: +8 reach |
| Legal Team | Crew, Media | 3 | 10 | After losing Standing: No Standing lost tomorrow |
| Catering | Crew, Local | 2 | 6 | With all Local cards: +2 stamina tomorrow |
| Doorknock Captains | Crew, Local | 3 | 11 | Within 3 days of Doorknocking: +9 reach |
| Sign Crew | Crew, Local | 2 | 6 | Each earlier visit here: +3 reach, up to +9 |
| Policy Unit | Crew, Media | 3 | 10 | Unity 67% or more: +12 PP if it works |
| Community Liaisons | Crew, Local | 3 | 10 | With a hearing Diary: +5 Support, +5 Unity |
| Treasurer | Crew, Local | 1 | 3 | With cards costing 6 or less in all: +12 PP tonight |
| News Monitors | Crew, Media | 2 | 7 | The day after a Media Crew: 18 points less risk on air |
| Canvassers | Crew, Local | 3 | 12 | After a good Local Diary: +5 Support if it works |
| Merch Stand | Crew, Local | 2 | 8 | With a Local Diary: +12 PP, no Crew link |

## N4 · Cards that bend a rule

All 35 are in New Rules, in `bend.ts`. That makes 150 designs, 50 of each type. Each card bends one rule once, and the target is chosen for you and named on the card. Nothing touches votes already counted, and no card can bring itself back. Several ideas in the brief needed a second tap or a second screen (a rewritten card, a reserve folder, a chosen satellite stop), so a simpler design took the slot.

The pictures are original drawings, made by `tools/card-art.py`. They need no photo credit and always show the card’s own subject.

| Card | Type | Rarity | Stamina | Reach | What it does |
| --- | --- | --- | ---: | ---: | --- |
| Retirement Village | Venue, Local | Rare | 2 | 8 | Tonight: Phone Bank or Residents’ mail next |
| Factory Floor | Venue, Local | Rare | 3 | 11 | Tonight: Your best used Crew is next |
| Library | Venue, Local | Rare | 1 | 5 | Tonight: A cheap Diary is next |
| Airport | Venue, Media | Rare | 3 | 12 | Tomorrow: Free travel |
| Main Street Parade | Venue, Local | Rare | 3 | 11 | Each pinned card you play: +5 reach |
| Outside Broadcast Van | Venue, Media | Legendary | 3 | 10 | With a Local Diary: Links to it |
| Courthouse Steps | Venue, Local | Rare | 3 | 10 | After losing Standing: +7 reach. If it works: Calms rival pressure |
| Rival Heartland | Venue, Contest | Legendary | 4 | 18 | If it works: Calms rival pressure twice. If it works: No Standing lost tomorrow. If it backfires: −10 Unity |
| Two-Town Tour | Diary, Local | Legendary | 4 | 12 | If it works: Half counts in your next best place |
| Street Stall | Diary, Local | Rare | 2 | 7 | With a spare cheap Diary: Half its reach, up to +8 |
| Press Conference | Diary, Media | Rare | 4 | 12 | Off today’s issue: +9 reach |
| Night Shift Visit | Diary, Local | Rare | 2 | 14 | Tomorrow: −2 stamina |
| Sunday at Home | Diary, Rest | Uncommon | 0 | 0 | +10 Unity |
| Strategy Retreat | Diary, Rest | Rare | 2 | 0 | Tomorrow: Your Crew costs 1 less. Tomorrow: +2 stamina |
| Campaign Review | Diary, Local | Rare | 1 | 5 | Tonight: Shuffles every used card back in |
| Pledge Signing | Diary, Local | Uncommon | 2 | 8 | Support 50% or less: +10 Support if it works. Otherwise: +5 Unity if it works |
| Exclusive Story | Diary, Media | Rare | 2 | 9 | Banks a story |
| Early Voting Push | Diary, Local | Uncommon | 3 | 9 | At a polling place: +8 reach |
| Final Pitch | Diary, Media | Legendary | 4 | 12 | Each good day in the last 3: +4 reach |
| Field Director | Crew, Local | Rare | 3 | 9 | If it works: No Standing lost tomorrow |
| Speechwriter | Crew, Media | Uncommon | 2 | 7 | With a Diary of 8 reach or less: +7 reach |
| Street Team | Crew, Local | Uncommon | 3 | 9 | Travel: +8 reach |
| Data Team | Crew, Media | Rare | 2 | 8 | Tonight: The stronger of your next 2 Crew is next |
| Scrutineers | Crew, Local | Uncommon | 2 | 7 | At a polling place: +4 reach and 12 points safer |
| Crisis Team | Crew, Local | Legendary | 2 | 6 | Pinned: A backfire costs no votes |
| Party Elders | Crew, Local | Uncommon | 2 | 5 | Unity 50% or less: +10 Unity. Otherwise: +3 Unity |
| Translators | Crew, Local | Uncommon | 2 | 8 | With a hearing Diary: Wins multicultural voters |
| Bus Crew | Crew, Local | Uncommon | 3 | 9 | Tomorrow: Your stop costs 1 less. Tomorrow: +1 stamina |
| Damage Control | Crew, Media | Uncommon | 3 | 10 | After a backfire: +9 reach |
| Recruiters | Crew, Local | Rare | 2 | 7 | Tomorrow: Volunteers join your hand |
| Night Crew | Crew, Local | Rare | 2 | 7 | With cards costing 10 or more in all: −2 stamina |
| Old Hands | Crew, Local | Rare | 2 | 6 | The day after a Crew: Half its reach, up to +8 |
| Logistics Desk | Crew, Local | Uncommon | 2 | 7 | With 3 different stamina costs: +6 reach |
| Momentum Team | Crew, Media | Rare | 3 | 10 | After a day with links: Half that reach, up to +8 |
| Get-Out-the-Vote Team | Crew, Local | Legendary | 4 | 12 | Last week, each place visited: +3 reach, up to +12 |

## C4 · Rarity

In New Rules. `rarity.ts` marks every design: 30 Common, 12 Uncommon, 6 Rare and 2 Legendary in each type. It says how unusual a card is, not how strong. The silver, gold and holo frames now show it.

- A campaign’s deck has exactly one Legendary, in one row, picked from the seed. A row starts with at most three Rares.
- Core cards are all Common, so hearings, rests and special pairs never depend on luck.
- The weekly exchange never offers a Legendary.
- It has nothing to do with packs, collected people or mastery.

## C5 · Feel and accessibility

`feel-browser.py` handles the new rules roughly at ten sizes, from 320 px to 1,440 px, sideways phones and a desktop at 200% zoom. It taps two cards in the same instant, turns the phone in the middle of a decision, presses End Turn six times in a burst, reloads while a result is showing, and plays a card with the keyboard alone.

- No burst ends a day twice, and no reload loses or repeats one.
- **Fixed:** End Turn was off the screen on a phone held sideways. The top bar is now one slim line there, and the cards and End Turn always fit.
- **Fixed:** five controls took taps from less than 44 px. The news strip is still 34 px on a sideways phone.
- Not tested: a real iPhone, real Safari, or a real screen reader.

## Phase E · National questions and the debate

In New Rules, for national campaigns. `nationalEvents.ts` has the schedule and rules, `NationalEvent.tsx` the screens.

- **Eight questions**, on the evenings of days 2, 6, 10, 12, 14, 16, 18 and 20. Six are open to both leaders and two are for your side only. Each has three answers, and the screen shows what each one does before you choose.
- **The leaders’ debate**, on day 4. Four rounds, three styles: Attack beats One-Liner, One-Liner beats Plan, and Plan beats Attack. Word from the other camp is right about 7 times in 10.
- Campaign HQ keeps the odd evenings and the how-to-vote card keeps day 8, so no evening has two jobs.
- The other leader answers a question of their own each night. It moves votes by the same rules.
- `tools/national-questions.mjs` takes the questions from the classic bank and puts them on this scale. It refuses a photo that isn’t public domain or Creative Commons, and an answer that another one beats on every count.
- A question can’t be skipped, answered twice or rerolled by reloading. `events-browser.py` checks this.

## National election night

National campaigns now end on a live count, for every beta campaign. `NationalNight.tsx` has the screen and `nationalNight.ts` the facts.

- Every seat is declared state by state on the real map, at 1×, 2× or 4×, with Skip. The top bar follows the count, so it can’t give the ending away. The last day goes straight there for the same reason.
- The night runs inside the same XYZ News live stream as a local seat, with the same chat and the same Your Results page. [What it looks like](DESIGN-BRIEF.md#xyz-news-live-stream-2930-december-2026).
- Then: the headline, your goal, seats won and lost since day one, each state, the five closest seats, the comments, and the same Wikipedia article as the local night.
- A second visit goes straight to the result. `national-night-browser.py` checks it on a fixed campaign. After any change to cards or rules, remake that with `tools/night-fixture.mjs`.
- `play-again-browser.py` checks New Campaign on both nights: the save is cleared, the menu comes back and Past Elections is kept.

## Phase F · Forming a government

After a hung national result you can talk to the crossbench. It is in every national beta campaign. The rules are in `negotiation.ts` and the screen is `Talks.tsx`.

- Talks open when nobody has 76 and you could still get there. Otherwise the result says who governs and with whom.
- See one group a night. Agree in full and they sign. Offer half and there is a stated chance; if it fails it costs nothing, but they walk out.
- What you can concede depends on Unity: two, plus one for every 15%.
- Your rival signs one group a night too, and you can see who is next. Sign them first and your rival loses the night.
- The Greens never back the Coalition and One Nation never backs Labor. Each group’s lean is the one the Wikipedia article already used, and the article now follows your result.
- If nobody reaches 76, the larger side governs. At 75 a Speaker from outside the government breaks the tie.
- Requests are generic local projects or broad party themes. They are not predictions of what any member would ask for.
- Talks don’t change campaign rewards.
- `talks-browser.py` plays one through on `talks.fixture.json`. Remake that with `tools/talks-fixture.mjs` after changes to cards or rules.

**The Party Room** is in the beta: [stages, rules and measures](PARTY-ROOM.md). All fifteen stages of the brief are built. Winning an election as a challenger unlocks starting as them.

**Left in Phase F:** cabinet promises in talks, verified branches and collection features. Phase G follows: more leaders, electorates, start dates and polling baselines.

## Leader traits

Every leader in the beta has a pair of their own: [the full list](LEADER-TRAITS.md). `leaderTraits.ts` holds one table, and both the words and the rules come from it. The standard game keeps its old traits.

- No strength or weakness is printed twice, and a leader’s two halves rarely fire on the same plan.
- The 18 Vault Legends have two strengths and no weakness as leaders. Mark Latham is the opposite: two weaknesses and no strength, by the owner’s decision. He has no candidate card.
- The same person’s candidate card is separate: one everyday strength and one weakness from `candidateTraits.ts`. If one person holds both roles, both cards count in full.
- A deck always holds two of each card a strength names, and one of a card a weakness names.
- To change one, edit the table, run `leader-traits-doc.mjs`, then measure it with `trait-value.mjs`.

New pictures come from the site’s own library, public domain or Creative Commons only. Many are borrowed from another subject, so they join [the list to replace](CARD-PICTURES.md).

## Dust prices

Buying candidates and borders is live in the binder. Dust buys candidate cards and borders, never packs, leaders or Vault Legends.

| Candidate, by border | Dust |
| --- | --- |
| Common | 1,000 |
| Bronze | 1,500 |
| Silver | 2,500 |
| Gold | 4,000 |
| Holo Rare | 6,500 |
| Prism | 10,000 |

Borders, for looks only: Platinum Brushed Chrome 500, Parliament Prism 1,500, and set frames 1,000 a card once the set is complete. Tap a card you own, then Borders, to try each one on. A bought border stays with that card and swaps freely. Borders bought in the original game carry over.

## Leader series

**In beta (29 December).** A series card is now what you pull, and it opens that person's leader card. Everyone is in one series only. 118 cards for 119 people. The binder's Leaders tab holds a page for each series, and tapping a card lets you tilt, spin and flip it. Vault Legends use the same nine-sleeve pages. Rules are in `collection/series.ts`.

| Leader slot | Series | Numbered out of |
| --- | --- | --- |
| Every other pack | True Believers, Broad Church, Green Wave, Please Explain, The Crossbench | 1,000 |
| About 1 pack in 5 | Cabinet-in-Confidence, Upper House, Lower House, State Heroes | 250 |
| About 1 pack in 15 | The Concession, Acting PM | 250 |
| Owned from the start | The Dispatch Box and two random candidates | Not numbered |

**Pack opening in 3D (29 December, in beta).** Eight foil packs, one for each state and territory, with a well-known federal politician on each. Drag across the top to tear it, pull the cards up, then turn them over one by one, leader last. The light from the tear hints at what is inside. Sounds are made in the browser. The token is spent on the first bit of tear, and a pack left half open comes back torn with the same cards.

- The scene is in `assets/packs/open`. It never touches the wallet. `collection/PackStage.tsx` and `stage.ts` hand it the real draw.
- The cards are drawn ahead with the same run of chance, so their pictures are ready before the tear. Nothing is saved until then.
- Candidate pictures are photographs of the real cards. After changing what a card says, run `card-pictures.py` then `card-pictures.mjs`. A test fails when one is out of date. `pack-pictures.py` redraws the shop's packs.
- The odds are printed on the back of the foil, so changing them means redrawing it.
- Browsers without WebGL 2 keep the flat opening.

**Binder pages (29 December).** Pages have punched holes and hang on the rings, swinging over them as they turn. Each has a real edge, thicker where it holds cards. On a phone, a short swipe from anywhere below the header turns the page, even in an arc, and holding an arrow keeps turning.

**Checklist.** The binder opens with a summary page, then two checklist pages printed on the same paper: every candidate and leader with a tick box, one picture for each series, and all the odds. Tap a page to read it up close. The odds and print runs come from the rules, so they can't fall out of step (`collection/Checklist.tsx`).

**Pack tokens.** Finishing a campaign pays 5, a win 2 more and meeting the target 2 more. Someone who wins and meets their target half the time owns everything, Vault Legends included, in about 46 campaigns. A strong player takes about 40 and a weak one about 54. These are simulated (`collection-balance.mjs`), so check them against real players.

The last two draws never repeat a card while one is missing. Vault Legend odds are unchanged. `collection-balance.mjs`: a typical player has every regular card by pack 310, and all 19 Vault Legends by 274. The 59 cards at 1 in 5 take the longest.

**Candidate cards.** Someone who no longer sits comes with their Vault Legend. A sitting member's candidate card is always found on its own, Katter's included. The 59 series leaders outside the House have one too (C–173 to C–231), found on its own in their state's packs and never with the leader card. They stand in any seat their party holds. Owning every regular and Vault card takes an average player about 46 games.

| Series | Cards | Who | Look |
| --- | --- | --- | --- |
| The Dispatch Box | 1 dual | Albanese and Taylor | Clean VS card, red against blue, two signatures. Everyone owns it from the start, and it unlocks both leaders |
| Acting PM | 6 | Anderson, Vaile, Truss, Swan, McCormack, Marles | Die-cut head and shoulders over a cream and gold medallion |
| The Concession | 4 | Latham, Shorten, Dutton, Ley | White-border card, faded colour on black and white. Latham flickers from Labor to One Nation as it tilts |
| Green Wave | 12 | Milne, Di Natale, Bandt, Waters, Hanson-Young, McKim, Faruqi, Shoebridge, Allman-Payne, Watson-Brown, Hodgins-May, Chandler-Mather | Green angled frame, waves behind, heads over the top |
| True Believers | 13 | McBain, Keogh, Giles, Mulino, Rae, McAllister, Hill, White, Charlton, Coker, France, Sitou, Repacholi | The same frame in Labor red, light on the hill behind |
| Broad Church | 13 | Ruston, Chandler, McIntosh, Henderson, Bragg, Thompson, Violi, McGrath, Bell, Kennedy, Sharma, Small, Aldred | The same frame in Liberal blue, church arches behind |
| Please Explain | 4 | Hanson, Joyce, Roberts, Bernardi | Orange angled frame, radio waves behind, heads over the top |
| The Crossbench | 6 | Cathy McGowan, Phelps, Steggall, Ryan, Spender, Holmes à Court | The same frame: teal for Community Strong, grey for independents |
| State Heroes | 17 | Kennett, Keneally, Newman, Marshall, Perrottet, Andrews, Berejiklian, Baird, Palaszczuk, Mark McGowan, Cook, Crisafulli, Malinauskas, Minns, Barilaro, Kean, Saunders | White border, state flag, an emblem named after each parliament’s street |
| Upper House | 9 | Wong, Cash, Conroy, Bridget McKenzie, Canavan, Hume, Paterson, Davey, Price | Marble columns on red leather, party badge |
| Lower House | 21 | Costello, Julie Bishop, Frydenberg, Pyne, Stephen Smith, Littleproud, Chester, Husic, Ted O'Brien, Hogan, Tehan, Alex Hawke, Pitt, Leigh, Hastie, Leeser, Tim Wilson, Zoe McKenzie, Conaghan, Webster, Birrell | Marble columns on green leather, party badge |
| Cabinet-in-Confidence | 12 | Chalmers, Bowen, Burke, Butler, Clare, O'Neil, Rowland, Watt, Madeleine King, Wells, Gallagher, Plibersek | Leaked manila folder, paperclipped photo, sticky note |

**True Believers and Broad Church (30 December, in beta).** 26 new leader cards, each with a strength and a weakness, and candidate cards for the seven senators among them (C–232 to C–238). Leaders run L–117 to L–142, so no older number moved. A full collection still takes about 46 games.

- New leaders are listed in `newLeaders.ts`. Their traits, words, careers and candidate cards live where everyone else's do, then run `collection/generate.mjs`.
- Roles are from the ministry and the shadow ministry after the 22 December 2026 reshuffle. 
- Senate results for everyone are in `SENATE` in `tools/careers.py`.
- **Card art** for every series is in `art-source`, with a one-command photo swap and a list of low-res photos.

- The [fact check](CARD-FACT-CHECK.md): done. All 137 lines have a source. Correct a card by exporting its picture again to `assets/series/`.
- Roles on every playing card were brought up to date on 30 December 2026, including the new Greens leadership. Check them again after any reshuffle.
