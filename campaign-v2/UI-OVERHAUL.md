# Campaign ’28 · Interface design brief

[Design brief, balance plan and AI handoff](DESIGN-BRIEF.md) · [Campaign V2 roadmap](ROADMAP.md) · Current progress and delivery order for all stages.

**Current rules are in [section 2D of the design brief](DESIGN-BRIEF.md#2d-house-style).** This page keeps the earlier proposal for reference.

Design proposal for the local and national campaigns after Stage 4.1. The first prototype should establish layout, language, movement and input behaviour. Leave the period, palette, decorative framing, textures and sound identity for a separate art direction pass.

**[Open the single-turn wireframe](board-study.html)** from a served copy of this folder, or download the HTML and open it offline. Inspect a map pin, then choose Use this stop. Try the Crew swap in section 5, pin a spare and open the sample dispatch. Reset restores the initial hand. This isolated layout study has illustrative margins, a fixed regional map and no save access. The proposed alternative desktop layout, compact row tabs, camera controls and full scoring animation remain design work.

### Card overhaul · Proposed C1–C5

Follow [section 2A of the design brief](DESIGN-BRIEF.md) for the current face example, scope labels, stamina, one-tap Pin, finite piles and stronger campaign rarities. Use “Pin for tomorrow” consistently in place of the earlier Keep label. Show the actual fresh count after Crew limits. Keep politician ownership separate.

### Phase D update and Phase E priorities

The beta now supports multi-card comparison, reduced Crew draws, a shared decision slot and occasional dilemmas. Keep the map and plan visible through these choices. In balance tests, track when a player could actually afford a special action. Test whether players can explain what unlocks it, why a hold reduces the draw and what they give up by spending 20 points. Show the threshold, price and resulting value together before adding more buttons.

For Phase E, prototype one illustrated question for each national role. Use an image with credit, a short prompt, distinct answers and a consequence summary linked to affected races. The proposed turn-four debate replaces the daily question. Preserve keyboard focus and pending answers through reload. Test at 320, 375 and 1280 pixels with reduced motion enabled. The findings below describe the earlier interface.

## 1 · The central decision

**Keep the map and all nine choices together on desktop. Put the hand in a sliding sheet over the same map on phones.** Let the player point at a place, try a plan, compare the consequences and commit. A turn should feel like deciding where the campaign goes tomorrow.

One sentence should describe the board at any moment. *I need one seat. The opposition is in Dickson. I can meet them there, or spend the afternoon protecting Brisbane.*

Every visible item earns its place by answering one of five questions.

| Question | Always visible | One interaction away |
| --- | --- | --- |
| Am I winning? | Seat tally and gap to 76, or personal seat margin | Full House, vote history and scenarios |
| What matters today? | Turn, date, issue, rival stop, any binding promise | Opponent history, calendar and issue details |
| Where can I make a difference? | Map, three numbered stops and current target | Sortable races, booth data and electoral history |
| What can I afford? | Current hand, remaining stamina and funds or power | Full card text, leader traits and formula |
| What happens if I commit? | Cost, upside, downside, risk, next-turn effects | Itemised calculation and possible alternatives |

### Findings from the original Stage 4.1 review

- At 1280 pixels the national board gives a large share of its map column to the leader portrait, explanatory text and controls. The map itself is 340 pixels high. The hand grows vertically independently of the map. On a 375 pixel phone the map follows the entire hand. A player comparing a venue to its electorate has to remember one while scrolling to the other.
- The current list combines seat search, ranking, targeting and venue assignment. Looking at a seat can immediately change the plan. Local play also uses map pins to select cards, so a shared distinction between inspecting and playing is essential.
- National cards expose reach, funds, risk, pitch, travel and stamina at different points. A player can see that a play is expensive without seeing which choice caused it. The numerical risk appears late, and the quantity before a risk percentage can be mistaken for a guaranteed gain.
- The House summary, wire, role strip, headline and end-turn panel compete for attention. The local dispatch has a richer reveal than the national report. Preserve the detailed calculations in both, with one common results hierarchy.
- Preserve the deliberate parts of the current game. A two-minute strategic decision is fine. Two minutes spent hunting for a seat, changing a crew card or dismissing panels is a failure.

## 2 · What to borrow

These are design interpretations of familiar game mechanics. Build original controls and artwork around the Australian campaign.

| Reference | Specific lesson | Translation to this game | Where to stop |
| --- | --- | --- | --- |
| **Hearts of Iron IV** | Geography anchors decisions while time, resources and contextual orders remain accessible. Map modes change what the same territory means. | Put the turn clock and scarce resources in one rail. Selecting a division opens a compact inspector. Switching from forecast to opportunities keeps the camera, selection and hand. | Avoid banks of small icons and nested management screens. Campaign time advances only on commitment. |
| **Suzerain** | A decision has a speaker, a political situation, a line the player can say and consequences that may return later. | A press question interrupts the board with one image, a concise prompt and a few complete responses. Carry promises back onto the board with deadlines. Reference the original quote when a promise comes due. | Reserve long text for genuinely important decisions. Do not require a cabinet conversation for routine card play. |
| **The Campaign Trail** | The link between an answer, where a candidate visits and the electoral map makes replay interesting. Adviser feedback gives decisions a political meaning. | Keep the map visible around questions. Show affected states or seat types, then highlight the changed races. A single adviser line explains one decisive cause and links to the figures. | Avoid an opaque verdict. Local, state and national changes need separate labels. |
| **The Political Machine** | Physical location and finite campaign capacity make targeting a choice. | Draw the journey from the last stop. Show interstate cost directly on the route and remove it when drivers are selected. Mark repeated visits and the rival's route separately. | No mandatory movement animation or repeated clicks along a route. One destination is enough. |
| **Democracy 4** | Following a cause to its effects makes a complex simulation understandable. | Inspect any total to see its inputs. Point at a bonus to highlight the cards and trait that produced it. Point at a card to highlight the affected forecast fields. | Reveal one causal chain at a time. Avoid a permanent web of lines. |
| **Victoria 3** | Contextual information can lead to deeper detail while the world remains in place. | A short definition of two-party preferred can lead to a preference count and an electorate breakdown. Back returns through that exact path. | Limit depth to one inspector and one detail view. No nested hover dependency. |
| **Slay the Spire** | Enemy intent, legible energy costs and a hand that can be read at a glance make a turn a solvable problem. | Announce the rival's intended move before planning. Keep stamina in the same corner on every card. Show compatible plays with the real combo and discount. | Reveal the intended stop and action only. The hidden roll and final headline remain uncertain. |
| **Balatro** | Ordered scoring lets players see why an apparently ordinary hand worked. | Resolve three cards, then combo, named politician trait, risk and electoral movement. Use the numbers from the simulation. Offer instant resolution and replay. | Only animate meaningful contributions. No long procession of zeroes, repeated fanfares or mandatory waiting. |

## 3 · Screen structure

### Entry and setup

1. **Continue** goes directly to the most recent campaign, including a pending dispatch or question. Display role, politician, turn, scenario and goal. **New campaign** and **Other campaigns** are separate. Preserve the electorate explorer and classic modes as secondary destinations.
2. **Choose a role.** Candidate shows a home electorate and the goal of winning it. Prime Minister and Opposition Leader show their party totals and the 76-seat goal. Do not offer leadership challenges until the party room exists.
3. **Choose the scenario and politician together.** Changing the baseline updates starting seat counts, personal margin and gap to a majority immediately. Mark these as fictional scenarios. Show the exact starting date. Explain the effect of changing a scenario before starting a separate save.
4. **Reuse the existing trading cards.** Show the original portrait, identity, strength and liability. Candidate and leader effects have distinct labelled zones. A locked choice explains how to unlock it. Show the current member or party leader first. Keep politician collection rarity separate from the power of campaign draws. A future binder opens on the same card ID.
5. One primary action starts the campaign. If that slot has a run, offer Resume and a separate replace action. Never hide an existing save behind an ambiguous Start button.

### Desktop · reference size 1440 × 900

~~~text
┌──────────────────────────────────────────────────────────────────────────────┐
│ ‹ Campaign    8 / 20   8 Apr    Labor 75 / 76    Stamina 10   Funds 6   ☰    │
├──────────────────────────────────────────────────────────────────────────────┤
│ Rental assistance             Rival · Dickson / Town hall       Calendar  › │
├──────────────────────────────────────────────┬───────────────────────────────┤
│ Forecast   Close races   Movement    Search  │ YOUR HAND          2 kept     │
│                                              │ Venue                         │
│                 AUSTRALIA                    │ [1 Dickson][2 Ryan ][3 Moreton]│
│                                              │ Diary                         │
│       numbered stops + rival + route         │ [Forum   ][Radio  ][Letters  ]│
│                                              │ Crew                          │
│   +                                          │ [Drivers ][Press  ][Research ]│
│   −      ┌───────────────────────────────┐    │                               │
│   Home   │ Dickson  COA +0.18  Inspect › │    │ Combo and trait explanation   │
│          └───────────────────────────────┘    │                               │
├──────────────────────────────────────────────┴───────────────────────────────┤
│ Dickson · Forum · Drivers     2 stamina left     Success / Backfire   End turn│
└──────────────────────────────────────────────────────────────────────────────┘
~~~

- Use one viewport-height board. At 1440 pixels allow about 56 px for the status rail, 40 for today's issue and 88 for the plan. Give the hand 460–540 px and the map the rest. Keep a 12–16 px gutter. The map should command approximately 60% of the working space.
- Keep three rows of three full cards. The default face should fit in roughly 140 × 144 px. Reserve space for the effect line and Keep control so selections never change row height. A selected card rises inside its allotted space.
- At 1280 × 720 reduce vertical spacing, move explanations to the inspector and shorten the issue line. Keep the nine choices, costs and End turn visible. Below the viable width or height, switch to the compact layout rather than shrinking the type further.
- The seat inspector docks within the map edge. It can replace the race list, but cannot cover the hand or selected marker. The map pans the minimum distance necessary. House, journal and calendar use the same secondary panel slot.
- The portrait belongs in a small identity chip on the status rail. Selecting it opens the full trading card. When a trait triggers, briefly illuminate the portrait and name the trait in the plan.

### Phone · reference size 390 × 844

~~~text
┌────────────────────────────────┐
│ 8/20   Labor 75/76   10 ⚡  6 $ │
│ Rental aid    Rival · Dickson ›│
│                                │
│    MAP    ①  ②  ③       Search │
│  Dickson · COA +0.18     View  │
├────────────────────────────────┤
│ Map       Hand       Plan      │
│ Venue   [Dickson][Ryan][Other] │
│ Diary   [Forum][Radio][Mail]   │
│ Crew    [Drivers][TV][Desk]    │
├────────────────────────────────┤
│ 2 left   12% backfire   Details│
│          End turn →            │
└────────────────────────────────┘
~~~

The diagram shows relationships. Put row headings above cards on narrow devices.

- **Map** expands the map and collapses the hand to the three current choices. **Hand** exposes all nine compact faces with a live map strip above. **Plan** shows risk, costs, tomorrow and reasons. These views share one selection state.
- Provide tap targets for all three positions of the sheet. Optional dragging snaps to the same positions. A map pan never drags the sheet. The system Back action closes the deepest panel first.
- At 320 × 568 use one expanded row of three with labelled Venue, Diary and Crew tabs. The two collapsed rows retain chosen names and costs. Never require horizontal scrolling to compare the three alternatives.
- Keep End turn above the safe area. When the keyboard opens for search, hide the commit action until search closes. Maintain 44 px targets where possible, at least 16 px body text for extended reading and a named alternative to every symbol.
- At 200% zoom or with larger text, allow vertical scrolling in the hand. Preserve the plan and active row. Do not truncate the name that distinguishes two politicians or electorates.

## 4 · Map as a decision surface

### Zoom and layers

| Scale | Visible information | Selection |
| --- | --- | --- |
| Australia | Projected winners, state outlines, route, rival and numbered venues. Provide metro insets or grouped clusters for tiny divisions. | Select a region to reveal seats or find any seat by name. |
| State or metro | Division labels where they fit, closest margins, gains and losses in the chosen layer | Inspect a seat, compare it with another, or assign a stop. |
| Electorate | Boundary, suburbs where licensed data exists, venues, rival and home marker | Focus a venue or reveal historical booths. |
| Booth | Named voting place, historical votes and final pair, data year and source | Inspect history. Only genuinely playable venues offer Play. |

Default to **Forecast**. **Close races** ranks seats within reach for the selected party, distinguishing defence from attack and explicitly identifying third-party contests. **Movement** compares the last two committed forecasts. **Route** shows recent visits, the proposed trip and repeat penalties. Only one analytical layer is active. Locations and pins persist across layers.

Local mode starts in the home seat. National mode starts with Australia and metro navigation. Store camera position, zoom, active layer and selection per mode. Opening a journal, changing a crew card or answering a question must not reset the camera. Provide Australia, Home seat, Rival and Back to selection controls.

**Separate inspect, assign and commit.** A first click or tap previews a seat. A labelled Use this stop action binds it to a venue. Only End turn spends resources. For a seat already in the hand, reveal its matching card. For a new seat, outline the exact free slot and show its current name, replacement, travel change and repeat penalty before assignment. Never silently replace the rival or a carried card. If the free venue is pinned for tomorrow, offer Release and reroute or Cancel. Undo restores the previous venue, card choices, pins and camera.

At national zoom use a small ranked list for seats too small to select accurately. Search accepts seat names, state abbreviations and known historical aliases. Display leading party, runner-up, margin, last movement and travel cost in the results. Include a button to jump straight to the rival. Sort only when a turn resolves or the user changes the sort.

**Honesty about the data.** The existing game counts divisions. Its booth figures are historical AEC results. Label them “2025 booth results” and keep simulated 2028 division forecasts distinct. Do not invent live booth-level polling. A crossbench final pair must show both actual contenders. A major-party two-party estimate belongs in its own labelled field.

## 5 · Cards as the main controls

### Two kinds of card

**Politicians** are persistent identities. A full trading card is appropriate at setup, in the binder and when inspecting an ability. On the board show a compact portrait, role and effect state. A future leadership transfer swaps the leader effect once and retains the candidate's home effect. Make active, inactive and locked abilities explicit.

**Campaign cards** are repeat decisions. Spend the face area on comparison. Use the same order for every card. The following sample is schematic.

~~~text
┌────────────────────┐
│ 4 stamina    LOCAL │
│ Community forum    │
│ 18 reach           │
│ Town hall · 2 funds│
│ ★ Packed hall      │
├────────────────────┤
│ Keep for tomorrow  │
└────────────────────┘
~~~

- **Venue** shows the actual seat or polling place, state, venue type, interstate surcharge and rival or carried status. The map number, list number and card number always match.
- **Diary** shows the campaign action, stamina and actual funds required. If funds downgrade an ad blitz to a town hall, show that on the face before selection. In local mode show hearing eligibility and commitments instead.
- **Crew** expresses the condition and payoff. For example, “Drivers · save 1 travel stamina” when interstate and “No travel saving on this route” when staying in state. Describe changes to risk in percentage points.
- Prefer a consistent name, two statistics and one special effect. A separate accessible information control opens full wording, the original artwork if relevant, activation conditions and an example. The short face must still support a confident choice.

### State rules

| State | What the player sees | What happens on interaction |
| --- | --- | --- |
| Available | Standard face and cost | Play in its row |
| Preview | Outline and a temporary difference in the plan | Leaving preview restores the committed selection |
| Playing | Check mark, raised edge, matching map marker | A different card swaps instantly. Selecting again clears that row. |
| Compatible | Named combo with actual bonus and discount | Show which selected cards complete the match |
| Kept for tomorrow | Pin and “Next” label in the dedicated footer | Release for free. Playing this card releases its pin. |
| Carried into today | “Use today” label and no Keep action | Play it or let it expire. It stays through eligible redraws. |
| Over budget | Visible cost and exact shortfall | Allow a tentative swap. Disable commitment and suggest a legal replacement. |
| Locked | Plain-language reason | Reveal the condition or alternative. Do not make a locked item look selectable. |

Up to nine choices appear each turn, reduced by low Unity. Each pin preserves one physical slot for the next deal. Show “2 kept · 7 new tomorrow” beside the plan. One optional pin per row, never on a played, carried or rival card. Carrying a venue preserves its location and identity. If the rival arrives there, show one contested venue with both markers and one risk charge. Explain recovery exclusions on turn 19 and remove tomorrow's controls on turn 20.

### Comparing plays

- On pointer hover or keyboard focus, preview the **change** relative to the selected card, including lost combos, travel, stamina, expected funds and risk. Use a stable comparison area. On touch, a tap selects immediately and Undo reverses the swap. Offer Compare from the details panel.
- With an incomplete hand, show known costs and a range only when it can be derived from legal remaining combinations. If two cards can produce several combos, label them “Possible”. Charge only the combo actually awarded by the engine.
- A completion is affordable only after travel, discounts and role effects. Evaluate up to 27 complete plans with the real scoring functions. If over budget, offer a single concrete option such as “Swap Press delegation for Drivers to save 4 stamina” when its actual calculated difference is four.
- Keep the plan visible during exploration. A useful hierarchy is **destination → chosen actions → stamina and funds remaining → upside and risk → tomorrow**. Put raw reach and pitch formulae under “How this works”. Present outcomes as scenarios, not a single guaranteed change or invented probability of government.
- A nomination of “Best card” would undermine play. Highlight trade-offs and genuine synergies. Leave the choice between preserving stamina, defending a seat and chasing the national headline to the player.

### Worked example using Stage 4.1 rules

A Labor leader starts in NSW with 10 stamina and 8 funds, considering a first visit to a Queensland town hall before early voting. The diary is Community forum. Compare two crew choices.

| Preview | Press delegation | Volunteer drivers |
| --- | ---: | ---: |
| Venue + diary + crew | 3 + 4 + 4 | 3 + 4 + 1 |
| Packed hall discount | −1 | −1 |
| Interstate trip | +1 | 0 |
| Total stamina | 11 · short by 1 | 7 · 3 left |
| Reach including +9 combo | 55 | 42 |
| Funds spent | 2 | 2 |
| Backfire risk | 6% | 14% |
| Tomorrow's stamina | 10 | 11 |

The proposed interface highlights the unaffordable press option, shows the travel line disappearing when Drivers is selected and explains the extra eight percentage points of risk. The lower-reach choice becomes legal and helps tomorrow. It should take one tap to make that trade.

## 6 · Motion and feedback

Use motion to establish where a card came from, what changed and why it mattered. Resolve inputs immediately. Visual effects may finish after the next interaction begins. The following are starting targets for playtesting.

| Interaction | Target time | Choreography |
| --- | ---: | --- |
| Press | 60–90 ms | Small compression or border response on pointer down, keyboard activation or touch |
| Select or swap | 120–160 ms | Raise the new face 3–5 px, settle the old one and update the plan in place |
| Keep | 140 ms | Pin lands once. Tomorrow's draw count changes at the same instant. |
| Initial deal | 380–520 ms total | Reveal by row, 25–35 ms between fresh cards. Carried cards stay still. Every card accepts input immediately. |
| Combo | 180–240 ms | Briefly illuminate the contributing edges, then leave a persistent named bonus |
| Map focus | 220–320 ms | Short pan for a nearby target. For long jumps use a quick crossfade and destination marker. |
| Inspector | 150–200 ms | Enter from the edge nearest the selected content. Preserve focus and camera. |
| Commit | 180–240 ms | Chosen three settle into the dispatch header. Suppress duplicate submission immediately. |
| Standard dispatch | 1.2–1.8 s | Reveal card subtotal, modifiers, risk result and seat count. Keep the headline and Continue available throughout. |
| Major milestone | Up to 650 ms extra | Emphasise a majority crossing, lead change or exceptional combo once. No second blocking modal. |

**Example timeline.** At 0 ms show the three committed cards. At 200 ms show base reach. At 420 ms combine the pair and active leader trait. At 700 ms reveal backfire or success. At 950 ms move the seat margin and national vote. At 1,250 ms mark flipped seats and settle the House tally. Reveal the next action immediately if skipped.

- Animate transforms and opacity. Reserve card dimensions and numerical widths. Avoid moving neighbouring cards when a label appears. A brief route stroke or pin pulse is enough to connect map and hand.
- Standard, Fast and Instant apply to the whole board. Reduced motion defaults to Instant with static labels. Sound has a separate persistent toggle. Optional cues should distinguish deal, pin, combo and final count. Never require sound to understand an outcome.
- A changed selection cancels stale highlights and any previous pan. One active camera transition at most. Never replay effects on refresh, journal close or incidental render. Rapidly selecting three cards should leave the third selected with no queue.
- Use a single committed result for animations, skip, reload and archive. Reveal it progressively. Never calculate a second outcome to drive an effect.

## 7 · Dispatch, questions and election night

**One end-of-turn screen.** The header answers “Did that work?” The next line names the decisive cause. Put the player's local margin or gap to 76 first, then national vote and changes of seat. Show both the seats gained and the seats lost even when the net figure is zero. Let each changed seat focus the report map. Keep the arithmetic and opponent's spend in expandable sections.

For a candidate, separate the personal result from national news. A good day in the seat can coexist with a poor national day. For a leader, split effects into the visit, the national pitch and regional bonus. If both leaders visited the same seat, show both contributions. Avoid implying a single visit caused every national flip.

**Questions.** Once Stage 4.2 is available, the dispatch footer points to the press question. Keep the turn number and prior outcome visible. Reuse licensed event photography with original credits, one named speaker, one clear dilemma and two to four legible responses. Distinguish PM duties, opposition responses and candidate questions. Preview known trade-offs without revealing hidden rolls. A decision updates the same report with its consequence and any obligation. Save before and after answering so refresh cannot double-score it.

**Debate.** Stage 4.3 should use a single debate screen with four numbered segments, one answer per segment and a persistent comparison of the two leaders. Carry earlier commitments into later questions. Finish with one consolidated report and a link to each answer. Avoid four normal turn transitions.

**Election night.** Freeze the player's final plan. Switch the same map to returns, with 76 as the stable threshold. Distinguish projections from results. If only a final count exists, label the sequence a replay of simulated results. A hung House must read “No majority” until a supported negotiation mechanic determines government. Report the leader's own seat separately.

**Journal.** A single chronological list links the hand, trait activation, risk event, question, promise, flipped seats and closing tally. Opening a past report is read-only. Back restores the current hand, pins, scroll, focused control and map view.

## 8 · Implementation sequence and acceptance gates

| Checkpoint | Deliverable | Gate before proceeding |
| --- | --- | --- |
| UI-0 | Capture seeded local and national sessions, screenshots, taps and scroll distance. Include a tight seat, repeat visit, carry, hostile stop, low stamina and a hung House. | The same orders replay to the same hands, risks and results. |
| UI-1 | A low-detail board with a fixed status rail, map, nine cards and plan. Test the proposed layout against a full-width map with a bottom hand. | At 1280 × 720 the player can see the map and nine choices and commit without page scrolling. A phone user can return to a selected stop without losing a card. |
| UI-2 | Shared map inspector, linked pins, race search, layers, route preview, explicit assignment and undo. | Inspecting any seat changes no orders, costs or pins. All 150 seats are reachable without precise map tapping. |
| UI-3 | Shared card components, partial-plan comparisons, legal swaps, active traits, expiry and next-turn feedback. | All previews match the engine. No valid plan becomes inaccessible. Every play and keep works by keyboard and touch. |
| UI-4 | Common dispatch, interruptible animation timeline, journal and motion settings. | Skip, Fast, Instant, refresh and archive produce identical totals. No lost inputs or duplicate orders. |
| UI-5 | Connect event and debate screens as the content stages arrive. Polish mobile behaviour and accessibility. | Full candidate, PM and opposition campaigns finish on desktop and phone. Back, reload and resizing never erase a pending decision. |

### Engineering boundaries

- Keep the browser build. React and Leaflet already handle the map and cards. Start with layout and state changes. Consider simplified geometry by zoom, vector tiles or a different renderer only if measured pan and zoom performance demands it.
- Retain the existing simulation in hand.ts, tour.ts, leadership.ts, national.ts and house.ts. Provide one read-only plan preview per mode. Use the same function to validate commitment. No duplicated pricing or risk formulae in JSX.
- Split UI state into committed campaign, tentative plan, viewed seat and camera, and transient effects. Persist committed orders and pending decisions. Keep undo limited to the current tentative plan. Treat camera and accessibility settings separately from game state.
- Atlas.tsx should expose inspect, focus and assign as separate operations. Use persistent keyed map layers. Memoise the last committed House forecast. Hovering a card must not replay 20 turns or rebuild 150 boundaries.
- Share card face, pin, resource rail, plan summary and dispatch components between Table.tsx and Federal.tsx. Preserve local promises, power and branch hooks. Keep national funds, travel and majority separate. Introduce behind a preview switch and push each tested checkpoint separately.
- Use the existing browser suites as a baseline. Add a deterministic set of scenarios for 320 × 568, 390 × 844, 768 × 1024, 1280 × 720 and 1440 × 900. Test touch, keyboard, screen readers, reduced motion, zoom and slower hardware. Announce a single settled result in a live region and return focus to the triggering control.

### How to decide whether it works

Start with five first-time players and five returning players. Treat the following as prototype targets, not measurements. Record confusion and time spent navigating separately from time spent thinking.

1. At least four of five newcomers identify their objective, current margin or gap and the rival's destination within ten seconds.
2. At least four of five can redirect a venue, save a card and explain the smaller draw without a walkthrough.
3. Everyone can recover from the over-budget example and identify what made it legal. Record whether they also noticed the risk increase.
4. Compare time and taps to inspect three seats, return to the first, change crew and commit. Aim for 30% less navigation time than the current build, with zero accidental commitments.
5. After a dispatch, ask which seat moved, why it moved and what happens tomorrow. At least four of five should answer without opening a ledger.
6. Aim for visible input feedback within 100 ms and smooth 60 Hz motion on representative hardware. Profile before making promises about low-end devices. No missing cards, clipped controls, inaccessible actions or blank maps are acceptable.

**Recommended first build.** Prototype one seeded turn from the worked example, including the unaffordable option, the map-to-card link and a skippable result. Test both board layouts before committing to a new theme or expanding the new shell to all 20 turns.
