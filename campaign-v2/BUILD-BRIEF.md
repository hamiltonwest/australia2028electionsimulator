# Campaign ’28 | The campaign build page

**Status (26 December 2026):** P1, P2 and P3 are in the beta, with all 150 seats modelled. P4.0–P4.2 add the catalogue, shared profile and inspection. P4.3 adds the binder and pack-based eligibility. P4.4 adds shared campaign rewards. P4.5 adds regular packs and doubled beta rewards. P4.6 adds the Pack Store. P4.7 adapts all remaining regular leaders. P4.8 enables Vault purchases. P4.9 adds card mastery. Politician trading cards use Classic’s canonical 340 × 475 px size with uniform `--cs` scaling, 3D spring lift and real electorate/political dossiers on the reverse. N1 begins the new turn cards.

The page where a campaign is set up: who you play, where, under which leader, with which cards. It replaces the beta's two plain setup steps and brings in the classic campaign's leader select, Binder and Store. It uses the desk's look (DESIGN-BRIEF section 2D). **Every sitting MP can be previewed.**

## Main menu

The beta starts at `?effects=1`. Play opens setup at `?effects=1#play`. The Parliament emblem on desktop and menu button on mobile lead back to the title. The standard route still opens its explorer. Shop opens the same store or pending reveal used in setup. Binder opens the collection grid with access to balances and backups. Build with a newly revealed card opens the Cards step for review. Quit Game returns to the simulator without clearing saves.

Use the shared electorate outlines, one gently moving background layer and the setup screen’s gold Parliament emblem and Fraunces wordmark. Use Source Sans for controls, with smooth line icons and the same rounded gold and dark finishes as setup. Options saves the map toggle independently and shares the game's sound and animation preferences. Instant playback or reduced motion stops the panorama. Test via `python3 menu-browser.py 4917` and `python3 beta-browser.py 4917` from a repository-root server. Setup-specific fixtures use the direct link.

### Card pickup

Every politician card in the beta renders at Classic’s canonical 340 × 475 px frame (`192 px` art window) across setup, Pack Store reveals, the inspector and turn dispatches, and scales uniformly with `transform: scale(var(--cs))` whenever a phone viewport or multi-card fan has less room. Use one buttonless inspector for setup, the Binder, Balances, Pack Store previews and revealed cards. Measure the visible source when opening, mark it `[data-lifted]` so the resting card underneath hides cleanly without doubling up, and move the lifted card along a 3D spring arc to the centre over 330 ms with a diagonal foil sheen sweep. Updating the card via swipe or arrow keys moves `[data-lifted]` to the new resting slot and sweeps the sheen again. Ease back over 235 ms on Escape or any click or tap outside the card, restoring the resting card once landed. If the source is off screen, use a centred 3D zoom. Tap the inspected card to flip with a mid-turn foil glint; keep `.tc-flip` and all wrappers unclipped (`overflow: visible`) and reserve vertical flip headroom in `--cs` so the 3D perspective turn never cuts off the top or bottom of the card. Keep the lift on `.inspectLift` and elevation shadows as `box-shadow` on `.tc-face` so 3D hover tilt, specular glare and flip run without compositing stalls.

Use the shared speed preference. Fast takes 40% of normal time. Instant and reduced motion skip pickup, sheen and return. Run `python3 pickup-browser.py 4917` for geometry, hidden-origin, unclipped flip, outside dismissal and speed checks, then `python3 collection-browser.py 4917` for the card faces, dossiers and setup.

### Profile controls

Open Options → Save / Load Profile on the beta main menu. Download a .txt file or copy the code. Load Profile accepts either Classic or beta codes and merges progress with this browser. For a complete beta transfer, use the beta on both devices. Classic reads its own fields. The Binder’s separate JSON restore still requires an empty profile. Active runs stay on the original device.

Tap the gold Saved checkmark three times to reveal the five shortcuts, or type a code directly. Select Load Profile to apply it. PackRippers adds 250 Pack Tokens. DustVault adds 100,000 Dust. PackAddict opens all Vault groups at their usual prices. CheatMachine unlocks every edition, honours, achievements and Classic leader answers and adds 5,000 Dust. ResetProfile asks before clearing shared Classic and beta progress and saved campaigns. It preserves the Hall of Fame and daily scores.

Run `node --experimental-strip-types --test transfer.test.mjs` for Classic compatibility and merge checks, then `python3 profile-browser.py 4917` for the menu, cheats, reset confirmation and file round trip.

## 1. What exists today

| | Classic campaign (main site) | Beta (campaign-build) |
| --- | --- | --- |
| Choose who | “Choose your leader”: 98 leader cards in party tabs, search, filters (Unlocked, Vault, Headliners, Comebacks, Fresh, factions), Random, favourites | Two steps: a seat drop-down (5 seats, each with its own MP), then the party leader card |
| Settings | Mode (Free, Today’s challenge, Ironman), difficulty, opening scenario | Starting conditions drop-down |
| Collection | **Binder**: album No. 001–116, completion by party and rarity, Card Dust, foil upgrades to Platinum and Prism | My Collection under Campaign ’28, shared balances, collected editions and backups |
| Shop | **Card Store**: Series 1–3 packs bought with pack tokens (one per honour, then one per campaign), Vault packs with Dust, pack-opening animation | Pack Store with state and party previews, classic opening animation and six Vault packs |
| Other | Compare two leaders, Hall and profile, Honours (215) | Electorate explorer, 10-turn version link |
| Look | Light newsprint site, typewriter labels | Navy header and plain form controls. It does not match the desk yet |

What carries over: trading-card faces, rarity grades and numbering, the collection idea, tokens and packs, Compare. What goes: drop-downs as the main way to choose, and the plain navy shell.

## 2. What the page must do

1. **Pick a role.** Run a seat as its local candidate, or lead a party nationally. Both exist in the beta now.
2. **Pick your MP, any of the 150.** Search by name, seat, party or state, or tap the map. Each seat starts with its sitting member.
3. **Pick the party leader** your campaign runs under. For the crossbench, see section 5.
4. **See what you are taking on** before you start: margin, difficulty, rival, office, areas, and the candidate's and leader's traits.
5. **Optional loadout.** Starting conditions now. Deck choices once C3 decks exist.
6. **Collection and Store** in the same place, so a new card can be played as soon as it is opened.
7. Three taps from landing to a running campaign: seat, leader, Start. Every choice beyond that has a sensible default.

## 3. Layout

One page, the same frame as the desk: dark top bar and cream stock, with Fraunces headings and Source Sans text.

**Top bar (built 21 Dec):** the brass hex emblem (ballot box and "28") beside "Campaign ’28". Faint gilt contour lines drift behind it, and a glint runs along the gilt rule. In the middle is the gilt track: Seat (or Party) → Cards → Race as brass hexes on a track, each with what is picked so far ("Dickson · QLD", "France · Albanese", "On a knife edge"). Done steps show a tick and the current one pulses. On phones the track is the step switcher and follows the swipe. On wider screens it shows how far the picks have got, and tapping a step flashes that column. On the right are the mode pill and a round Collection and simulator button. All motion is off when the pace is 0.

**Desktop: three columns.**

- **Left, “Where”.** A national map with city boxes (reused from the national desk) and a search field above it. Seats are tinted by holding party, and tapping one selects it. Below the map, a compact list of results: seat, MP, party chip and margin. Filters are chips: party, state, Marginal (<3 pts), Safe, Played, Won.
- **Centre, “Who”.** The candidate as a large trading card with photo, traits and number, then the leader card beside it, smaller and slightly behind. Tap the leader to swap. Parties with more than one leader card show them as a short fan to choose from. Locked cards show how to get them, never just a padlock.
- **Right, “The race”.** A seat briefing in the desk's panel style:
  - margin after preferences and the 2025 result;
  - difficulty from the margin (Easy, Fair, Hard, Long shot);
  - the rival party and their likely candidate;
  - the electorate office and the number of areas, with a mini seat map showing areas and the office pin;
  - starting conditions as a segmented control, not a drop-down.

  Then a large gold **Start campaign** button.
- **Top-bar tabs:** Build · Binder · Store · Compare, with the Dust and token counts as small chips in the bar, the way Power sits on the desk.

**Phone: a stepper.** Three sheets that slide sideways (Seat → Leader → Race), with the card large in the middle of each. The seat finder opens full screen from a search pill. Start stays pinned at the bottom with the current choices in one line: “Marles · Corio · Albanese”.

**Motion.** Choosing a seat flies its card in from the map, and choosing a leader slides theirs behind it. Start deals both cards onto the desk as the campaign opens, the same flight the hand uses. All of it follows Normal, Fast and Instant.

## 4. Binder and Store, re-skinned

**P4.0 catalogue.** Run `node collection/generate.mjs` after roster changes. The checked snapshot has 150 candidate editions, 98 classic leaders and 18 Vault cards. Candidate numbers follow the state and seat name. Classic numbers 001–116 are retained. Permanent keys use the edition and source ID, never a display number. The Kennedy and Vault editions share Bob Katter’s identity but have separate keys. Classic traits are archival text. All 98 regular leaders and 18 Legends have beta definitions. The campaign manager is outside the album. The beta checks edition ownership before starting either mode.

**Store plan.** State packs cost one token, leadership packs two. Each has three distinct cards and guarantees a missing card in the selected pool while possible. Tasmania has one national candidate slot, ACT and NT two. Fill these slots from other jurisdictions. Keep the six classic Vault pools, sequential gates, one missing Legend and 1,000 Dust price. Retain tear, fan, flip, reveal and recovery on interruption. Test income and duplicate rates in P4.4 before pricing goes live.


- **Binder:** the same album and completion bars, as a grid of card fronts on the cream stock, with rarity frames from the beta cards. Filters are chips. A card opens a detail sheet: traits, where it can be played, how it was earned, foil level, and Play.
- **Store:** eight state and territory candidate packs, six national leadership packs and six existing Vault packs as foil packets on a dark felt (the dispatch card-table look). Pack opening reuses the classic tear-and-fan, restyled. New cards land straight in the Binder with a “Play now” button.
- **One economy across both games.** Tokens and Dust are read from the classic save, so a player keeps what they earned. The beta does not reset them. The beta's other saves still reset with each update.

## 5. Any MP playable: what each seat needs

| Need | Have now | Work for all 150 seats |
| --- | --- | --- |
| Sitting member and party | All 150 in the simulator data (94 Labor, 43 Coalition, 12 independent and minor, 1 Greens) | None |
| Portrait | All 150, with how-to-vote cut-outs | None |
| Candidate traits | All 150 sitting members | Assign a style to every MP from role and record, plus hand-written traits for well-known MPs over time |
| Electorate office | All 150 placed (from Parliament's members' list) | None |
| Places, pre-poll centres and booths | All 150 | `map-tools/build-seat.py` makes them for any seat |
| Illustrated map (roads, water, suburb names) | All 150, about 300–700 KB each | Same tool, loaded one seat at a time |
| Areas (M3) and standing (M4) | All 150, 5 grouped by hand and 145 automatically | Group suburbs automatically from the AEC divisions' suburbs and booth clusters, then hand-check the 40 closest seats |
| Rival | Done: the seat's real opponent | The 2025 runner-up's party, with that party's rival card set |
| Colours and wording | Done: follows the player's party | Use the player's party everywhere: signs, bars, report lines |
| Party leader | Done for every party, with a Campaign Manager for the crossbench | Greens and One Nation have leader cards in the classic set. Independents and teals run without a party leader. They get a **campaign manager** card instead: a local organiser with traits and no national effects |

### How the expansion happens (plan, 23 Dec 2026)

**Principle:** one command builds a seat, and an automatic check decides whether it opens. No seat is hand-built. Hand work goes only into names and character.

| Stage | What | How | Opens when |
| --- | --- | --- | --- |
| **X1 · Seat files** | Each seat's places, areas and par move out of the main bundle into one file per seat, loaded when chosen | Split `places.ts` and `areaData.ts`. The map file already loads this way. Shrink maps first: they are 1.6–2.2 MB each, so 150 would add about 280 MB | The five seats play exactly as before, from files |
| **X2 · Seat builder** | `build-seat <name>` makes places, centres, booths, map, areas and par | Generalise `places.mjs`, `local.py` and `areas.py`. Areas are grouped automatically: 5–7 touching clusters of suburbs, balanced by 2025 booth votes and named after the biggest suburb | The builder's areas for the current five seats hold up beside the hand-made ones |
| **X3 · Seat check** | Pass or fail for each seat | 1,000 simulated campaigns (a free stop and an affordable plan every day), no duplicate names, every stop inside the seat, map captures at phone and PC size, par and win rates that follow the seat's margin | It passes the current five and catches a deliberately broken seat |
| **Wave 1 · 10 Labor seats** | A pilot across inner metro, outer metro, provincial and rural seats | No new rules. Candidate traits come from the member's role and record | All 10 pass X3 and you have played some |
| **Wave 2 · The other Labor seats** | 79 more, 94 in all | Builder runs, then a hand-check of area names in the closest seats | Each seat passes X3 |
| **X4 · Any party** | Play as someone other than Labor | Colours, signs, wording, crew, how-to-vote card and vote share follow the player's party. The rival is the seat's main opponent, One Nation included | A Coalition member finishes 21 days with nothing in the game assuming Labor |
| **Wave 3 · Coalition seats** | 43 seats | Liberal, National, LNP and CLP members | Each seat passes X3 |
| **Wave 4 · Crossbench** | 13 seats | A campaign manager card replaces the party leader | An independent finishes 21 days |

**Building or changing a seat.** Run these from `campaign-v2/`. Python needs shapely.

```sh
python3 map-tools/build-seat.py "Seat Name"            # map, stops and areas. Several minutes, needs OpenStreetMap access
python3 map-tools/build-seat.py --no-map "Seat Name"   # stops and areas only, after editing names
node --experimental-strip-types check-seat.mjs "Seat Name"   # checks the seat and writes its par. Always run after a rebuild
python3 seat-shots.py 4917 /tmp/shots "Seat Name"      # opens it on PC and phone
```

- Better area names go in `map-tools/area-names.json`. Remote voting towns go in `map-tools/remote-towns.json`.
- The candidate is one line in `members.ts`: name, picture, strength, weakness and party. Effects come from `memberEffects.ts`. A test fails if a weakness always cancels a strength.
- A change of member also needs the simulator's seat list, `service.ts`, and a portrait. Cut-outs for how-to-vote cards come from `tools/cut-portraits.py`, then `map-tools/htv-cuts.py`.

**Where it is up to (23 Dec 2026):** X1–X4 and all four waves are in the beta. All 150 seats are playable: 94 Labor, 41 Coalition, 2 One Nation, 1 Greens and 12 independents and smaller parties.

**X4 as built.** Every seat is played for its sitting member's party (`sides.ts`). These 11 opened first, and the other 45 follow the same rules.

| Seat | Candidate | Party | Leader card |
| --- | --- | --- | --- |
| Hume | Angus Taylor | Liberal | Angus Taylor |
| Goldstein | Tim Wilson | Liberal | Angus Taylor |
| Cowper | Pat Conaghan | Nationals | Matt Canavan |
| Maranoa | David Littleproud | LNP | Matt Canavan |
| Bowman | Henry Pike | LNP | Angus Taylor |
| Ryan | Elizabeth Watson-Brown | Greens | David Shoebridge |
| New England | Barnaby Joyce | One Nation | Pauline Hanson |
| Indi | Helen Haines | Independent | Campaign Manager |
| Warringah | Zali Steggall | Community Strong | Campaign Manager |
| Mayo | Rebekha Sharkie | Centre Alliance | Campaign Manager |
| Kennedy | Bob Katter | Katter’s Party | Campaign Manager |

- The vote share, forecast, rival, top bar, election night, stories and how-to-vote card all follow the player's party. The rival is whoever the seat's count puts against them.
- Union Organisers is a Labor card. Other parties hold the same card under their own name: Branch Members, Climate Volunteers, Market Stall Team, Community Volunteers or Station Hands.
- Labor campaigns give exactly the same results as before.

| Wave 1 seat | Type | Candidate | Strength |
| --- | --- | --- | --- |
| Lilley, QLD | Inner metro | Anika Wells | Sports Minister: a Local Diary card with a Media Crew card +5 reach |
| Hotham, VIC | Inner metro | Clare O'Neil | Housing Minister: a Media Diary card with a Local Crew card +5 |
| Hindmarsh, SA | Inner metro | Mark Butler | Medicare Messenger: forums and listening sessions +6 |
| McMahon, NSW | Outer metro | Chris Bowen | Energy Minister: a Media Diary card with a Media Crew card +5 |
| Brand, WA | Outer metro | Madeleine King | Resources Minister: stops in large areas +3 |
| Fenner, ACT | Outer metro | Andrew Leigh | Fresh Ideas: a Diary card not played yesterday +2 |
| Bendigo, VIC | Provincial | Lisa Chesters | Union Organiser: Local crews +3 |
| Hunter, NSW | Rural | Dan Repacholi | Coalfields Local: Local Diary cards +3 |
| Lyons, TAS | Rural | Rebecca White | Known Statewide: stops in small areas +5 |
| Lingiari, NT | Rural, very large | Marion Scrymgour | Remote Communities Envoy: stops that cost travel +5 |

What the ten taught us:

- **Labor can miss the final two.** A bad campaign in Hunter, Bendigo or even Dickson can end with the Coalition against One Nation. The game used to read that as a good result for Labor, or throw the campaign to its worst score. Its share now keeps falling, and the top bar says “Out of the Final Two”.
- **A day with nothing affordable** came up about once in 700 campaigns, in the old seats too. That morning now starts with enough stamina for the cheapest plan.
- **Mobile polling teams** take more than a quarter of Lingiari's votes with no recorded place. They are shared between 26 towns and communities by census population.
- **Distant islands and enclaves** (Jervis Bay, Christmas Island, Cocos) are left out of the campaign map.

**Wave 2 (79 seats).** Every candidate has a named strength and weakness in `members.ts`, one line each. The name comes from their role, earlier work or electoral record. What it does comes from `memberEffects.ts`: 29 strengths and 13 weaknesses, with the words and the rule side by side.

- **Growth suburbs** can be so big that a seat has only a handful, such as Lalor with six. Seats with fewer than 12 use polling areas as extra stops, such as Tarneit West.
- **One early voting centre:** Bass had a single centre in 2025, so a day there never offers more than one polling place, and the rival can return to it.
- **Remote voting** in Leichhardt is shared between 15 Cape York and Torres Strait communities, as in Lingiari.
- **Better-known names** for 27 areas are in `map-tools/area-names.json`, such as Nelson Bay, Macedon Ranges and Torres Strait.

- **Why Labor first:** the five current seats are all Labor and the rules assume it, so Labor seats need data only. This replaces the earlier plan to start with the 40 closest seats of any party.
- **Difficulty** needs no hand tuning. It follows the seat's real polling margin (BALANCE-B2), and par comes from X3's simulations.
- **Very large seats** (Durack, Lingiari, Maranoa and others) need care: towns are far apart, so areas are groups of towns and most cost travel. At least one is in Wave 1.
- **Retirements and changes of member** are read from the sandbox's seat list, so both games agree.
- **The build page** keeps showing seats as "Soon" until they pass.
- **Order with other work:** X1–X3 and Wave 1 can run before N1. X4 should land before national map work (M5), which also needs both parties treated alike.

## 6. Unlocks

- **Start with exactly two editions** on a fresh profile, Richard Marles as Corio candidate and Anthony Albanese as Labor leader. A leader card never grants the corresponding candidate card.
- **Collect each other edition from its pack.** Local tickets need the candidate and compatible leader. A campaign manager is free. A national run requires the selected leader. Owned Vault Legends can fill compatible roles. Wins alone cannot grant editions.
- **Foils and rarity are cosmetic**, apart from the existing grade and trait rules.

## 7. Delivery stages

| Stage | What arrives | Depends on | Ready when |
| --- | --- | --- | --- |
| **P1 · Shell** | New page layout for the 5 current seats: finder, card stage, race panel, Start, phone stepper | Nothing | Three taps to a campaign on phone and desktop. The standard game is unchanged |
| **P2 · Data pipeline** | X1–X3 and Waves 1–2 in section 5 | P1 | Every playable seat passes the 1,000-campaign checks (calendar, free stop, affordable plan) |
| **P3 · Any party** | Party colours and wording, rival by runner-up, campaign manager for the crossbench (X4 and Waves 3–4 built, section 5) | P2 wave 1 | A Coalition MP and an independent each finish 21 days with correct colours throughout |
| **P4 · Binder and Store** | Re-skinned album and packs on the shared economy | P1 | Tokens and Dust match the classic save. Play requires the appropriate editions |
| **P5 · Loadout** | Choose or ban cards for your deck | C3 decks | Every loadout still has an affordable plan every day |

**Fit with the roadmap.** P1 and P4 leave vote calculations unchanged, so they can run now alongside B2. P2 and P3 change results, so B2's balance pass should include a sample of the new seats once wave 1 is in.

## P1 as built

Chosen from three drafts: A's three columns with B's card table. Code in `Build.tsx` and `build.css`. The beta opens on it; the standard game keeps its explorer and two steps.

- **Bar:** brand, a sliding gold “Run a seat / Lead a party” switch, and a link to the classic collection and simulator. Binder, Store and Compare tabs wait for P4.
- **Left, the seat finder:** search, chips (All, Ready, Labor, Coalition, Crossbench, Close), a national map that eases in on the chosen seat with a pulsing gold ring, and 150 seat tickets with portrait, party, 2025 margin and a Ready or Soon tag. The five playable seats come first.
- **Centre, the card table:** “Richard Marles in Corio”, then the candidate and leader cards dealt onto the felt (candidate in front, leader behind), a row of leader cards with locks on the ones not yet won, and the candidate row when more than one is unlocked. Seats not ready show their MP’s card with a “Coming in a later wave” stamp, plus a link to lead their party nationally instead.
- **Portrait pickers** use the parliamentary directory where available and original artwork for nine historical Vault figures without directory images. The centred overflow count opens the full grid. The Race panel includes an interactive suburb and postal area viewer for every seat.
- **Tickets** lead with the MP's name, the seat beneath, and the party logo on the right (an IND badge for independents).
- **Candidate and member cards** use a campaign corkboard instead of a stretched portrait: a Polaroid of the parliamentary portrait with just their name, a sticky note with the electorate's outline and name, and a pinned index card with party, state and the 2025 result. Pins take the party colour; the pieces drop, slap and slide on in turn. Party leaders keep their card art.
- **Parties:** every member carries their real party (Labor, Liberal, Nationals, Greens, One Nation, Katter's Australian, Centre Alliance, Community Strong, Independent) from Wikipedia's list of members, 2025–2028, in `service.ts`. Map tints, ticket logos, card colours and crests all follow it. Farrer shows David Farley's 2026 by-election (AEC final count).
- **Rarity by years in Parliament:** Common first term (0–3), Bronze 4–8, Silver 9–14, Gold 15–20, Holo rare 21–29, Prism 30+. Members count House terms; leader cards count any Australian parliament. Cards say “Elected 1996” and carry a gold star per decade. Vault Legends keep their own grade.
- **Party leaders** are limited to the candidate's own party.
- **Pickers** show the current choice and four more faces; a “+N” tile opens a grid of every candidate or leader, with names and locks.
- **Right, the race:** a cream dossier clipped to the table with the 2028 forecast after preferences, a two-colour meter, difficulty from your side of the seat, rival, office, areas, the mini area map with the office pin, the 2025 result, starting conditions as a segmented control, and Start (or Resume, or View result).
- **Lead a party:** Labor and Coalition tickets, the leader’s card, the House split now, and the same Start.
- **Phones:** the three columns become three swipe steps (Seat, Cards, Race) with step pills at the top and a dock at the bottom showing “Marles · Corio · Albanese”, the difficulty and Next or Start.
- **Motion:** columns rise in, tickets slide in one after another, the chosen ticket gets a gold shine, the map eases to the seat, cards deal in with a little overshoot when the seat or leader changes, figures count to their new values, area shapes and names draw in and the office pin drops, the not-ready stamp thumps down, Start breathes gently, and on Start the cards lift away as the side panels slide off. All of it follows the motion setting.

## 8. Risks

| Risk | Answer |
| --- | --- |
| 150 seats of map data make the game heavy | One seat's files load only when it is chosen. The page itself loads the light national map |
| Some seats are not fun: very safe, or one big area | Difficulty label from the margin. Seats with too few places are merged into fewer, larger areas. Hold back any seat that fails the checks |
| Crossbench rules are new | Ship them last (wave 3), with the campaign manager card kept simple |
| Real people on cards | Parliamentary portraits with credits, as now. Traits stay about campaign style, never private life |
| Two saves disagree about the collection | The classic save is the source of truth for cards, tokens and Dust. The beta only reads it, and writes back only through the Store |

## 9. Questions for the next draft

- Should senators be playable later, in a state-wide Senate campaign? Not in this plan.
- Should national-role players also choose a home-base city here, as M5 suggests? Probably, as one more line in the race panel.

### P4.1 · Shared collection

The Campaign ’28 heading opens My Collection. Read the original permanent wallet, honours, classic Hall of Fame and beta career in place. Classic owns its saved balances. The beta uses the same starter and retroactive Dust calculation without writing a second copy. Backups include those four records plus beta pack editions and favourites, excluding active runs. Restore is for an empty browser profile only. Existing ownership carries over to the newly adapted leaders.


### P4.2 · Interactive trading cards

Open a card from Build or select an edition in My Collection or the Binder. Tap or click either face to turn it over. Enter and Space work on the focused card. There is no separate flip control. Swipe or use the arrows to inspect adjacent cards, and press Escape to return. Vertical movement scrolls long backs if needed. The classic frame, foil, flip and glare styles come from campaign.css through the Vite extractor, locked to Classic’s canonical 340 × 475 px proportions and scaled uniformly on smaller viewports. The viewer adapts the original pointer geometry for touch and respects reduced motion.

Card fronts show active campaign traits and everyday party names. Card backs replace Classic rules with an Electorate Profile for candidates (AEC 2025/2026 two-candidate result, electorate office hub, AEC regional class and Census community profile) or a Political Profile for leaders and Vault Legends (parliamentary office, electorate or Senate state, running-mate ticket and two public political character traits), followed by Card Mastery, Campaign Traits, Your Collection and portrait credit. Run `python3 collection-browser.py 4917` and `python3 collection-restore-browser.py 4917` against a build served from the repository root.


### P4.3 · Binder and pack access

Choose Binder on the main menu or open Campaign ’28, then Card Binder in setup. Balances opens the collection summary and backup tools. Expand Card Mastery to read the scoring rules. Search the 266 editions by name, seat or number. Filter by role, collection status, pack group and rarity. Stars save favourites including missing cards. Inspections follow the filtered list. Locked tickets stay visible and identify required packs. Test with `python3 binder-browser.py 4917` on a clean profile.

Keep reading the legacy `packsKey` list. New openings store editions in the shared wallet so purchases need just one write. Preserve real Classic pulls and Vault records, excluding Classic starter markers (value 1 on the five incumbent IDs). Classic saves do not retain a complete acquisition history. Imported wins and career results never independently unlock an edition. Never write beta starters into Classic. The standard campaign retains its original career rules.

### P4.4 · Campaign rewards

| Result | Pack Tokens | Dust | Fresh campaigns to 1,000 Dust |
| --- | ---: | ---: | ---: |
| Finish only | 2 | 60 | 17 |
| Win only | 2 | 100 | 10 |
| Meet national goal without a majority | 4 | 110 | 10 |
| Win and meet goal | 4 | 150 | 7 |

Count a local win or a national majority as a win. For a seat with a displayed margin goal, use that goal for the bonus. Else use retention. For national campaigns use the scenario seat target. These figures exclude all other income. Repeat Corio or Labor on new seeds for the same rates. The single Classic wallet stores bonusPacks, Dust and a receipt keyed by mode, seat or party, scenario and seed in one write. Browser locks serialise beta claims where supported. A failed write can be retried. A backup contains receipts, excluding active runs. Developer shortcuts and Replay Seed are practice. A normal election-night fast-forward remains eligible.

**Model for P4.5 and P4.6.** Run `node --experimental-strip-types collection-balance.mjs`. For each group, simulate 500 independent starter profiles opening five packs of that group, including purchases after completion to expose duplicate risk. All 4,000 first candidate packs gave a ready second seat using the starter leader or a manager. The initial token covers that pack with zero campaigns. A player with zero tokens needs one completed campaign, even after losing. A leadership pack from zero takes one finish.

| Candidate packs | Duplicate share | Leadership packs | Duplicate share |
| --- | ---: | --- | ---: |
| NSW | 8.5% | ALP | 14.1% |
| VIC | 11.5% | LIB | 13.6% |
| QLD | 12.5% | NAT | 23.8% |
| WA | 22.5% | GRN | 29.9% |
| SA | 36.0% | ONP | 66.7% |
| TAS | 34.0% | IND | 53.3% |
| ACT | 15.2% | | |
| NT | 22.3% | | |

### P4.5 · Opening and completion time

Open the Campaign ’28 wallet and choose one of eight candidate or six leadership packs. The store shows missing counts. Complete pools cannot be purchased. The classic stylesheet supplies the foil, tear, deal, reveal and rarity effects. A cancelled preview costs nothing. On tear, write the token debit, ownership, Dust, serial and pending reveal together. The original wallet's opened counter counts tokens spent. Beta openings have a separate serial. Finish Later or reload resumes the same draw. Acknowledging the reveal clears only its pending record. The binder inspector remains available on revealed cards.

Beta income is doubled from P4.4. The starter token, prior balances, Classic rewards and prices stay unchanged. Each regular pack awards 40 Dust plus 50 for Common or unnumbered duplicates, 80 for Bronze, 120 for Silver, 200 for Gold and 360 for Holo Rare or Prism. Use `python3 packs-browser.py 4917` and `node --experimental-strip-types collection-balance.mjs`.

**Collection projection.** Across 1,000 seeded collections starting with Marles, Albanese and one token, open only incomplete pools. Start with NT, ACT and Tasmania to make use of the cross-state slots. Then finish the other state and leadership pools. Reserve all Dust for 18 Vault packs at 1,000 each. Exclude other rewards, foil spending and practice. Approximate 10th, 50th and 90th percentiles for campaigns to collect 266 editions follow.

| Results | 10th | Median | 90th |
| --- | ---: | ---: | ---: |
| Meet every goal | 45 | 46 | 48 |
| Alternate a goal win with a loss missing the goal | 59 | 61 | 63 |
| Miss every goal | 89 | 92 | 95 |

Median regular purchases total 132 packs, 183 earned tokens after the starter token and 24,020 Dust from seals and duplicates alone. P4.8 makes all 266 editions collectible. Rerunning the simulation produced the same medians. Actual progress depends on pack order, results and other Dust spending.


### P4.6 · Pack Store

From Campaign ’28, open the Pack Store in My Collection or the binder. The felt shelf displays eight candidate packs, six leadership packs and six Vault packs. On narrow screens swipe the shelf horizontally. Each pack shows its missing count and the preview lists playable missing cards first, followed by other missing and owned editions. Inspecting or cancelling costs nothing. The ticket count covers the named pool only. Extra interstate slots are identified separately. It is a count of possible tickets, not a promise to draw them.

Candidate previews check the leader or campaign manager for that seat. Leadership previews require the matching candidate for local play, except that the two national leaders can head straight to their national campaign setup. Show a missing partner requirement before spending. Completed packs are unavailable and suggest an incomplete group with the most playable missing cards in the same category. Vault groups use the separate Dust rules below.

After revealing all three cards, Build with a newly playable politician selects a compatible ticket on the Cards step. The player reviews the ticket and starts or resumes explicitly. Keep this path on the existing wallet transaction. Run `python3 store-browser.py 4917`, `python3 packs-browser.py 4917` and `npm test`. New leader adaptations in P4.7 should update the catalogue, Build and collection/store.ts together.

### P4.7 · Local leadership

The 64 new profiles in `leaderProfiles.ts` cover 27 Liberal, 15 Nationals, 11 Greens, seven independent and four One Nation cards. Keep `originalLeaders` stable for the standard game and sitting member portraits. Use the shared effect predicates and descriptions from `memberEffects.ts`. Preserve original numbers, pack assignments, artwork and Classic wording. Only the beta effects score.

Use `localLeaders` for Build, playable draws and Store suggestions. An owned compatible alternative works even without the default. Keep the independent campaign manager free. Never infer a national unlock from local compatibility. Run `node --experimental-strip-types --test leaderProfiles.test.mjs` and `python3 local-leaders-browser.py 4917` alongside the collection checks. See [measured balance](BALANCE-B2.md#p47--local-leadership).

### P4.8 · Vault packs

Use Classic’s vaultPackStatus and applyVaultPack with the catalogue’s original IDs and Nationals subdivision. Labor has five Legends, Liberal five, Nationals four and Greens one. Collect all 15 to open KAP, then obtain Katter to open both Democrats. Each tear spends 1,000 Dust, so all 18 cost 18,000 Dust from empty. Preserve Pack Tokens, regular pack counters and prior timestamps. Save the Classic ownership record, beta edition, purchase count, Dust balance and single-card receipt together. A restored receipt is already paid.

Build with a Legend prefers an owned same-party candidate. Otherwise use the Legend in both local roles, using the existing guest rule in Corio for a party without a matching seat. The player reviews the ticket before launch. Vault Legends carry their everyday party name on the front and a historical Political Profile on the reverse.

Run `node --test vault-packs.test.mjs` and `python3 vault-browser.py 4917`. The tests cover six pools, gating, duplicate prevention, backups, rejected writes, recovery and a local ticket after a single-card reveal. Repeat regular pack and Store checks alongside these tests.

### P4.9 · Card mastery

The beta reward transaction writes runs, wins and targets met to betaMastery in the shared wallet, keyed by complete edition ID. Award one point per count. Derive stars at 1, 3, 6, 10 and 15 total points. Keep counting after the fifth star. A qualifying local result credits each owned edition on the ticket once. The free manager has no edition. National results credit the leader alone. A single Vault card in both slots earns one record. Two editions of one politician have independent records.

Keep the existing campaign receipt key, wallet lock and one-write retry behaviour. Practice, replay and old paid campaigns earn no additional progress. Earlier payouts did not store the editions, so there is no backfill. Collection backup and restore include career counters. Check with `node --test profile.test.mjs`, `python3 rewards-browser.py 4917` and `python3 mastery-browser.py 4917`. Preserve ownership, rarity, prices, payouts and election calculations.
