# Campaign ’28 | Design brief and AI handoff

**[Play the beta](https://electionsimulator2028.au/campaign-build/?effects=1)** · [Setup and rules for coding agents](../AGENTS.md) · [Roadmap](ROADMAP.md)

### Start here if taking over development

Read [AGENTS.md](../AGENTS.md), then "Where things stand" at the top of the [roadmap](ROADMAP.md). Work on `main`. M5, H5 and P4.0–P4.9 are in beta. Next is N1, the first batch of new turn cards. [§2H · Wikipedia on Election Night](#2h-wikipedia-on-election-night) covers the local beta reader.

This is the consolidated brief. The roadmap tracks delivery. Earlier card and interface studies include proposals and historical observations. For implemented behaviour, check the code and tests at the revision you are working on. The balance targets and event flow below are proposals unless explicitly described as shipped.

**Card overhaul** · Section 2A covers face layout, map scope, stamina, pins, deck rules, stronger rarity tiers, feedback and acceptance tests.
**Top bar** · Section 2B covers the bar for identity, score, resources and alerts. In beta.
**Look and motion** · Section 2C records the chosen trading card look, how it moves and what is still open.
**House style** · Section 2D is the rulebook for colour, type, cards, wording, icons, buttons and movement. Read it before adding any screen.
**Between-turn events** · Section 2E covers the broadsheet newspaper now in beta, and the options it was chosen from.
**Campaign screen** · Section 2F covers the full map, the hand over it, the fixed card zones and the news ticker. It replaces the older layouts in sections 2A and 2B.

## 1. What the player should experience

Win an Australian election by choosing where to go, what to say and who to take. Each turn should offer a credible reason to protect a lead, take a risk or invest in the people who make a future play possible. A returning player should find that yesterday’s best opening can fail against a different rival, hand or promise deadline.

Keep the browser and the existing React, TypeScript and Leaflet stack. Keep the map in view, the arithmetic legible and the consequences memorable. Defer decorative styling. Borrow the persistent map and Decisions panel from Hearts of Iron IV, the political consequences of promises from Suzerain and the link between answers and geography from The Campaign Trail. Reuse the project’s Australian photography, trading cards and original written material.

| Role | Available in the beta | Longer-term direction |
| --- | --- | --- |
| Local candidate | Defend Dickson, Rankin, Sydney or Grayndler. The home result is distinct from the national count. | Verified real branch meetings, local relationships and more seats. Record party, electorate, source and verification date. Mark missing data explicitly. |
| PM or opposition leader | Lead Labor or the Coalition across 150 seats. A majority requires 76. Report the leader’s own seat separately. | Illustrated questions, debate, election-night count and negotiations for a hung House. |
| Leadership challenger | In beta, [PARTY-ROOM](PARTY-ROOM.md) | Secure individual and faction support, promise posts and face the consequences. On winning leadership, replace the active leader effect. Keep the candidate effect local and apply each once. |

**Beta collection rule.** A new player starts with the Richard Marles candidate edition in Corio and the Anthony Albanese leader edition for Labor. All other politicians require their role-specific pack edition. Local campaigns require both cards unless the team uses a free campaign manager. National campaigns require the leader. Owned Vault Legends can fill compatible roles. Keep previews open, identify required packs and distinguish collecting a politician from drawing a turn card. Wins alone grant no editions.

## 2. The live turn

1. **Read the map.** Check the rival, current margin or gap to 76, promises due and likely travel costs. Inspecting an electorate should leave the chosen plan intact until the player confirms a stop. Preserve deep inspection down to polling places where data exists.
2. **Build a plan.** Over 21 days, play one Venue, one Diary and one Crew card. Always see three Venues, including the rival's. Support or Confidence sets the Diary row and Unity sets the Crew row, from one to three cards each. Open at 3/2/2. Keep up to one eligible spare per row for the next turn. It occupies a slot. Base stamina resets to 10 with explicit carry-over modifiers. Pay attention to risk, combos, travel and next-turn stamina.
3. **Manage the team.** Campaign Unity and Candidate Support are local. Party Unity and Public Confidence are national. Start at 50%, bounded to 1–100%, separate from polling. Each track draws one card at 1–33%, two at 34–66% and three from 67%. A row down to one card always has a recovery action.
4. **Choose one optional decision.** Political Power starts at 40, caps at 100 and normally earns about 10 per subsequent turn. Preserve Undo before commitment. At 75% or above, spend 20 points from the relevant track for a special action. This also uses the decision slot. Local actions replace fresh Crew or Diary cards. National actions cover an interstate stamina shortfall of one or bring in a forum. Protect held cards.
5. **Compare and commit.** Compare single or multiple changes by expected swing, risk or stamina. Show the trade-off before committing. Example — when keeping a return hearing below 90% Support, Packed hall can exchange 9 reach for 10 Support while keeping its stamina discount. Show the actual capped result. The dispatch explains the outcome and links to the journal.
6. **Adapt.** Four optional dilemma windows occur on turns 3–4, 7–8, 11–12 and 15–16. Exhausted volunteers and a leaked proposal create opposing pressures. Passing is free. Seed the timing so reloading cannot reroll a choice. Local press events already exist. Compulsory national questions are still to come.

**Interface standard.** Desktop should keep the map, hand and commitment controls together. On mobile keep the map accessible while switching rows and inspecting a plan. Make draw, hold, play and score distinct, brief animations. Support keyboard use, reduced motion, fast playback, skip and replay. Give each consequential choice a visible upside, downside or opportunity cost. Keep detailed calculations one action away. Never reveal a future random outcome in Compare.

## 2A. Proposed card overhaul | Read, plan, pin and play

**Design goal.** In one glance a player can tell what a card costs, where its effect lands, what it changes and what they give up. In one tap they can play it or save it. The best moment is recognising a combination, seeing it fit the budget and watching the promised payoff reach the right place. C1, C2a, C2b and most of C5 are in beta with photo cards, labelled costs, base reach, conditional effects, mobile row tabs, one-tap pins, one-step Undo, the scaled draw and the new movement. Finite piles, rarity and map previews remain planned.

### C1 · A consistent face for every campaign card

Borrow the prominent cost and playable hand from Hearthstone, the visible scoring sequence and deck inspection from Balatro, and the dependable placement of name, illustration, effect text and rarity on physical Pokémon cards. Use original Australian layouts and campaign artwork. Keep artwork clear of numbers. Give every number a unit.

Example local hand, with sample rarity assignments and all three cards selected. Reach contributes to scoring and is never a guaranteed vote swing.

```text
STAMINA   2 left of 10    •    Spending 8    •    Tomorrow 10
Dickson, QLD     49 reach including Packed hall     Undo

 3 STAMINA               4 STAMINA               2 STAMINA
 VENUE · Common          DIARY · Common          CREW · Common
 Town hall               Community forum         Volunteers
 Dickson · QLD           Dickson · QLD           Dickson · QLD
 +12 reach               +18 reach               +10 reach
 Pairs with forum        Keeps hearing promise   Local outreach
 ✓ Playing               ✓ Playing               ✓ Playing

 Packed hall  +9 reach  •  −1 stamina   (included above)
 Spare Diary card   Morning radio  •  3 stamina   [Pin for tomorrow]
```

- **Top edge** — Large stamina number in the same corner, category and a written rarity with a distinct shape. Show a changed cost with its original value and cause. Assign shared discounts to the combo line once. Keep funds, Political Power and stamina visually distinct.
- **Centre** — Short name, recognisable illustration and a fixed target line. Distinguish the stop from the area affected. A booth can be the stop while the effect applies to the whole electorate. Use labels such as “Seat · Dickson”, “State · QLD”, “Australia”, “Your team” and “Next turn”. If two scopes apply, put each beside its own effect. Before a venue is chosen say “Chosen seat”. Never imply a booth-specific vote change unless the simulation models it.
- **Effect block** — Lead with the signed gain, then the liability and trigger. Example for Marathon rally — “+28 reach · −10 Unity · −2 stamina tomorrow” and “On success +10 Support”. Use the correct role label. Show risk changes in percentage points and total risk in the plan. Reserve the details panel for formulae, flavour and source art. No essential information should require hover.
- **Footer** — One labelled Pin control per eligible spare, separate from the play area. For unavailable cards show the reason in place. Playing, pinned, carried, combo-ready and unaffordable states each have a word or symbol as well as colour. Keep rarity visually quieter than selection and affordability.

### C2a · Plan without losing the map

Keep a sticky stamina readout beside the hand with ten base segments, a numeric remainder, extra stamina when earned, projected next turn and the cost of travel. A plan costing 11 with 10 available reads “1 short” and suggests a legal swap. Show current funds and PP separately. Keep End turn disabled until the trio is valid. Previewing never spends anything.

| Player action | Immediate response |
| --- | --- |
| Point, focus or use Preview | Highlight the affected seat, state or country without moving the camera. Team effects highlight their counter. Compare against the current trio with exact changes in cost, reach, risk and tomorrow’s resources. |
| Choose a card | Replace that row’s choice, update totals and identify the winning or lost combo. Keep the same layout so competing cards stay under the pointer. Undo restores the previous plan and pins. |
| Pin an eligible spare | One tap pins it without playing it. Show “1 pinned · 8 fresh next turn” at full capacity. A second pin in that row moves the pin. Tapping again releases it. Playing it releases the pin with Undo. Show a revised range if an unresolved effect could change Crew capacity. |
| Compare or reroute | Keep the original plan until Apply. Show any pin that would be released, both affected seats for split effects and the next-turn opportunity cost. Never silently consume a held card. |
| Commit | Move the chosen trio into the dispatch. Attribute gains and losses to cards, combo, politician and rival in order, then highlight actual changed races. Let the player replay the breakdown without repeating effects. |

On desktop keep all available choices beside the map. On phones use the plan tray and three upright cards from H1. Use at least 44 × 44 CSS pixel touch targets. Support Tab, Enter or Space, a labelled Pin button, Escape and visible focus. No drag, long press or hover is required.

### C2b · Draw rule for both roles (in beta)

**Start with 3/2/2 — 3 Location, 2 Diary and 2 Crew cards.** Location is the Venue row. Its three choices always include the rival. Read each percentage independently at the start of the turn, after the previous dispatch and any event answer. Both tracks start at 50%. This replaces the earlier Crew-only rule in the beta. The standard game still deals nine cards.

| Opening percentage | Diary slots from Candidate Support or Public Confidence | Crew slots from Campaign Unity or Party Unity |
| --- | ---: | ---: |
| 1–33% | 1 | 1 |
| 34–66% | 2 | 2 |
| 67–100% | 3 | 3 |

- **Independent rows.** At 72% Support and 31% Unity draw 3/3/1. Reverse the scores for 3/1/3. Hand size ranges from five to nine. At 50/50 the starting hand offers 12 possible trios before costs. The same table applies to the national rival.
- **Pins fill slots.** With a pin in every row at 50/50, deal two fresh locations, one fresh Diary and one fresh Crew alongside three carried cards. A pin can fill the only slot in a row. The plan bar warns when a pin would fill tomorrow's row, and the player can release it. Recalculate the forecast for both success and backfire. Redraws respect the same capacities. No mid-turn slot changes.
- **Make thresholds visible.** The space beside a short row reads “Diary 2/3 · Support 64%” and “+3 for another card tomorrow”. The plan bar, Compare and the dispatch show changes such as “Diary 3 → 2”. The special action threshold stays at 75%.
- **Prevent dead ends.** Every hand has an affordable play. At one Diary card the fresh card is a Listening session. At one Crew card a Team meeting is free. If a pin fills the only Diary slot, the player can swap it for a 2-stamina Listening session that turn, with Undo. The swap does not use the decision slot. If a pinned Crew card still makes every plan too expensive, its price drops by the smallest amount needed and the card says so. Pins are never silently discarded.
- **Tested.** One capacity function in `attributes.ts` serves the deal, rival, preview, redraw, comparison, journal and simulations. Tests cover all 169 pairings of 13 track values on both sides of each threshold, with pins, redraws, the final turn and reload.
- **Result.** Over 1,800 paired national campaigns, mean seats moved by 0.7 or less. In the local Dickson check, scripted wins fell from 72 to 54 in 100. See [the C2b results](BALANCE-C2B.md). Decide whether to ease local rival pressure after testing more seats and players.

### C3 · A real campaign deck

Start with a shared preset list for each scenario. Give each campaign its own seeded deck split into Venue, Diary and Crew piles so a run always supports the three-card plan. Start from the existing catalogue. Show counts for Draw, In hand, Pinned and Discard, plus a browseable list by category, rarity and effect. Reveal remaining copies and possible combinations while keeping future order hidden. Defer custom deck building until the preset is balanced.

1. Shuffle each pile independently from the run seed. Track a unique copy ID separately from the card definition and the venue location. Draw without replacement. When a pile empties, shuffle only its discards. Never duplicate a copy in hand, reserved for tomorrow or already played this turn.
2. Use the C2b capacities. Venue is always three. Diary follows Support and Crew follows Unity. Restore pins first. Reserve one Venue slot for the moving rival, merging a contested pinned location into one card. Treat the rival as a special slot outside the shuffled venue pile. Deal the remaining slots. With one pin per row and both tracks at 67% or above, six cards are fresh including the rival. At 50% on both tracks, four are fresh.
3. Bind venue types to real available stops at deal time. Rerouting changes the stop and applicable effects while preserving the drawn type, copy and rarity. A carried venue keeps its location. Preserve guaranteed hearings and an affordable trio. Search eligible cards deterministically, return skipped copies in order and log any emergency fallback. A free basic fallback expires this turn and never enters the rare pool.
4. On commitment, discard all ordinary played and unpinned cards. Set aside pinned copies for one turn only. Carried cards cannot be pinned again. Keep existing rival, recovery and final-turn exclusions. Redraw only eligible slots, quarantine replaced copies until the redraw completes and preserve pins. Log paid replacements and returns so Undo or reload cannot create extra copies or reroll rarity.
5. Use the same deck composition and legality rules for the national rival, with its own shuffle and no access to the player’s hand or future draws. Test full 20-turn replays, empty piles, promises, low Unity, contested venues and repeated reloads. Deck inspection and Compare must consume no random draws.

### C4 · Rarity should feel powerful

**Proposed starting split by physical copy across the three piles** — 60% Common, 25% Uncommon, 12% Rare and 3% Legendary. Round to whole copies and publish the actual composition. These percentages describe a prototype deck. Pins, forced draws and discards change subsequent odds. Exclude the moving rival and emergency cards from the split.

| Tier | What gets stronger | Illustrative Diary family at 4 stamina in the chosen seat |
| --- | --- | --- |
| Common | Dependable base action | Community forum gives 18 reach and can fulfil a hearing. |
| Uncommon | Better baseline at the same cost | Hosted forum gives 20 reach and can fulfil a hearing. |
| Rare | Stronger baseline and a useful secondary effect | Regional forum gives 22 reach and +5 Candidate Support when keeping a hearing. |
| Legendary | A standout play with a visible payoff | People’s assembly gives 25 reach and restores 1 stamina next turn, with −5 Campaign Unity from the workload. |

All four examples can keep the same hearing. The illustrative upgrades replace the base card when drawn. Show their actual benefit once and respect effect caps. Rare cards should win a like-for-like comparison while cheap commons still finish combos or rescue a tight budget. Start with stronger campaign draws available to everyone. Keep purchased or collected politician art separate from deck strength. If extending rarity to politicians later, test stronger signature abilities with a stated liability and equal scenario access before changing the picker.

### N1–N4 · 150 cards, every one different

The target is 50 Venue, 50 Diary and 50 Crew cards. [The catalogue](CARD-CATALOGUE.md) has the full draft, including new effects for 19 of today’s cards. [The roadmap](ROADMAP.md#new-cards--planned) sets the order.

- **No twins.** No two cards share an effect, and no two differ only in their numbers. `card-plan.mjs` fails if they do.
- **Polling places follow the calendar.** See [W1–W2](#w1w2--three-weeks-to-election-day). None before early voting opens, at least one a day after that, and all three on election day.
- **The rival is at one of the three.** It can be any stop, including a polling stop. The stop keeps its own card, cost and reach, and gains the rival marker, pressure relief and risk. This replaces the separate Rival stop card.
- **One idea per card.** A player should be able to say what makes a card special in one short sentence.
- **Same language.** Cards use the trigger, signed number and unit from section 2D. New triggers need adding to `cardRules.ts` and its tests.
- **A deck, not the whole pool.** A campaign uses about 20 cards per type, so cards come around again and two campaigns feel different.
- **Rarity means unusual.** Each type has 30 Common, 12 Uncommon, 6 Rare and 2 Legendary. This replaces the upgraded copies described in C4. The forum family there stays as an early example.
- **Both roles.** Every card works in local and national campaigns. The AI rival can use each one before it goes live.
- **Numbers are a first draft.** Change them after testing, a few cards at a time.

### H1–H3 · Picking cards on a phone

![Three phone screens. Picking a Venue, seeing which Diary cards pair, and reopening the Venue row to swap](phone-hand-plan.jpg)

**In beta, with a new layout.** The picture is the original mock-up. How picking works below is still live: three taps, moving on by itself, swaps, pairs and motion. Where things sit changed with the full map. [Section 2F](#2f-the-campaign-screen--full-map-hand-and-news) has the current layout. Real phones and new players are still to be tested.

**What was clunky.** Measured on a 390 × 664 screen, about an iPhone with Safari's bars showing:

- The first card starts 410 px down, so only one of three cards is fully visible. Choosing means scrolling under a fixed bar.
- A plan takes at least five taps, because each new row needs a tap on its tab.
- Picks disappear when the row changes. The tab shows only a tick, so players must remember what they chose to build a pair.
- Going back shows the old row with no sign of what a swap would do to the pair. That sits behind a separate Compare button.
- Pin buttons take a fifth of every card and are often tapped by mistake when choosing.

#### H1 · The plan tray

- **Cards side by side.** Three upright cards fill the width, as on desktop and in the report. Each shows cost, photo, name, reach and its short effect. No scrolling.
- **The tray.** Three slots, Venue, Diary and Crew, sit just above End turn within reach of a thumb. They hold a small photo and the name of each pick. They replace the row tabs, so the plan and the way back are the same thing.
- **Move on by itself.** After a pick, the next empty row slides in. This happens only while the plan is being filled. When a player goes back to change a card, the row stays put.
- **Change your mind.** Tap a slot to reopen its row. Tap another card to swap it in, or the chosen card again to take it out. Swiping sideways also changes row.
- **Read in full.** Hold a card to bring it up close. A visible Read button does the same for anyone who cannot hold.
- **Pinning lives in the close-up view.** Hold a card, then Pin for tomorrow. A pinned card shows a gold pin on its photo.

#### H2 · Pairs and swaps

- **What can pair.** With one or two cards chosen, cards that can complete a pair get a gold edge and a ribbon naming it. If nothing affordable pairs, show nothing.
- **What would change.** In a reopened row, each other card shows the difference in stamina and reach, such as “−1 stamina, +4 reach”. A card that would break the pair says so before it is tapped.
- **Pairs button.** It lists every pair in this hand that the player can afford, best reach first, with its three cards. Tap one to fill the tray. It never picks for the player unless asked.
- **Over budget.** The tray shows how much stamina is missing and marks the cheapest swap that fixes it.
- **Undo** takes back the last tap, including a filled pair.

Use the checks already behind Compare and the pair ribbons, so a hint and the final plan can never disagree.

#### H3 · Motion

| Moment | Movement | Length |
| --- | --- | ---: |
| Press a card | It sinks slightly under the finger | 80 ms |
| Pick | The card shrinks into its slot and the slot gives a small bounce | 240 ms |
| Next row | Slides in from the right while the card is still landing | 220 ms |
| Go back | The row slides in from the left and the chosen card rises from its slot | 220 ms |
| Swap | The old card returns to the row as the new one leaves it | 240 ms |
| Pair made | A gold thread runs between the slots, then the pair name appears | 300 ms |
| Pair broken | The thread fades. No shake or alarm | 160 ms |
| Can't afford | The stamina number pulses once | 200 ms |
| End turn | The three tray cards gather and land in the report | As now |

Movement never blocks a tap. A second tap redirects the card already moving. Follow Normal, Fast and Instant, and reduced motion.

#### Checks

- A plan in 3 taps and no scrolling at 375 × 667, 390 × 664 and 393 × 852. On short screens the photo height goes first. At 320 px the stamina cells become a number. Text never shrinks below 12 px.
- Test in Chromium and Safari's engine, then on a real iPhone and Android phone.
- Screen readers hear the row, the pick, the pair and the stamina left. Everything works without swiping or holding.
- Local and national campaigns, rows of one to three cards, pinned cards, hearing swaps and travel costs all fit.

### M1–M5 · The map

A local stop's location barely affects the result today, so the map has little to do. [The map brief](MAP-BRIEF.md) covers named areas, the electorate office as headquarters, lasting support and the order to build them. In national beta play, the base saves one interstate fare per week. State signs show standing. Planes mark both leaders and the last three legs fade behind you. The forecast outlines races within two points.

### H5 · National how-to-vote cards

At the end of day 8, close the dispatch to open the existing sandbox card editor. Show only the player’s own card using their electorate as the sample. Offer an open ticket, a Greens swap and a One Nation swap. Compare each with the current House, flag seats changing hands and prevent printing an order that breaks the deal. On day 9, report both strategies and the overnight change in the news and the leader panel. The archived day 8 report stays unchanged. See [preference rules](PREFERENCES-BRIEF.md).

### W1–W2 · Three weeks to election day

**W1 and W2 are in beta.** The 21 days, date plate, calendar and polling places are live.

**How W2 looks.**

- **Card.** A polling stop names a real place, such as “Strathpine pre-poll” or “Petersham booth”. A ballot box icon sits beside its type and means it counts in full. Other stops show what early voting costs them, such as “−20% swing”.
- **Rival.** A dark frame and a “Rival” band with its risk, on whichever stop the rival is at. The map pin gets a small flag. There is no separate Rival stop card.
- **Map.** Early voting centres appear as small ballot boxes on day 10. Every booth in the seat appears on election day.
- **Shared centres.** Real early voting centres often serve a neighbouring seat too, as Geelong Central does for Corangamite and Corio. Any centre that took at least 500 of the seat’s votes in 2025 can be a stop, even outside the border. The card says “Shared centre in Sydney” and the map shows where it is. Busier centres come up more often.
- **Ordinary stops** are suburbs inside the seat. Lord Howe Island is left out of Sydney.
- **Pins.** No Venue can be held into election day. Crew and Diary cards still can.
- **Photos.** The eight polling cards use open-licence photos of Australian polling places, a shopping centre and a hospital. Crops leave out candidates’ posters.

A campaign lasts **21 turns, one for each day**, in three Sunday-to-Saturday weeks. Turn 1 is Sunday 9 April 2028 with 20 days to go. Turn 21 is election day, Saturday 29 April. Play that day, then watch the count.

#### The date plate

Take the date display in Hearts of Iron IV as the idea: one fixed plate in the top bar that always shows where you are in time. It replaces “Turn 4 of 20”. Deadlines name the day, such as “by Thu 13 April”, because turn numbers no longer show.

- **Large:** the days left, such as “17 days”. On the last day it reads “Election day”.
- **Small:** the date, such as “Wed 12 April 2028”.
- **Underneath:** 21 marks in three groups of seven. Past days are filled and today is raised. Day 10 has a small ballot box for early voting. Election day has a larger mark.
- **Open it** to see the three weeks as a calendar with holidays, early voting, hearings due and anything already booked.
- **End turn** flips the plate to the next day, like a desk calendar. This follows Normal, Fast and Instant, and reduced motion swaps it without movement.
- **On phones** show the days left and short date, with the marks as one thin line.
- Red and blue stay reserved for parties. Use ink and gold here.

#### When polling places appear

The law allows early voting from 12 days before election day, but never on a public holiday ([AEC](https://aec.gov.au/farrer/service-plan.htm)). In 2028 that twelfth day is Easter Monday, so it opens on **Tuesday 18 April, 11 days out**. The 2025 election did the same.

| Turn | Day | Days to go | Pre-poll stops | Chance for each other stop |
| ---: | --- | ---: | --- | ---: |
| 1–9 | Sun 9 to Mon 17 April | 20–12 | None | 0% |
| 10 | Tue 18 April | 11 | At least 1 | 5% |
| 11 | Wed 19 April | 10 | At least 1 | 13% |
| 12 | Thu 20 April | 9 | At least 1 | 21% |
| 13 | Fri 21 April | 8 | At least 1 | 29% |
| 14 | Sat 22 April | 7 | At least 1 | 37% |
| 15 | Sun 23 April | 6 | At least 1 | 45% |
| 16 | Mon 24 April | 5 | At least 1 | 53% |
| 17 | Tue 25 April | 4 | At least 1 | 61% |
| 18 | Wed 26 April | 3 | At least 1 | 69% |
| 19 | Thu 27 April | 2 | At least 1 | 77% |
| 20 | Fri 28 April | 1 | At least 1 | 85% |
| 21 | Sat 29 April | 0 | All 3 are polling places | 100% |

- **Before day 10** no polling place appears on the map or in the hand. Stops are ordinary places, named by suburb or town and never as a booth.
- **On day 10** the early voting centres appear on the map and the news reports it. The booth data already has each seat’s 2025 centres with map positions. Every seat has at least two. Bass has exactly two, so a third pre-poll stop there uses the Mobile polling team card.
- **On election day** the ordinary booths appear too. Every seat has at least 16.
- **National campaigns** use the same calendar. A polling stop names a real centre or booth in the seat being visited. Centres are not drawn on the national map.
- **Redraws and pins** never remove the guaranteed stop. A pinned ordinary stop cannot be held into election day.
- **The rival** can be at any stop, including a polling stop.

#### Early voting and reach

More than half of voters voted before election day in 2025. The standard game cuts the last four swings by 40% all at once. The beta uses a steady slide: ordinary stops lose 4% on day 10 and 4 points more each day, reaching 44% on day 20. **Polling stops lose nothing**, which makes them the better choice as the campaign closes. These figures need testing in B2.

#### The calendar as story

Good Friday is turn 6, Easter Sunday turn 8, Easter Monday turn 9 and Anzac Day turn 17. Use them for news, events and card moods. Real centres close on Anzac Day, and in 2025 they also closed on the Sunday before election day. The game keeps its guaranteed polling stop on both days. This is a settled choice that keeps the rule simple.

### C5 · Make the response feel good

| Interaction | Proposed feedback |
| --- | --- |
| Deal and inspect | Deal from the correct pile in 380–520 ms total. Pinned cards stay put. A rare reveal gets one short glint and optional note. No forced pause. |
| Select and pin | Respond on press within 90 ms. Settle a selected card in 120–160 ms. A pin clicks into place in 140 ms as tomorrow’s count changes. Undo immediately reverses it. |
| Complete a combo | Trace the contributing cards for 180–240 ms and count the bonus into the plan once. Keep the name and amount visible after the animation. |
| Fail a check or overspend | Mark the cause and show the smallest remedy. Preserve the draft. Avoid repeated warning sounds or screen shake. |
| Resolve a turn | Show the biggest outcome first, then its causes and map movement. Honour existing Fast, Instant, Skip, sound and reduced-motion settings. Announce settled totals once for screen readers. |

**Prototype and acceptance.** Start with one local hand and one national hand, including a rare card, a conditional downside, a pin and a cross-state move. On a 375 px phone and desktop, ask five new players to identify cost, target, upside and drawback in five seconds, then pin a spare and explain tomorrow’s draw. Aim for at least four of five unaided. Check 320 px, keyboard and reduced motion independently. Test rapid taps for duplicate actions and verify preview totals against actual results. Run the B4 matched-seed tests with rarity off and on. Track draws, legal offers, picks, pins, turn time, rare-free runs and win changes by rarity exposure. Investigate forced picks and streaks before adjusting copy counts.

## 2B. Top bar | Who am I, am I winning, what needs me

**Design goal.** In five seconds a player can say who they are, whether they are winning and whether anything needs attention. Everything else is one tap away.

**The bar in beta** combines the pie, day track and gauge drafts from 20 December 2026.

| Part | Desktop | Phone | Tap it for |
| --- | --- | --- | --- |
| Portrait | Official parliamentary photo, whole and never cropped, with a party border in a brass frame | Same, smaller in national campaigns and below 375 px | Your campaign |
| Pie | Candidates see their seat. Labor fills from the left, its main rival from the right, and the white marker at the bottom is halfway. Party leaders see House seats | Same | Two-party or primary. Leaders get the House forecast |
| Numbers | Every slice with its share, and the gap to the lead. Candidates also see the House score | Your share and the gap | Both vote counts and the House forecast |
| Gauges | Unity, Support or Confidence, Power, and Funds for leaders. Small blocks show how many of three cards you draw | Same, without the blocks | How it works and how to raise it |
| Day track | 21 spaces. Past days are gold and your photo marks today. Ballot boxes mark early voting and election day, and a dot marks a hearing due | Same, without the dates | The calendar |

- If the last two in a seat are not Labor and the Coalition, the switch says “Final two” instead of “Two-party”.
- A chosen plan shows its effect under the gauge in gold, such as “→ 70%”.
- The bar is 108 px tall on desktop and 131 px on phones. The map gives up the height on phones. Short desktop screens save it from gaps and padding, so cards keep all their text.
- Sections below that describe the older single-row bar and tear-off date page are kept as history.

### Adding a local seat

1. `python3 map-tools/build-seat.py <Seat>` makes its stops, areas and street map (about 3 minutes).
2. Read the areas it prints. If a name reads badly, give a better one in `map-tools/area-names.json` and run again with `--no-map`.
3. Add one line for the member to `members.ts` and the seat to `memberSeats` in the same file. Take the strength's name from the member's role or record, and pick its effect from `memberEffects.ts`.
4. `node --experimental-strip-types check-seat.mjs <Seat>` plays 1,000 campaigns, sets par and says whether the seat can open.
5. `python3 seat-shots.py 4917 <folder> <Seat>` takes pictures of the finished build at desktop and phone size. Look at them.

New seats are beta only. Where mobile teams take many votes, as in the outback, list the towns they serve in `map-tools/remote-towns.json`.

### Party colours

Colours come from the main simulator and are washed towards the desk's paper, so they sit with the cream and brass. They live in `partyColours.ts`, and a test fails if they drift from the main site.

| Party | Main site | In the bar | On the map |
| --- | --- | --- | --- |
| Labor | #E13940 | #E24D51 | #E58D87 |
| Liberal and Coalition | #1C4F9C | #4D72A8 | #8398B5 |
| LNP, a lighter blue | #2E8FD9 | #4499D8 | #8CB8D3 |
| Nationals | #006946 | #388666 | #75A58A |
| CLP | #B8732E | #BE8041 | #D1AA7E |
| Greens | #10C25B | #2AC669 | #7DD294 |
| One Nation | #F36C21 | #F27A36 | #EEA777 |
| Independents, grey | #8C9196 | #A0A3A2 | #BBB9B2 |
| Katter's, dark red | #8B2635 | #963C47 | #B27575 |
| Community Strong | #0FA3B1 | #29AAB4 | #7CC2BF |
| Centre Alliance | #FFA24C | #FCAA5B | #F4C28D |
| Others, darker grey | Own choice | #6D6F71 | #A3A199 |

**What it replaced.** The same information sat in separate strips. At 1280 px the map started about 210 px down. On a 375 px phone it started about 355 px down in a local campaign and 292 px in a national one.

**Where it is now.** The map starts 113 px down at 1280 and about 230 px down at 375. The phone target of 200 px is not met yet. An alert on a small phone adds another line.

### What to take from Hearts of Iron IV

| In HoI4 | In this game | Leave behind |
| --- | --- | --- |
| Flag in the top left opens the country screen | Your politician's official parliamentary portrait in the same corner, never their card picture, with a party colour border and the party named in text. It opens Your campaign. | Decorative frames and flag art |
| One row of national resources | Three numbers for a candidate, four for a leader | Ten or more tiny counters |
| A row of icon buttons for management screens | One labelled Decisions button with a count | Unlabelled icons |
| Alerts that appear only when something is wrong | One alert at a time, in words, with the rest behind a count | A wall of flashing icons |
| Date and speed in the top right | Turn and date in the top right. Time moves only on End turn. | Speed controls |
| Dense hover tooltips | A short panel that opens on tap, click or keyboard | Anything that needs hover |

### T1 · One bar, fixed positions

Read left to right. Items never move or change order between turns.

| Zone | Candidate | PM or opposition leader |
| --- | --- | --- |
| 1. You | Portrait, name, party and seat | Portrait, name, party and office |
| 2. Score | Home seat estimate and gap. House tally beside it, smaller. | Party seats and how many more are needed for 76 |
| 3. Resources | Unity, Support, Power | Unity, Confidence, Power, Funds |
| 4. Act | Decisions, with the number ready. No number when none are. | Same |
| 5. Time | Turn, date and Menu | Same |

- **What earns a place.** A number that carries over between turns goes in the bar. A number that resets each turn stays with the hand. Stamina, Undo, pins and End turn therefore stay where they are. Funds moves up from the stamina strip.
- **Show the meaning beside the number.** “Support 50% · 2 Diary” and “Unity 50% · 2 Crew”. Power shows its next income.
- **News.** One slim ticker below the bar carries today's issue, the rival's plan and the top alert ([section 2F](#news-ticker)).
- **Size.** Desktop bar 60 px and Today line 36 px. Map starts by 150 px at 1280 × 720. Phone uses two rows of about 52 px plus the Today line. Map starts by 200 px at 375 px in Hand view.

### T2 · Two kinds of panel

Open one panel at a time, below the bar. Close with the same button, Escape or a tap outside. Opening a panel never changes the plan, pins or camera.

- **Portrait → Your campaign.** Goal, strength, liability, party leader where relevant, and the journal. This replaces the portrait banner and the trait and leader drop-downs under the map.
- **Number → What it does.** Four lines in the same order every time. *Now* is the current effect, *Next* is the distance to the next threshold, *Your plan* is the change if you end the turn and *Last turn* names the cause. Mark the 33% and 66% steps on a simple bar. One link explains how to raise it.
- **Score → Seats.** Opens the existing House list. Decisions keeps its existing drawer.
- **Menu.** Rules, sound and speed, and Leave campaign. Leaving returns to the picker with the run saved.

### T3 · Live changes and alerts

- **Preview in place.** With a plan selected, a number that would change shows “50 → 40” in the bar, with the success and backfire split in its panel. It returns to one number when the plan is cleared. Use an arrow and words as well as colour.
- **Alert order.** 1. Hearing or promise due this turn. 2. A row down to one card. 3. A dilemma that expires today. 4. A promise due later. Show the first and a count for the rest. Each alert opens the place where the player can act. Remove it once resolved. Never show one for something the player cannot affect.
- **Quiet by default.** No alert means an empty space. No pulsing, badges on every number or sound on each change.

### Small screens, access and acceptance

At 320 px keep the portrait, score, three resources and Decisions. Phones show the days left and the date. At 320 px the date moves into the calendar. On a phone, Funds sits beside Power and the labels shorten before any text shrinks. Use 44 × 44 px targets, text of 12 px or more, visible focus and a logical Tab order. Election night keeps the bar, with the result in the score zone and Decisions hidden.

| Check | Ready when |
| --- | --- |
| Understanding | Four of five new players name their politician, whether they are winning and the next thing needing attention within five seconds, unaided. |
| Finding things | The same players find what Support does, their liability and how to leave, each in one attempt. |
| Space | Map start positions above are met at 1280 × 720 and 375 × 844. No sideways scroll at 320 px. |
| Nothing lost | Every item in the old strips has one home. No number appears twice on the board. |
| Accuracy | Bar previews match the dispatch in both roles after Undo, swaps, reload and turn 20. |

**Still to test.** The five-player checks for understanding and finding things need real players. The space, accuracy and small-screen checks run in `desk-browser.py`.

## 2C. Look and motion | Trading cards

**Direction D was chosen and is in beta.** Card faces follow the Collector card option, chosen over Scorecard and Full art. The frame, type and foil come from the politician cards.

| Part | What was built |
| --- | --- |
| Full card | A fixed 5:7 collector card. Cost, name, framed photo, type and reach, rules, one flavour line, rarity and card number. Tap the photo on a phone, or the corner arrow on desktop, to hold it up and read it. Play or pin from there. All 39 are under Menu with their photo credits. |
| Card in the hand | The same order, smaller. Each effect is one unbroken unit of icon, number and condition. |
| Standard rules text | `cardRules.ts` builds every rule from one list of triggers, then a signed number and its unit. Gains come first, then costs, then the best partner. Tests check pair bonuses, tomorrow's stamina and local risk against the game's own scoring. |
| Modifier icons | `Mod.tsx` holds 13 original icons, one per modifier. The same icon sits beside its number on cards, the top bar, panels, Decisions, Compare, the plan bar and dispatches. A key is under Menu → Icons. The idea follows the HoI4 Modifier Icons mod. No artwork was copied. |
| Photos | All 46 are public domain or Creative Commons, from the project's own library or Wikimedia Commons. None is used to show a politician. |
| Card photos on phones | 118 px wide in the hand and 4:3 in the dispatch, after the first version cropped them too tightly. |
| Card types | Each type has an icon and its own pastel: sage for Venue, apricot for Diary, lavender for Crew. None is close to party red or blue. The icon sits on the black type line and replaces the written type on small cards. |
| Rarity | All live cards are Common. The card component already has plain, silver, gold and holo frames for C4. The gallery shows a sample of each. |
| Playing a turn | Chosen cards lift out of the hand, fly into the dispatch and turn into the report. New cards deal in after it closes. |
| Choosing | The dark selection outline glides between cards in a row. Numbers count to their new value. Stamina segments drain one after another. |
| Map | Softer party colours, seat names that avoid the numbered pins, and a camera that holds still when a chosen stop is already in view. |
| National map, zoomed out | Each state shows its seat count as plain text in the seat-name style, with no box behind it. The text sits inside the state's outline and clear of the numbered pins. Whole party names come first and ballot-paper initials (ALP, LIB, NAT) are used when the state is too small. LNP and CLP are named in Queensland and the Northern Territory. The ACT is too small for text, so its count sits beside it. Tap a state to open it. |
| Election night | Vote or seat totals as bars beside the map, with New campaign always visible. |
| Speed | Normal, Fast and Instant under Menu. Instant and the system reduced-motion setting remove all movement. |

**Measured.** In headless Chromium at 1280 × 720 the typical frame took 16.7 ms, which is 60 frames a second, and stayed there with the processor slowed four times. The worst single frame was 60 ms at normal speed and 239 ms when slowed, both while the turn was being calculated. Real phones have not been measured.

**Phones.** The card on show lifts from its slot and the other two rise from the plan tray. They gather, then land on the report's tiles. On short screens they tuck behind the report's footer.

**Still open.** Map previews for an unplayed card, rarity itself and a reading test with new players remain.

### Directions considered

Boards for each look are on the [visual directions canvas](https://claude.ai/artifact/D7Y4iJHdFrGVMwEqsD5fdZ) (private to the owner until shared). Each has a desktop board, a phone board and a sheet of card states and rarity on the T1 layout.

| Direction | Status | Idea | Best at | Watch for |
| --- | --- | --- | --- | --- |
| A. Ballot paper | Saved | Ballot green, black rules and numbered boxes. Stamina sits in a ballot box. | Clearest numbers and strongest contrast | Can feel plain without good card art |
| D. Trading cards | **Chosen, in beta** | Reuses the classic card stock, foil frames, Fraunces type and photo library for campaign draws | Rarity is already familiar, and the art exists | Photos are small on the desktop board. Each needs a licence check and visible credit. |
| E. Card table | Saved | Chunky cards on a table, a colour per row, the rival's plan shown on the map and the turn's reach added up in the plan bar | Quickest to read at a glance, and it shows why a hand scored well | Needs original illustrations for all 39 campaign cards, plus any rarity upgrades |
| B. Tally room, C. Road trip | Earlier options | Election-night board, tourist road signs | Kept for reference | Not preferred so far |

**Foil tiers in D.** Common is plain stock, Uncommon is the existing Silver foil, Rare is Gold and Legendary is Holo. Bronze and Vault stay with politician cards, so a campaign draw is never mistaken for a collected card. The holo effect should hold still under reduced motion.

**Borrowed from E.** The plan bar opens a list that adds up every source of reach before the turn is played.

## 2D. House style

These rules are in force across the beta. A new screen should need no new colour, font or button style. If a rule has to bend, change it here first.

### Principles

1. **One look for one thing.** The same card, number, icon or button looks the same wherever it appears.
2. **Number, then meaning.** Every figure has a sign where it is a change, a unit, and an icon.
3. **Never colour alone.** Every state also has a word, a shape or a sign.
4. **No hidden effects.** If a choice changes a number, show the number before the player commits. Show the odds when luck is involved.
5. **Fixed places.** Controls and facts stay put between turns and between roles.
6. **One main action.** Each screen has one gold or filled button for moving forward.

### Colour

Values live at the top of `desk.css`.

| Name | Value | Use |
| --- | --- | --- |
| Page, stock, panel | `#e9e1cd` `#fbf6e9` `#f7f1e4` | Table, card and panel backgrounds |
| Ink, dark | `#1a1814` `#1d1914` | Text, and the dark bars at the top and bottom |
| Quiet text | `#5a5243` on light, `#d0c4ab` on dark | Labels and secondary lines |
| Gold, gilt | `#f3d58a` `#c99a3a` | Main action, stamina, selected text on dark, and the rule under dark headers |
| Line | `#b9a983` | Borders |
| Venue | `#e3ebd3`, deep `#d5dfc1` | Sage. Venue cards only |
| Diary | `#fae5c9`, deep `#f1d6b1` | Apricot. Diary cards only |
| Crew | `#e7dff0`, deep `#d8cde5` | Lavender. Crew cards only |
| Gain, cost | `#23602f` `#963f0c` | Signed numbers in rules text |

- **Red and blue belong to the parties.** They appear only on the map, portrait borders, party names, and vote and seat charts.
- Body text, notes and signed numbers measure at least 5.4 to 1 on every card colour. Keep new text above 4.5 to 1 and icons above 3 to 1.
- No texture, gradient or photo sits behind a number.

### Type

- **Fraunces** for names and headlines: cards, people, panel titles, plan names, results.
- **Source Sans 3** for everything else. Figures are lining and tabular so columns line up and counting numbers do not jitter.
- Sentence case for labels, body text and headlines. No all-capital labels and no letter-spacing.
- **Names are title case.** This covers cards, polling places, combos, decisions, rival tactics and preference deals, for example "Reply to Residents", "Crisis Comms on Standby" and "Ashfield Pre-Poll". Short articles, conjunctions and prepositions stay lower case unless they come first, and both halves of a hyphenated name are capitalised. When a sentence names a card, the card keeps its title case: "Hold a Community Forum or Listening Session next turn."
- **Australian English throughout:** doorknocking, letterbox, talkback, pre-poll, centre, organiser, mobilisation, adviser and barbecue. Never name a seat inside a general rule (the Postal Vote Drive says "your seat", not a seat's name).
- **The newspaper is the one exception.** Between-turn events use Newsreader for news and UnifrakturCook for the masthead. Both stay inside `.paper28`. Figures, icons and buttons keep the house type.
- Nothing below 12 px, apart from the map attribution at 11 px, the bar labels at 11.5 px on 320 px phones, and the Victoria and Tasmania seat counts on the national map, which may drop to 10 px to stay inside their outlines. Body text is 14 to 16 px.

### Cards

Every campaign card uses this order at every size.

1. Brass hexagon with the stamina cost, and a bolt engraved behind the number.
2. Name and photo. The photo comes first on a card in the hand.
3. Black line with the tag and the reach.
4. Rules.
5. On the full card only: one flavour sentence, then rarity and card number.

- The full card keeps one shape, close to 5:7. Show it wherever a player reads, compares or collects a card.
- Frames carry rarity: plain, silver, gold, holo. A rival stop has a dark frame. Selection is always a dark outline, so it stays louder than rarity.
- **Every card in the hand has the same zones:** photo, 36 px for two lines of name, 22 px for tag and reach, 41 px for two lines of effects. Nothing printed on a card can move or resize a zone. Ribbons and captions sit on the photo.
- With three or more effects, plain amounts shrink to an icon and number so all of them fit in two lines. The full card spells out every rule.
- Selected means a gold frame, a dark face and a raised card. Pinned means a gold pin on the photo. Carried means a gold “Kept for today” ribbon.
- An empty slot is a dashed box that says why it is empty and what would fill it.
- Every photo has a credit in the gallery, is public domain or Creative Commons, and is never used to show a politician.

### Rules text

`cardRules.ts` is the only place that writes card rules.

- **Form:** trigger, signed number, unit. “If it works +10 Support”. “Tomorrow −2 stamina”.
- **Order:** gains, costs, best partner.
- **Triggers:** use the existing list, such as If it works, If it fails, Always, Risk, Funds, Travel, Tomorrow, Keeps a hearing, Pairs with. Add a new one only when no existing trigger fits.
- **Units:** stamina, reach, Unity, Support, Confidence, Power, funds, points of risk, pitch. Say Support in local campaigns and Confidence in national ones.
- **Signs:** a true minus (−), never a hyphen. Always show the plus.
- **Small cards** shorten to icon, number and condition, and never break inside an effect. “No extra effects” replaces filler.
- **Flavour** is one sentence of 42 characters or fewer and never contains a rule.

### Modifier icons

`Mod.tsx` is the only source. Wrap text in `withIcons()` and the right icon appears before each modifier. The word or its condition stays beside it.

| Icon | Modifier | Icon | Modifier |
| --- | --- | --- | --- |
| Lightning bolt | Stamina | Warning triangle | Risk |
| Megaphone | Reach | Microphone | Pitch |
| Three linked circles | Unity | Flame | Rival pressure |
| Heart | Support | Plane | Travel |
| Shield with tick | Confidence | Ballot box | Vote points |
| Parliament | Power | Star | Pair or combo |
| Coin | Funds | | |

Card types use line icons instead: a map pin for Venue, a calendar for Diary and people for Crew. Each modifier has one colour for light backgrounds and one for dark.

### Buttons and controls

| Kind | Look | Example |
| --- | --- | --- |
| Main action | Gold fill, dark text, 46 px or taller | End turn, Play this card, New campaign |
| Main action on a light dialog | Dark fill, gold text | Next turn |
| Secondary | Outline or pale fill | Compare, Undo, Close |
| Toggle | Switch with its effect written beneath | Promise a hearing |
| Unavailable | Faded, with the reason in words nearby | Needs Unity at 33% or below |

- Buttons say what happens, starting with a verb.
- Focus rings show only while a keyboard is in use.
- Check every layout in Safari's engine as well as Chromium: `python3 desk-browser.py 4917 --webkit`.
- Touch areas are at least 44 px on phones. A smaller visible control gets a larger invisible area.
- Every panel closes with its own button, Escape or a tap outside.

### Layout

- **Desktop and phone:** top bar, news ticker, full map with the tools and hand floating over it, then the plan bar. Everything fits one screen without scrolling. See [section 2F](#2f-the-campaign-screen--full-map-hand-and-news).
- Floating tools are dark, slightly see-through and 40 to 44 px tall. They sit at the top of the map and the cards at the bottom. Nothing the player must see goes beneath either.
- Corners are 6 to 11 px on controls and 14 to 17 px on cards and dialogs. Dialogs have a dark header.
- Check 320, 375, 1024, 1280, 1440 and 1920 px. No sideways scroll, cut text or overlap at any of them.

### Movement

- Only position, scale, rotation and opacity move. Springs come from `deskMotion.ts`.
- A move shows where something came from or went. A card rises from its slot and returns to it.
- Taps respond at once. Nothing makes the player wait, and a running animation never swallows a tap.
- Every animation obeys Normal, Fast and Instant, and the system reduced-motion setting. No meaning depends on seeing it.

### Keeping it consistent

- Every rule in `desk.css` is limited to `.cdesk`. Compare the standard game before and after a change. It should not move.
- `cardRules.test.mjs` fails if printed pair bonuses, local risk, tomorrow's stamina or wording drift from the game.
- `desk-browser.py` fails on cut text, overlaps, sideways scroll, an overflowing full card, or a preview that disagrees with the result.

## 2E. Between-turn events | The local newspaper

**In beta for local campaigns.** Option 5, Broadsheet, was chosen and developed further. The question arrives as the front page of the seat's own paper. The answer comes back as its late edition.

| Part | What was built |
| --- | --- |
| Front page | Blackletter masthead named after the seat, two small joke ads that rotate, a date line, a black and white photo with print dots, the headline and a short lead |
| Answers | Three ruled columns on desktop, three stories down the page on a phone. Each has its kind, headline, story, condition, effects and its own coloured button. |
| Late edition | The result's headline and story, a stamp such as “It worked”, the exact change, and what to do next for a promise |
| Movement | The morning paper spins in and settles. The late edition drops on top and is stamped. Instant speed and reduced motion show it still. |
| Copy | Four original lines for each of the six events. The paper, ads and events are fictional. Photo credits and that note are under Menu → Cards and photo credits, because the photo licences need a visible credit. No real masthead was copied. |

**No hidden effects.** The old answers left numbers out. Every answer now prints its full effect.

| Kind | Meaning | Effects shown | Button |
| --- | --- | --- | --- |
| Promise | Pays off only if you follow through | If you keep it +0.09 pts. If you break it −0.28 pts. Needs a Community forum or Listening session next turn. | Make the promise, brown |
| Gamble | One roll, settled tonight | The real odds for that event, such as 64% goes well +0.22 pts and 36% goes badly −0.21 pts | Go on air, purple |
| Sure thing | Known result, no roll | +20 Power, less if Power is nearly full. −0.07 pts. | Stay quiet, green |

- The printed figures and the game share one source, `stakes` in `events.ts`. `events-paper.test.mjs` checks both, including kept and broken promises. No rule or balance figure changed.
- Code is in `EventPaper.tsx` and `paper.css`. The standard game keeps its old question screen.
- On a 375 px phone the page runs about 1,150 px tall, so the second and third answers need a scroll.

**Still open.** Phase E national questions should reuse this page with a national masthead. Reading tests with new players are still needed.

### Options considered

| Option | Idea | Best at | Watch for |
| --- | --- | --- | --- |
| 1. Front page | The event is a newspaper. Each answer is a clipping, and on desktop it previews tomorrow's headline. | Most character | Headlines need room, so phones leave them out |
| 2. Answer cards | Answers use the collector card layout from the hand | Most consistent with the rest of the game | Less of a change of scene |
| 3. Live cross | A TV report. Each answer has a bar from losing to winning votes, with bigger dots for likelier results. Select, then confirm. | Clearest comparison of risk | One extra tap. Power does not fit on the vote bar |
| 4. Tabloid splash | Ad strip, reversed masthead, big photo, then a huge capital headline. The answers are three short stories. | Closest to a real tabloid, and the most fun | Each event needs its own punchy headline. Capitals are allowed only inside the newspaper. |
| **5. Broadsheet (chosen)** | Serif masthead with a small ad either side, a lead story and three ruled columns | Calmest to read, and it uses existing event titles | Less colourful |
| 6. Picture paper | Promo strip and coloured masthead. Every answer has its own photo, headline and story. | Most visual | Needs three photos per event |

Options 4 to 6 use an invented paper, The Dickson Advertiser, with invented ads. They follow general newspaper conventions and copy no real masthead. The paper's name follows the player's seat. On phones the page runs about 900 px tall, so the last answer may need a short scroll.

Boards are on the [visual directions canvas](https://claude.ai/artifact/D7Y4iJHdFrGVMwEqsD5fdZ), page “Between-turn events” (private to the owner until shared).


**Cards step heading (22 Dec, draft A "Ticket")**
- The middle column opens with a gilt "Your ticket" eyebrow (or "Your campaign" nationally), then one heading, "[Member] in [Seat]", then "with [Leader] as leader".
- The facts sit in chips: days, areas, office and a difficulty chip coloured from easy to long shot.
- On computers, "Candidate" and "Leader" tags sit under the cards. On phones, the dock shows both faces beside "Next: The Race".
- Both cards are the same size. Tapping the back card brings it forward, and tapping the front card lifts it.

## 2G. Election night | Live count, rating and achievements (beta, local seats)

Election night should be the moment players play towards. In beta local campaigns, the old results card is replaced by `Night.tsx`, which is draft A (Tally Room) with the booth map from draft B and the achievements from draft C.

**Live count**

**Graphics pass (22 Dec): draft A "Network Broadcast", with C's rating and achievements.**
- **Header:** a LIVE strip with the seat, its state and holder, and the clock, then a counted rail ("43% counted · 18 of 40 polling places").
- **Score panel:** a sports-style panel for the two-party count, with a colour strip per party, the candidate, a ▲▼ swing tag since the last booth and a 50% line.
- **Blocks:** news-style speed controls, then slanted yellow tabs over the House, first preferences (a party chip plus a labelled bar) and the results wire.
- **Campaign rating:** after the count, a white card with a grade ring and a percentile track marking "You", plus result, par, against par and booths won.
- **Achievements:** hexagon badges with "New" tags.

- A TV-style panel shows "Live · seat", a ring for the share counted, and a clock running from 6:00 pm to about 11:40 pm.
- Labor and their final opponent each have a tile with a rolling two-party share. The side in front has a gold ring.
- A tug bar has a white 50% line, and first preference bars drift towards the real figures.
- A feed shows the last four polling places to report.
- **Booth map:** every booth is a hex tile on the seat map, placed half by true position and half by rank so suburbs don't crowd into a corner. Pre-poll centres and postal votes sit in a strip below. A tile fills in the party colour as it reports, shaded by margin, and anyone can tap it to see its result.
- **The call:** a gold banner "Labor retains [seat]" sweeps across once the count is 45% done, the lead is at least 1.2 points and it never changes back. Confetti fires on a Labor win.
- While the count runs, the top bar follows the live count ("Counting · 43%") and hides the primary toggle, so the result isn't given away. "Skip to result" jumps to the end.
- Each night plays once. Reopening a finished game shows the settled screen, as does the Instant pace.


**Zooming map (22 Dec):** the count map is the seat's own illustrated map, painted once to an image so zooming stays smooth on phones, with its real border on top.
- The camera flies to each of the first eight polling places as it reports, then pulls back to the whole seat for the rest.
- Once the seat is called, the map zooms out to the nation. Every seat is declared from east to west, and the House fills in the sandbox's chamber layout: Speaker, government bench, opposition across the table, crossbench round the curve.
- Buttons for 1×, 2× and 4× speed and Skip sit at the top of the panel.
- Finished nights can switch between the seat and the nation.
- **Broadcast pass (22 Dec):**
  - The whole count panel uses the news look: navy panels, yellow label tabs, flat party blocks and heavy capital lettering.
  - The House panel sits under the map, above first preferences.
  - The panel keeps one width (`contain:inline-size`).
  - For phones, the local map is a single image layer moved with a CSS transform (GPU zoom), and the national seats are drawn only once the count leaves the seat. No SVG filters run while the map moves.
- **TV look (22 Dec):** flat election-coverage colours: pale grey land, white roads, strong blue water and a thick shadowed seat border.
  - A red LIVE bug (FINAL when settled) sits in the top left.
  - Each declared booth slides in as a lower third, with the booth name on white and each party's share on its own colour.
  - A news ticker runs along the bottom: booth results during the count, then seats as they are declared.

**Where booth figures come from (`night.ts`)**
- The seat total is the real count.
- Booth figures are spread around that total using:
  - a seeded seat-wide lean in a random direction
  - area standing (1.5 points a step)
  - noise
- They are then pinned so they add back to the total exactly. Postals lean away from Labor.
- Booths report in this order: outlying booths first, pre-poll centres from about halfway, postals last. About half of 53% wins trail at some point, which gives the night its comebacks.

**After the count**
- **Campaign rating:** a gold medal with a grade from S to F against par, plus stars. Par is an average campaign in that seat (the adaptive policy), and the ranking spread covers every policy. Both come from `balance-h2-stakes.csv`, at 100 seeds each.
- **How you compare:** "Better than X% of [seat] campaigns", with a histogram that marks "You". Rows show the result, par, the difference from par, polling places won and the best booth.
- **Achievements:** a corkboard of eight pinned notes:
  - Held the Line
  - Comeback
  - Clean Sweep
  - Over Par
  - Preference Whisperer
  - Photo Finish
  - Landslide
  - Every Booth
  - Bigger Mandate (reach the Margin Goal in a safe seat)

  Notes earned tonight glow and say "New". Ones not yet earned are grey with a lock. Achievements are saved in this browser (`campaign_v2_achievements`).
- The full count (first preferences and preference flow) is folded under "Full count".

**Motion:** every movement is gated on `:root[data-pace]:not([data-pace="0"])`. With Instant pace or reduced motion, the screen opens settled. Party colours are used only for parties.

**Layered map and PC stage (23 Dec):**
- The map is a stack of finished pictures under one camera, each sharp at its own height. Pins are small elements above it. Nothing is drawn while the camera moves.
- Each booth stop and the whole-seat view get their own street picture at full screen sharpness, painted while the stop before is on screen.
- Once the count ends, the streets are trimmed to the seat's border and the neighbours' colours come right up to it.
- Party colours are pale up close, where they fill the screen, and return to full strength as the camera pulls out.
- **Parties:** the Coalition is named and coloured by its member party in each seat (Liberal, National, LNP or CLP). Only the House total says Coalition. First preferences and the results wire use white party icons (`partyMarks/`, made from the main game's small icons). Parties without an icon keep their letters.
- **PC (981 px and wider):** the map fills the left of the screen and stays put. Results scroll in a column on the right.
- The camera waits on each of the first eight booths while its card shows, then flies on. Later booths are counted from the whole-seat view.
- **Zoom out:** the seat shrinks into a plain national map with a gold tag marking it. Seats are then declared state by state, with a "Now declaring" caption. Wide maps also show boxes for Sydney, Melbourne, Brisbane, Perth and Adelaide.
- Phones pull back to the east coast first, then the whole country.
- When the night is over, PC players can wheel to zoom, drag, and hover for seat names. The seat and nation buttons remain.
- The top bar hides the House tally until the count ends, so the result isn't given away.

### Pie, House bar and logo (23 Dec 2026)

- **One thing each:** the pie shows your vote, the bar shows the House. They never repeat each other.
- **Pie** (`VotePie.tsx`): the brass ring, ticks, pointer and centre dot stay. Each share is set into its slice like a dial figure: tinted from the slice colour, cut in at the top edge, with a smaller decimal. PCs show one decimal in the two-party view. Thin slices have no figure.
- **House bar** (`Tug.tsx`): sits in the same dark well as the view switch, with chips like the day track and the same cream pointer as the pie, marking 76. Labor on the left, the middle, then the Coalition. Icons, then numbers, drop out as space runs short.
- The score note ("Behind by 3.24") sits under the candidate's name. Phones show it under the bar as "Dickson −3.24".
- **Election night:** the bar starts empty and fills as seats are declared, so it never gives the result away.
- **National campaigns:** the pie shows the national two-party or primary vote.
- **Logo:** Capital Hill, Parliament House and its flag mast in gilt, with "Campaign ’28" and "The Race for Canberra". The subtitle is hidden on phones.

### Loading screen (23 Dec 2026)

- Covers the board from Start Campaign until the map is really on screen (`Loading.tsx`, `mapReady.ts`). The seat's outline draws itself in gilt, or all of Australia for a national campaign, above the candidate, the scenario and one tip.
- A 21-chip track fills with real progress: boundaries, seat colours, streets. It shows for at least 0.9 seconds so it never flashes, and lifts after 8 seconds whatever happens.
- The card deal waits behind it and plays as it lifts. Reduced motion drops the drawing and the fade.

### Party names (23 Dec 2026)

- Use a party's everyday name wherever a player reads it: Greens, never GVIC or GRN; Nationals, never NP. `partyWord` in `partyColours.ts` turns any filed code into the name.
- LNP is the exception, because that is the name on the ballot. Small logo tiles and the map's tightest state labels may keep initials for parties without a logo.
- Long names get smaller type on the pinned note. They are never shortened or cut off.

### Title case (23 Dec 2026)

- **Title Case:** headings, buttons, tabs, field and section labels, and the names of cards, options, decisions, parties, achievements and results ("End Turn", "Starting Conditions", "Election Night", "20 Days to Go").
- **Sentence case:** full sentences, hints, live status lines and measurements ("Ahead by 2.6 points", "Labor after preferences", "7 fresh next turn", "Within 2 pts").
- Short words (a, and, by, for, in, of, on, the, to, v) stay lower case unless first or last.

### XYZ News live stream (29–30 December 2026)

The navy broadcast panel is now a video page. Local and national nights share it, so everything below holds for both. `LiveStream.tsx` and `liveStream.css` have the page; `broadcast.ts` has the figures; `LiveScreens.tsx` has the screens inside the studio.

**The page.** The site is **telly**, a video site invented for the game, with its own logo, search box, viewer count and channel row. The channel is **XYZ News**, the sandbox's broadcaster, with 1.2M subscribers. Neither the ABC's nor YouTube's name, logo, colours or wording appear anywhere, on screen or in the code. The page sits on the leadership challenge's laptop on a computer, and inside an iPhone on phones.

**The studio** is one picture, `assets/img/night/studio.webp`, drawn by `tools/night-art/studio.py` with the room behind it. It is laid out at 1280 × 720 (760 × 427.5 on a phone) and scaled by `--fit`, so nothing inside it reflows. The big screen on the left carries the map or any screen from `LiveScreens.tsx`; the second screen on the right carries the panel that would otherwise sit beside a presenter. There is no presenter and no invented person on camera.

**Accuracy.** Seats are called, never declared. Holds and gains are against who holds the seat now. A state has no swing until all of it is called. The 2025 state votes are the AEC's final figures. The lower third names the seat, the state, GAIN or RETAIN and the two-party line; it uses **party logos, never faces**. The ticker under it carries seats won by party and the clock in AEST.

**Live chat** (`chatter.ts`). Every viewer is invented, with an invented handle and colour.

- Lines are written for six moods — ahead, close, behind, won, lost, hung — in four tones: kind, critical, mean and funny. The chat deals them so each tone gets its turn and nothing repeats until its pile runs out.
- **You react as your candidate**, with their face and a verified tick, and **only ever with emoji**. Nothing is ever put in a real person's mouth. The chat answers the reaction a beat later, and mashing the buttons gets its own lines.
- Viewers use your **first name half the time and your surname the other half**, chosen per line; one line never uses both.
- **Mean lines are about the campaign and the count only** — never looks, family or private life — and claim nothing as fact. The same rule holds for the comments.
- `chatter.test.mjs` checks that every mood has every tone, that no placeholder is left in a line, that two campaigns do not get the same comments, and that the first name and surname come up about as often as each other.

**Your Results** is the second tab beside Live Chat, and the page a video site shows the person who made the video (`liveResults.css`, light, Inter, no navy or gold inside it):

1. **Hero** — your face, the headline in plain words ("Richard Marles holds Corio"), and a Won, Lost or Hung pill.
2. **Campaign Rewards**, then for a national night the sentence about your goal and the verdict.
3. **Stats strip** — Final Vote with its difference from par, Booths Won, Grade; then your count drawn against a typical campaign here, and "Better than X% of [seat] campaigns".
4. **Achievements** as round channel badges, locked ones grey.
5. **Full Count** folded away, then the seat lists or state tables on a national night.
6. **Comments** — four, one per tone, with like buttons, handle and "24 minutes ago".

On a computer the results sit beside the video; on a phone they come under it. The actions sit at the bottom.

**New Campaign** (`playAgain.ts`) fades the page out, clears that campaign's save, and goes back to the main menu, so the same seat or leader offers Start Campaign rather than View Result. Rewards, achievements and Past Elections are kept. After a hung national result the button appears only once a government is formed, so a campaign can't be cleared mid-talks. Replay Seed still restarts the same campaign in place. `play-again-browser.py` checks both nights at 1440 and 390 px.

## 2H. Wikipedia on Election Night

**First release · local beta.** The broadcast remains the default. Select Wikipedia once both counts finish. On phones, Election Night returns to results. Desktop also has Expand and Collapse.

**Implementation notes**

- `WikiStage.tsx` keeps the map mounted. `WikiReader.tsx` loads an isolated document on demand. `wikiBuild.mjs` extracts the sandbox infobox, its styles, PNG export and the PM list from source at build time. Review the extraction boundaries and rebuild after changing the sandbox. No second House simulation runs.
- `wikiLayout.js` follows the [2025 Australian federal election](https://en.wikipedia.org/wiki/2025_Australian_federal_election) article hierarchy. A linked lead precedes Background, Electoral system and Results. House of Representatives, Seats changing hands and Senate sit under Results. Minority outcomes add Aftermath and Formation of government. The contents menu links to both articles and opens collapsed phone sections.
- The House table compares the final campaign count with 2025. The division table compares the winning groups in the sandbox's `TCP25` counts with the current campaign. It groups Coalition partners and independents, so it does not measure individual MP turnover. External links explain real terms and historical results. The 2028 figures and subsequent timeline are simulated.
- `wikiBridge.js` joins divisions by name and uses the completed campaign's weighted primaries and TPP. The Senate count, registration and turnout are sandbox estimates. The interim government model in `wikiStory.js` is confined to the local election reader. It leaves the national game's objectives and the sandbox unchanged.
- A build-scoped record stores the turnout estimate, generator inputs, random salt and selected variation. Variation zero reproduces the original. The beta uses a separate PM record book. A new beta build resets campaigns as usual. Completed saves replay the same polling, preference and voter group inputs as the active desk.
- The first article includes local first preferences, the preference agreement, final pair, comparable swing and best booth where available. The campaign supplies the player's name and parties for opponents. The broadcast map stays on the first page. The sandbox-only polls shortcut and by-election cards are omitted. Full article export, additional local details and archives remain later work.

Follow the [roadmap stages](ROADMAP.md#wikipedia-delivery-plan). Start with the local Election Night screen in §2G. Reuse the same article when the national campaign receives its own election night. Leave the standard game, classic collection, sandbox behaviour and campaign balance unchanged.

### WIKI-1 · A second page in the left window

Let the player watch the count, then read how the election is remembered and who governed over the following decade. A narrow loss should leave as much to discover as a landslide.

In `Night.tsx`, keep `NightMap` and its electorate/Nation controls on the default **Election Night** page. Put the Wikipedia tabs with a serif W beside it in the left stage. **Since 30 December 2026 there are three of them** (`wikiViews.ts`), each with its own address in the bar: 2028 Election (`/wiki/2028_Australian_federal_election`), Prime Ministers (`/wiki/List_of_prime_ministers_of_Australia`) and Past Elections. One article shows at a time; the reader keeps all three in the same document and the browser tab chooses between them, so switching never reloads or rerolls. Only the first tab carries the New badge and the waiting spinner. On a phone the tab strip scrolls sideways and keeps the open tab in view. In-page navigation is now just Article, Read and Tools, and the contents menu lists only its own article's headings. My Collection → Past Elections has the same three tabs. Keep the tab visible but locked while counting. Unlock on `settled` (local count and national declarations complete), including Skip and completed saves. Never switch automatically or reveal partial future results. Preserve the camera, selected map, count, achievements and scroll positions when switching. Returning must not replay the count or grant rewards twice.

**Desktop draft · Wikipedia selected**

```text
┌──────────────────────────────────────────────────────────────┬─────────────────────┐
│ Election Night [W 2028 Election][W Prime Ministers][W Past] │ Final Results       │
├──────────────────────────────────────────────────────────────┤                     │
│ 2028 Australian federal election                            │ Electorate result   │
│ ──────────────────────────────────────────────────────────── │ Campaign rating     │
│ Article                                         Read  Tools │ Margin goal         │
│ From Wikipedia, the free encyclopedia                       │ Achievements        │
│                                                             │                     │
│ Opening, election date and outcome   ┌─────────────────────┐ │ House of Reps       │
│ Background and electoral system     │ Sandbox election    │ │ First preferences   │
│ Results and House table             │ infobox, unchanged  │ │ Full count          │
│ Seats changing hands and Senate     │                     │ │                     │
│ Aftermath and government formation  └─────────────────────┘ │ New Campaign        │
│                                                             │ Replay Seed         │
│ (Prime Ministers and Past Elections are tabs of their own,  │                     │
│  each with its own address, title and Tools menu.)          │                     │
└──────────────────────────────────────────────────────────────┴─────────────────────┘
```

Keep the existing navy and gold game controls outside the white article. The desktop results rail stays usable alongside the independently scrolling left document. Expand temporarily fills the desk and restores the split view on close. Support keyboard navigation, visible focus, 44 px touch targets and reduced motion. Use a short 150–180 ms fade at normal speed and an immediate switch at Instant. No animated typing or repeated number reveals.

**Article style.** Follow the [2025 election](https://en.wikipedia.org/wiki/2025_Australian_federal_election) and [2010 hung parliament](https://en.wikipedia.org/wiki/2010_Australian_federal_election) articles. Use sentence case for article titles and sections, Title Case for game controls. Use a regular 30–34 px Libertine or Georgia heading, 23–25 px section headings, thin grey rules, 16 px sans-serif body text at 1.6 line height, dark ink (#202122) and blue links (#3366CC). Bold the article name on first mention. Provide working section links only. Keep a visible “Simulated history” label in the frame and on exports. Never invent citations.

**Phone draft.** Tab strip (scrolls sideways) → title and attribution → opening paragraph → centred sandbox mobile infobox → remaining paragraphs → collapsible sections → second article title → PM list. Since 30 December 2026 the PM list and Past Elections are tabs of their own, so each phone page holds one article. At 850 px of available article width and above, float the infobox right. Below that, centre it. Below 650 px use a single column with the article occupying the results area. Keep results accessible via Election Night. Only the wide PM table scrolls sideways. A vertical swipe must never change pages. Clear the infobox before the second article begins.

### WIKI-2 · One final election record and the exact sandbox infobox

Capture the full final `house.ts` result in `Table.tsx` before it is reduced to the map’s name, winner and state rows. Keep the campaign ID, seed, scenario, actual election date, leaders, incumbent, player, party identities, all 150 division results, winning and defeated MPs, preferences, margins, weighted primary and two-party votes, seats, comparison baselines, government arrangements and significant events. Give `Federal.tsx` the same contract when its results screen is upgraded.

- Reuse the national sandbox renderer in `assets/js/app.js` → `renderArticle()` → `.qf` / `.wpib`. Extract shared rendering and scoped styles or isolate the renderer. Avoid booting a second simulator, running a fresh House forecast or reading a previous sandbox run.
- Require **1:1 visual and functional parity** with the sandbox for identical inputs. Preserve flag, date navigation, party grouping and order, portraits and crops, leader seats, totals, changes, primary votes, TPP, Senate table, diagrams, maps, PM before/after, links and download. Use the sandbox’s own two- and three-column rules. Compare screenshots at equal container widths.
- Use Saturday 29 April 2028 for this scenario. Compute swings from the appropriate previous election. Source enrolment, turnout, absolute votes and Senate results from compatible sandbox calculations using the campaign inputs. Save once. Mark missing information unavailable until supported. Do not turn percentages into invented counts.
- Require 150 seats in total and 76 for an outright majority. In a hung House, automatically compare confidence and supply agreements before generating the PM list. Count elected parties as blocs and independents individually. The Greens favour Labor and One Nation favours the Coalition. For other members, combine a party lean, local Labor and Coalition primary votes and a small campaign-seeded variation. These are game assumptions, not predictions of any member's behaviour.
- Compare the political cost of each combination, rewarding compatible partners and avoiding redundant signatories. Weigh each side's own seats and national two-party vote. Prefer a deal reaching 76. If neither side can do so, simulate a Speaker from outside a 75-member bloc and report the 75–74 floor vote. Support MPs keep their own seats and party identity. Never count them as government wins.
- Explain the agreement in **Formation of government**. If the incoming leader lost their seat, select a retained parliamentary colleague, favouring senior MPs. Use that PM in the infobox and the list. Future rerolls preserve the agreement. This is an interim rule until interactive negotiations and party-room succession arrive.
- On wider screens, keep the end of the article alongside the longer infobox as it scrolls. The PM list begins below both. On phones, keep the lead above the infobox and let the reader jump directly to the other sections.

### WIKI-3 · Write the election article from the result

Generate four to six original paragraphs, roughly 220–400 words, in neutral Australian English and past tense. Start with polling day, the 49th Parliament and seats contested. Then cover the government, opposition, leaders and term, seat changes, national vote and swing, crossbench and significant contests. Include historical comparisons only when verified. Avoid second person, card mechanics, scores and claims about events the player never triggered.

> **Illustrative lead for a Labor hold.** The **2028 Australian federal election** was held on Saturday, 29 April 2028, to elect members of the 49th Parliament of Australia. The incumbent Australian Labor Party, led by Prime Minister Anthony Albanese, was returned for a third consecutive term with a reduced majority.

Branch on incumbent returned, change of government, a bare majority, minority government or an evenly divided House. Distinguish a seat majority from a two-party vote victory. Use the actual leader, including alternatives, and resolve defeated leaders before announcing succession. Separate known results from later developments.

Give every player a short account under **Notable results** with their electorate, candidates, margin and swing where available. Handle missing the final two correctly. Promote a contest to the lead only if it changes government, unseats a leader or meets a verified significance threshold. Use recorded booth results and campaign events for local detail. A player can lose locally while their party wins nationally, or vice versa.

### WIKI-4 · List of prime ministers of Australia

Begin a distinct second article below the first with its own full-width title, rule, attribution and introductory paragraph. Reuse [the sandbox generator](../assets/js/pm-list.js) and its rendered list **1:1**, including historical rows, portraits, terms, deputies, parties, highlights, spills, retirements, election outcomes, minority arrangements, records, notes, downloads and Re-roll Timeline. Keep its probabilities and ten-year horizon through 29 April 2038.

Adapt the sandbox’s `window.__pmInfo` inputs to `pmListHTML(info)` using the same election record. Include outgoing and incoming PMs, party IDs, seat and chamber, coalition partners, confidence and supply, opposition, minor parties and the lists of retained and defeated members. A defeated MP must regain parliamentary eligibility before taking office.

Persist the original generated future, article version, selected variation and generator inputs against the completed run. The sandbox uses a session salt, so the campaign seed alone cannot guarantee the same timeline. Switching tabs or reopening must never reroll. There is no reroll in the beta (removed 30 December 2026). Load this work after the count, outside the live turn loop.

### Release checks and follow-ups

- Test 76 seats, a landslide, opposition victory, hung and minority outcomes, opposite local and national outcomes, leader defeat, alternative leaders, a minor-party breakthrough and winning seats while losing TPP. Compare the map, article, infobox and PM list against one final record.
- Check 320, 390 and 1440 px, keyboard, reduced motion, Skip, reload, repeat visits, expand, reroll, restore and downloads. Verify sandbox parity and unchanged standard play.
- **WIKI-5** expands campaign coverage, debates, state tables, the sandbox seat infobox and aftermath as evidence becomes available. **WIKI-6** adds archives, full article export and campaign comparisons. Later ideas include linked biographies and a playable negotiation phase.

## 2F. The campaign screen | Full map, hand and news

![The campaign screen on a desktop and a phone](full-map.jpg)

**In beta for both campaigns, on every screen size.** Chosen from three phone drafts because the map was too small and the cards too tall. It also delivers most of [M2](MAP-BRIEF.md#9-order-of-work).

### Map

- The map runs edge to edge. Stops and the electorate office are always framed in the clear space between the tools and the cards.
- Each numbered pin shows its place name on whichever side has room. The rival's pin has a flag.
- Tapping a pin plays its card. The number on the card matches the pin.
- A black and gold dotted line runs from the office to the chosen stop. National trips start from yesterday's seat.
- The map button tucks the cards away to show the whole map, with search, layers and zoom on a phone. Tapping a plan slot brings the cards back.

### Hand

| | Desktop | Phone |
| --- | --- | --- |
| Cards in view | Every Venue, Diary and Crew card in three fans | One fan, with three photo slots to change type |
| Locked slots | Dashed card with what it needs | Same |
| Pin | Button on hover | Hold the card |
| Plan details | Click the plan name | Tap the plan name |

- The fan tilts 1.8 degrees, or 2.5 on a phone. The middle card is straight.
- Stamina is a row of hexagon cells. A cell goes dark when it is spent. Up to 15 cells fit on one line.
- A Diary card that matches today's issue says “+9 today”.

### News ticker

- It replaces the Today line. Headlines scroll at about 48 px a second: today's issue, the rival, the seat or closest race, the House forecast and the next date.
- The figure that matters most today stays still at the right, such as “Local +9”.
- A tap opens the day's briefing with each story in full. It pauses under a pointer or finger.
- An urgent alert covers the headlines in gold until the player taps it. It then joins the headlines. It returns only if the problem goes away and comes back.
- With animation off, one headline shows at a time and changes every 6.5 seconds.

### Into the dispatch

- On End turn the three played cards lift where they are while the rest of the hand drops away.
- When the dispatch opens, each card makes one move into its tile at a single scale, trimming to the tile's shape on the way. The tile fades in under it as it lands. Nothing squashes or pauses halfway.
- The next day's hand stays out of sight until the dispatch closes, then deals in.
- Played cards keep their colour while the dispatch scores them.

### The campaign build page

- One page, three columns: a dark seat finder, the card table on felt (the dispatch's look), and a cream race dossier clipped to the table. On phones the columns are swipe steps with a dock.
- Gold is the action colour: the role switch, the chosen ticket, the chosen seat on the map and Start. Party colours appear only for parties (chips, map tints, the meter).
- Cards are the existing trading cards; the leader sits behind the candidate, both slightly turned.
- Every entrance has a reason: things rise, deal or draw in once, then stay still. Only Start keeps a slow glow.

### The rival's bus

- Purple (#6b4fa0) whichever party, with a cream edge: the one map colour that is neither a party nor the house brass. It sits up and right of the rival's numbered pin and replaces the old flag on that pin.
- It drives in from yesterday's stop after the report closes, 600 ms, eased in and out.
- Tomorrow's forecast: a dotted purple trail to a dashed cream pill with a small bus and “Tomorrow?”, gently pulsing. It appears only with a full plan.

### Areas on the map (M3)

- Area borders: dotted ink lines (2 px, 50%), quieter than the seat boundary.
- Area names: Fraunces italic, about half-strength ink with a cream halo, 19 px on desktop and 15 px on phones. They sit behind pins and never take taps.
- Far areas: a faint warm shade and a small dark chip, “+1 stamina”. Near areas carry nothing extra.
- Venue cards add the area to the venue type (“Road trip · Strathpine”).

### Standing signs (M4)

- A campaign sign: Labor red board with a cream stripe on a brown stake, 19×25 px, up to three on a cream chip under the area name.
- New sign: springs up from the ground, 400 ms with a slight overshoot, staggered 120 ms. Lost sign: tips over and fades, 300 ms. Both wait until the report closes and follow the motion setting.

### Everyday decisions

- Same tiles as the other decisions, each with its own emblem (stamina, reach, paper, pressure, risk, Unity, Support, votes, funds, travel, pitch, clock).
- A decision that needs a seat carries its own picker in the tile (Marginal seat, Second seat), listing only valid seats.
- Extra volunteers shows on the stamina bar as one more point, not as a cheaper plan.
- In the dispatch bar, Doorknock blitz is its own Won piece, Press release labels the brief piece, and Shadow the rival relabels the rival piece.

### The dispatch: card table

Chosen from three drafts (front page, map debrief, card table). Built in `Resolution.tsx` (beta branch), `ledger.ts` and `dispatchTable.css`.

- **The table.** A dark, warm felt panel. Top to bottom: verdict ribbon (gold for gains, grey for flat, orange for setbacks), date line, headline and one-line subhead, then the three played cards fanned (outer cards tilted 3°) with their reach in a chip above each, and the combo as a gold-ringed tag under the fan. The flight lands on the tilted cards, turning with them.
- **How today added up.** One plain sentence first (“Your stops won 36 reach, but leaving the rival unopposed cost 43.”). Then two bars on one scale: **Won** and **Lost**, each with its total at the end. The shorter bar is topped up with a hatched block marked **Net**, so the difference is the thing you see. Card pieces use the card-type pastels, matching the chips over the cards; the combo is gold; the rival is the strong orange; other losses are light orange. Pieces name themselves only when there is room; the legend under the bars always names every piece with its number.
- **One tip.** When the biggest loss is the rival left unopposed, a single line says how to cut it.
- **Net row.** Net reach and what it did to Labor's primary, then small notes (risk check passed, built-up rival pressure, early voting).
- **Result in the footer.** The new two-party figure, its change, the seat line and the House count sit in the footer beside Next, so the answer is always on screen without scrolling.
- **Also today.** Candidate and leader cards, milestones, the swing map and the national report follow as cream papers on the table: one stock, one radius, a thin gold or orange edge only for good or bad milestones.
- **Motion.** Pieces grow into the bars as each step scores, legend rows brighten as they count, and the sentence, tip, Net block and net row arrive with the poll. Scoring runs a little slower than the standard game (about 2.4 s) so each piece can be read. All of it follows the motion setting.
- **Phone.** Full screen, cards three across, legend in one column, footer shows the result over Replay and Next.

### Decisions and tags

Chosen from three drafts: the panel from A, and the tags from C.

- **Button.** A scales icon with brass hexagon tokens like the stamina tokens: an orange hexagon with “!” for a today-only question, and a brass one with the number of decisions ready to queue. The figure sits in the exact middle of each hexagon. Under 1320 px wide, and on phones, the word goes and only the icon and counts show. Once something is queued, the counts clear and a tick shows.
- **Counts move.** A count pops in when it appears, bumps and rolls its number when it changes, and shrinks away with a small hexagon ring when it clears. The orange token glows gently. All of it follows Normal, Fast and Instant, and reduced motion.
- **Panel.** It slides in from the right under the news ticker on desktop, and up from the bottom on phones. The today-only question comes first with both answers side by side. Next come the decisions ready now, each with its icon, Power cost, effects, uses left and a Queue button. Locked ones fold under “Not yet”, each saying what it needs.
- **Tags.** Small tags sit on the thing that needs you: “Hearing Fri” on the Diary group, “−5 if ignored” on the rival's stop, and a gold plus on Unity or Support when a decision can raise it. Tags are local only for now.

### Still open

- Tags for party leader campaigns.
- On iPhone, Safari's tap highlight drew a large box around a tapped seat. It is switched off on the beta map.
- Test on real phones with new players. Watch whether they find hold to read, and the map button.
- Cards cover the bottom of the map. National seat counts are small on a laptop, and shrink to state names on the shortest phones.

## 3. Balance evidence at Phase D

Opening forecasts come from the empty campaign in `leadership.ts` and `house.ts`. These are fictional scenario baselines. Other seats include all parties and independents outside the two major blocs.

| Scenario | Labor | Coalition | Other | Majority position |
| --- | ---: | ---: | ---: | --- |
| On a knife edge | 75 | 64 | 11 | Labor needs 1, Coalition needs 12 |
| Labor recovery | 81 | 59 | 10 | Labor starts 5 above 76 |
| Coalition surge | 62 | 77 | 11 | Coalition starts 1 above 76 |

**The main balance question is what “On a knife edge” promises.** It currently puts the government on the brink of losing its majority. A Coalition majority is a much longer climb. Until negotiations exist, denying Labor a majority still leaves a hung House unresolved. Count that result separately. If the goal is a close race for either leader to govern outright, trial a separate competitive baseline and compare it with the preserved incumbent-defence scenario.

The following results were reproduced on d23aa10. Five shared seeds (0–4) × three scenarios × two playable parties × three strategies give 90 full campaigns. Each party column is a separate player campaign against the rival. High turns count openings with **either** percentage at least 75 across all six party/scenario combinations per strategy.

| Strategy | Knife edge Labor mean seats / majorities | Knife edge Coalition mean seats / majorities | High turns out of 600 | Travel covers |
| --- | ---: | ---: | ---: | ---: |
| Early recovery | 74.0 / 1 of 5 | 65.6 / 0 of 5 | 0 | 0 |
| Adaptive responses | 75.2 / 3 of 5 | 66.6 / 0 of 5 | 6 | 0 |
| Prioritise organisation | 74.8 / 1 of 5 | 63.8 / 0 of 5 | 131 | 45 |

The Coalition won all 15 Coalition surge trials as the player and none of the 15 knife-edge trials. Adaptive Coalition campaigns gained 2.6 seats on average from their knife-edge opening. The final tally alone would hide that improvement. Organising reached a high track on 21.8% of turns but did not produce more knife-edge majorities. Only one opening across 1,800 turns had low Unity. The scripts barely exercise recovery under pressure.

**Limits.** These are scripted checks with shared seeds, not independent estimates of human win rates. The policies vary several decisions at once. The script counts high tracks even if the current hand cannot use them. It does not deliberately buy Public hearings. Its action counts cannot establish whether human players understand, ignore or prefer an option. The current national rival plays without holding spares. The older Dickson script does not enable the full beta economy.

## 4. Balance work in delivery order

| Checkpoint | Work | Evidence needed before moving on |
| --- | --- | --- |
| B1 · Complete | Preserve seeds 0–4. Log one row per run with revision, party, scenario, policy, seed, start/end seats, gap to 76, home result, hung House and winner. Capture turns 1, 5, 10, 15 and 20. | Reproduce the table above. Replaying an order log gives identical totals. Expand to seeds 0–99 for 1,800 national campaigns. Report median and spread alongside means. |
| B2 · Separate the starting map from campaign strength | Compare the empty forecast, a no-visit control with the same headlines, and both parties under matched strategies. Track marginal seats available within 1, 3 and 5 points. Test targeting, repeat visits and hold use before altering polls. | Report gains relative to each opening. Preserve the direction of the two asymmetric scenarios. If both sides cannot contend on the proposed competitive map, trial one baseline change at a time. |
| B3 · Test the economy in both roles | Count turns high, actions legal, offered, chosen, skipped and blocked by cost or timing separately. Track PP wasted at cap, stamina, holds, promise defaults and Crew slots. Add low-Unity starts at 15, 16, 30 and 31. Test 74 and 75 for both tracks. | A legal plan remains possible. Investigate four consecutive low turns despite recovery. Aim for each track to change a real choice two to five times per run. Ask players which decision changed and why. |
| B4 · Cards, traits and replayability | Run reach-first, risk-aware, organisation-first and adaptive policies. Add a beta local harness for all four seats with sitting members, then swap one trait at a time. Compare identical hands and seeds with and without each effect. | Flag a card chosen on over 80% of affordable offers across multiple strategies for review. Inspect repeated openings, ignored cards, comeback rates and late-game costs. Check that one trait never fires twice. |
| B5 · During Phase E and before release | Compare events off, questions only, then questions plus debate on matched seeds. Test neutral, aggressive and cautious answers. Keep future seeds 100–199 for confirmation after tuning. | Separate event-driven seat changes from card and visit effects. Verify both leaders, reload safety and geographical scope. Capture phone and desktop feedback from new and returning players. |

The sample sizes and review thresholds above are proposed working targets. Record each change, its rationale, the before/after figures and a revert decision. If a high action is legal but overlooked, improve its explanation first. If rarely reachable even with deliberate preparation, test a smaller threshold or a stronger build-up card separately. If always selected when offered, examine the cost and competing options. Avoid changing starting polls, trait values and card prices together.

## 5. Next feature and later roadmap

**M5 and H5 are in beta.** Continue the collection, then new cards and national election night in [roadmap order](ROADMAP.md). The national story work below remains planned.

**Phase E · 4.2–4.3 / E5 / UI-5.** Audit the classic question bank, photographs and credit lines. Tag questions by office, topic, date, geographical scope and repeat eligibility. Start with one complete PM event and one opposition event. Save the pending question ID and the committed answer. Show a short response report with affected states or seat types, the political trade-off and any deadline. Use the existing preference count for all 150 seats. Avoid granting the same benefit through both legacy swing and a new track effect.

Proposed sequence — resolve cards, show dispatch, answer the national question, see consequences, advance. On turn four substitute a four-question debate for the routine question to avoid two mandatory interruptions. On turn 20 resolve the final answer before certifying the count. Keep optional Decisions independent. Confirm that reload, Back, replay and double-click cannot skip a required choice or apply an effect twice. Keep candidate-only play free of leader-only questions.

**Phase F** covers election night and negotiations (both in beta), verified branches, Party Room challenges, cabinet promises and collection features. **Phase G** expands the roster, electorates, start dates and tested polling baselines before release. Retain fixed scenario snapshots for reproducible balance tests even when live polling changes.

## 6. Engineering and verification

| Area | Start in campaign-v2 |
| --- | --- |
| Draw capacity and recovery thresholds | `attributes.ts` |
| Hand, holds, hearing swaps, local runs and comparisons | `hand.ts`, `cardRun.ts`, `compare.ts`, `Table.tsx` |
| National rules, AI, geography and results | `leadership.ts`, `tour.ts`, `federalAI.ts`, `national.ts`, `house.ts`, `TourHand.tsx` |
| Beta desk | `DeskBar.tsx` (top bar, panels, gallery), `News.tsx` (ticker, alerts and briefing), `Decisions.tsx` with `decisionBoard.css`, `ledger.ts` and `dispatchTable.css` for the dispatch (Decisions button, counts and panel), `DeskHand.tsx` (hand, stamina, plan bar), `field.css` (the campaign screen), `PlayCard.tsx` (hand card, report card and full card), `CardReader.tsx`, `cardRules.ts`, `Mod.tsx` (icons), `cardArt.ts`, `Outcome.tsx`, `deskMotion.ts`, `Ticker.tsx`, `desk.css`. Every rule in `desk.css` is limited to `.cdesk`, so it cannot reach the standard game. |
| Percentages, costs, dilemmas and promises | `attributes.ts`, `campaignEffects.ts`, `politicalPower.ts`, `localDecisions.ts`, `nationalDecisions.ts`, `dilemmas.ts` |
| Whose campaign it is, wording and colours | `sides.ts`, `partyColours.ts`, `members.ts`, `memberEffects.ts`, `otherLeaders.json` |
| Preferences and how-to-vote cards | `preferences.ts`, `groups.ts`, `HtvEvent.tsx`, `htvCards.ts`, `htv.css` |
| Local stakes and national stakes | `stakes.ts`, and `national` in `voting.ts`. National goals are `seatTargets` in `house.ts` |
| Election night, rating, Margin Goal | `night.ts`, `Night.tsx`, `NightMap.tsx`, `night.css` |
| The campaign office (Backbench Bargains) | `OfficeDesk.tsx`, `office.css`, `OfficeRoom.tsx`, `OfficeWall.tsx`, `officeScene.ts`, `office.ts`, `officeStock.ts`, `officeEffects.ts` |
| The live stream, its figures and its chat | `LiveStream.tsx`, `liveStream.css`, `LiveScreens.tsx`, `broadcast.ts`, `liveRows.ts`, `chatter.ts`, `nationalNight.ts`, `NationalNight.tsx` |
| Your Results and New Campaign | `liveResults.css`, `talks.css`, `collection/Rewards.tsx`, `playAgain.ts` |
| Wikipedia after the count | `WikiStage.tsx`, `WikiReader.tsx`, `wikiViews.ts`, `wikiBuild.mjs`, `wikiBridge.js`, `wikiLayout.js`, `wikiStory.js`, `wikiCoverage.ts`, `wikiArchive.ts`, `wikiReader.css`, `wikiStage.css` |
| Build page | `Build.tsx`, `build.css`, `progress.ts` (who can be picked) |
| Collection, packs and trading cards | `Leaders.tsx`, `collection/` (`TradingCard.tsx`, `cards.css`, `cardDossiers.ts`, `leaderDossiers.ts`, `Wallet.tsx`, `Packs.tsx`, `packs.css`, `store.ts`, `profile.ts`, `catalogue.json`) |
| Seat files and builder | `seatFiles.ts`, `map-tools/build-seat.py`, `check-seat.mjs`, `seat-shots.py`, `../campaign-geography/{play,local,edges}` |
| Existing local events and question material | `events.ts`, `questions.json`, `catalogue.mjs`. Check the original campaign assets for full coverage. |

Run from a full checkout with Node 22.18+ and the shared assets present. The benchmark was reproduced on Node 24. From the repository root run the following.

```sh
cd campaign-v2
npm ci
npm test
node_modules/.bin/tsc --noEmit
for policy in early adaptive organise; do
  node national-balance.mjs 5 "$policy"
done
```

There are 159 tests at 26 December 2026. The table in section 3 is historical and reproduces only on the pre-C2b rules. For a gameplay release, run `npm run build` and include the generated `../campaign-build/` with the source. Each production build changes the release stamp and resets beta runs. Keep classic saves and collection progress separate. Documentation-only edits need no game rebuild.

Serve the repository root with `python3 -m http.server 4917 --bind 127.0.0.1`. With Python Playwright and Chromium available, run these checks from `campaign-v2/` in a second terminal.

```sh
# Beta
python3 desk-browser.py 4917
python3 polling-browser.py 4917
python3 compare-browser.py 4917
python3 national-decisions-browser.py 4917
python3 beta-browser.py 4917
python3 national-night-browser.py 4917
python3 talks-browser.py 4917
python3 wiki-browser.py 4917
python3 past-browser.py 4917
python3 play-again-browser.py 4917
# Standard game
python3 board-browser.py 4917
python3 federal-browser.py 4917
python3 keep-browser.py 4917
python3 motion-browser.py 4917
```

`desk-browser.py` plays seven full 21-day campaigns from 320 to 1920 px wide. It fails on cut text, sideways scroll, overlapping controls, or a preview that disagrees with the dispatch. Add `--shots folder` to save pictures.

Keep new mechanics behind the beta switch while testing. Verify the standard route as well. GitHub Pages publishes from main. Verify the live release stamp and assets after deployment. Update this brief, the roadmap and the benchmark snapshot when a new balance baseline is accepted.

**Detailed references** · [Interface](UI-OVERHAUL.md) · [Card effects](CARD-EFFECTS.md) · [Decisions](DECISIONS.md) · [Original hand design](CARD-PLAN.md) · [Build notes](README.md)


### Build page top bar (21 Dec 2026)
- The brass hex emblem is the Campaign ’28 mark. Use it wherever the campaign needs a logo.
- Step progress is shown as brass hexes on a gilt track (done = gold with a tick, current = pale gold with a pulsing halo, upcoming = dark). Under each step is a single line saying what was chosen.
- Decorative motion (drifting contour lines, the glint on the rule) stays at an opacity of 0.2 or less and only runs when the pace is above 0.


### Starting conditions (23 Dec 2026, beta)

Three scenarios replace On a Knife Edge, Labor Recovery and Coalition Surge. Each opens on real 2026 polling. The sandbox's own projection spreads it across the 150 seats (`openings.mjs` writes `openings.json`).

| Scenario | Polls (Labor / Coalition / One Nation / Greens / others) | Opening House | Where the polls come from |
| --- | --- | --- | --- |
| Mid-Term Blues (default) | 25.2 / 24.7 / 25.7 / 13.5 / 10.9 | Labor 68, Coalition 49, One Nation 22, others 11 | The sandbox's weighted average to 5 December 2026 |
| Labor Recovers | 30.3 / 24.8 / 20.7 / 12.1 / 12.1 | Labor 86, Coalition 44, One Nation 9 | Mean of the January 2026 polls |
| Coalition Rebirth | 25.2 / 28.7 / 21.7 / 13.5 / 10.9 | Coalition 78, Labor 58, One Nation 6 | The December average with the sandbox's Coalition recovery (four points from One Nation) |

- One Nation can be the main rival in a seat. It is Labor's opponent in Corio and Rankin under Mid-Term Blues.
- Labor's gains come from the Coalition and One Nation in proportion. Labor's losses go to the Coalition.
- **Seats are about as hard as they would be in real life with those polls.** No seat gets a head start. Dickson is a long shot when Labor's vote collapses, and Sydney and Grayndler hold.
- "Par" on election night is set for each seat and scenario. To refresh after new polls: run `node openings.mjs`, then `STAKES=1 node b2-local.mjs 40 balance-openings.csv`, then update `BANDS` in `night.ts`.
- The build page shows the scenario's polls and opening House. The standard game keeps the old three.

### Local stakes (B2, 21 Dec 2026)
- **Points.** Seat figures are after preferences. The news "Overnight" line always shows both the headline swing and the slip, signed, to one decimal.
- **Momentum** uses the brass "hot" news style. It is never red or blue, because those colours are for parties.
- **Plan preview.** It names any correction in the order Momentum, then Hard ground, and only when the correction is 0.01 points or more.
- **Next, from the drafts:** a floor line on the seat meter and momentum chevrons beside the vote share. These are planned, not yet built.

### Primary first (H1, 21 Dec 2026)
- Where a result is shown with the B2 stakes on, the primary comes first and the after-preferences figure second: "+1.4 primary (+1.1 after preferences)". Phone short lines keep only the after-preferences figure.
- Preference counts list each exclusion as "{Party} out · Labor {share}%", to one decimal, in count order.

### How-to-vote cards (H3, 22 Dec 2026)
- **The cards are the sandbox's, not redrawn.** Markup is in `htvCards.ts`, the CSS is copied verbatim into `htv.css`, and they are drawn in a shadow root so desk styles can't reach them. Any visual change is made in the sandbox first and copied across.
- **Always the sandbox phone layout:** 338px wide, with touch-size ▲▼ buttons on every screen.
- **The player sees and edits only their own party's card.** The follow rate is a read-only prediction with a gauge, never a slider.
- **The deal sheet itself is desk style:** cream stock, gilt top rule, Fraunces heads, gold Print button. Deal changes are shown in green or brown, never party red or blue.

### Finishing third on election night (23 Dec 2026)

- When the player's candidate misses the final two, the count shows the two who made it, under their own names and colours, with the line "Henry Pike missed the final two."
- The rating still judges the player's own result.

### Margin Goal (24 Dec 2026)

- A seat has a goal when par is 55% or more in the chosen starting conditions. The goal is par plus 1.5 points, to the nearest half point, which matches a Strong Campaign.
- It appears as a cream strip under the race facts, at the end of the Count line in the news ticker, and under the rating on election night, green when reached.
- It changes no rules or results. Close seats have no goal, because holding on is the challenge.


## P4.0–P4.9 · Collection and inspection

Open My Collection from the Campaign ’28 heading. The binder supports favourites, missing cards, search, pack and rarity filters, and inspection of the filtered results. The permanent wallet and album live outside release-specific campaigns. The shared inspector uses the same canonical 340 × 475 px card face as Build, Pack Store reveals and turn dispatches, scaling the whole card uniformly when space is tight and leaving vertical room so the 3D flip never clips at the top or bottom. Show the card alone with no surrounding buttons: tapping or clicking the card flips it, clicking or tapping outside (or pressing Escape) closes it, and swiping or arrow keys step through adjacent cards. Preserve the separate candidate, leader and Vault editions. Use [the Build brief](BUILD-BRIEF.md#4-binder-and-store-re-skinned) for the rollout and backup rules.


### Campaign rewards

Show a receipt when both local counts finish or the final national dispatch closes. Finishing earns two Pack Tokens and 60 Dust. A local win or national majority adds 40 Dust. Meeting the margin goal (or retaining the seat when there is no margin goal) or reaching the national seat target adds two tokens and 50 Dust. A leader can meet a difficult target without winning government. A fresh campaign earns again. Practice, replayed seeds and revisiting results never grant extra rewards. The wallet lists the rules under Earn Tokens and Dust.

The first state pack should give the player at least one candidate they can immediately field with their existing leader or campaign manager. Keep card ownership separate from currency rewards. In My Collection, preview any available state or party pack and swipe across the seal or use Open. The first completed tear spends the tokens and secures all three cards, 40 Dust and twice the Classic duplicate Dust. Reveal individually, reveal all or resume later. The Pack Store shows the price, collection progress and missing cards that can immediately complete a ticket. Check the cream preview before tearing the foil. The six Vault packs spend Dust and reveal a single Legend. After revealing all three cards, select Build with a playable new card to review a compatible campaign before starting.

### P4.7 · Local leaders and advisers

All 98 regular leadership editions have local campaign effects. Show the active strengths and weaknesses and everyday party names on the face, with a Political Profile of real parliamentary roles, electorate or Senate state, running-mate ticket and public political character traits on the reverse instead of Classic rules. Candidates show an Electorate Profile with AEC 2025/2026 margins, electorate office hub, regional class and Census community profile. A politician serving in both roles contributes both strengths and the candidate weakness once.

Keep the default leader first, then offer owned alternatives from the candidate’s party. Nationals can also choose Taylor. Independent candidates can retain the free campaign manager or appoint an owned independent adviser. The Store, pack reveals and Build must agree on who can play together. A leadership card never grants its candidate edition. National play remains limited to Albanese and Taylor.

### P4.8 · Vault Legends

In the Pack Store, show six party groups with progress, remaining Legends, lock requirements and the exact Dust shortfall. Opening a preview is free. Keep the regular foil tear. Reveal one guaranteed missing Legend in the centre and offer inspection, the binder or a local ticket. Each tear costs 1,000 Dust with no seal rebate or token charge. Labor, Liberal, Nationals and Greens are open first. Completing those four opens Katter’s Australian Party. Collecting Katter opens the Democrats.

Keep the Classic and beta collections in sync for Legends. The Kennedy candidate edition remains separate from Katter’s Vault edition. An interrupted reveal or restored backup returns the same Legend. Keep the national leader restrictions intact.

### P4.9 · Career progress on collected cards

Show the gain and current rank beside each played edition on the election-night receipt. Award one point each for finishing, winning and meeting the target. Give stars at 1, 3, 6, 10 and 15 points. A loss still advances the card. Display the five-star track on owned binder entries, with Played and Mastered filters. Flip a card to see campaigns, wins and targets met. Keep mastery separate from printed rarity, power and pack access.

Start from newly rewarded campaigns. A card used twice on a single ticket earns progress once. Practice and reopened results earn none. A player can reach five stars in five perfect campaigns or fifteen finishes without bonuses. Keep recording results after mastery.

### Main menu

Use the [Campaign ’28 title screen](BUILD-BRIEF.md#main-menu) as the entry to the beta. Match the Play screen’s serif title, Parliament emblem, line icons and rounded buttons. The gently blurred map behind the controls uses real electorate shapes with an illustrative campaign trail. Keep Play, Shop and Binder full width in that order, followed by Options and Quit Game side by side. Respect reduced motion and keep every action accessible by touch and keyboard.

### Profile transfer and setup portraits

Keep [Save / Load Profile](BUILD-BRIEF.md#profile-controls) in Options. Show the current collection count, Pack Tokens and Dust above the controls. Allow .txt files and pasted Classic codes. Preserve favourites, mastery, unfinished reveals and rewards on beta transfers. Merge duplicate records once and retain the better daily scores. Keep cheats behind the Saved checkmark and require confirmation for ResetProfile.

Use monochrome portraits in setup for unlocked candidates and leaders too. Dim locked entries and retain explicit Ready and Locked labels. Keep party colours and full trading card artwork intact.

### Menu layout and trading card motion

Keep the main menu and Options in dark brown with gold accents and cream labels. Use light paper for reading, balances and profile transfers. Align primary and secondary actions in equal columns, give close controls a round 44 px target and use the same green collection progress bars in the Binder and Shop. Keep the mastery guide collapsible so the first cards appear sooner.

[Card pickup](BUILD-BRIEF.md#card-pickup) should feel reversible and tactile. Start at the tapped portrait or card, hide the resting source card (`data-lifted`) while it is held up so it never doubles up, and return to the current edition on any click or tap outside the card (or Escape). Preserve the underlying filters, scroll position and pack reveal. Lift along a 3D spring arc with a diagonal foil sheen sweep, responsive 3D tilt and specular glare. Honour reduced motion and the animation speed control throughout.

### Location cards: the venue leads (30 December 2026)

A stop card names the venue first and the place under it: **Fire Station** over *Highton*, **Station** over *Sth Geelong*, **Local Studio** over *Corangamite · VIC* on a national card. The number in the corner still ties the card to its pin on the map, and the pin carries the place name. The second line adds the area, the state or a shared centre when that is news and there is room for it; a polling stop keeps its ballot box, and the longest names drop back to their main word so nothing is cut on a 320 px phone. Set in `Table.tsx`, `TourHand.tsx` and `Lab.tsx`, drawn by `Where` in `PlayCard.tsx`.

### Hand cards: nothing covers the picture (27 December 2026)

The owner likes the PC cards as they are: the fan, the angles and the order. Only visibility changed, and phones now use the same card at nearly the same size.

- The picture carries the stamina coin and the stop number, and nothing else. Links and swap previews sit on a tab above the card. The kind of stop has its own line under the name.
- The kind of stop leaves out the area when it repeats the place, or when there is no room. The map, the reader and screen readers always have it. Polling stops use short names beside the ballot box.
- Pictures are 80 px tall on a PC and 88 px on a phone, up from about 30 clear pixels. Diary and Crew cards have no stop, so their pictures are 19 px taller. Effects are 13 px or larger, and phones allow three lines.
- `new-rules-browser.py` fails if a label sits on a picture, a label is cut, or a tab leaves the screen.


## Leader and candidate cards (27 December 2026)

The owner chose draft C, “Stat line”: the same frame, size and pictures, with new writing on both sides.

- **Front:** three career numbers under the picture, then the strength and weakness as two panels. Each has the icon of the thing it changes and a plus or minus in the corner.
- **Back (A2 · Career Log, chosen by the owner on 28 December 2026):** one table of every election and job in date order, with the margin and the change since the last win. The best win is gold. Careers of eight rows or fewer add a second line: how safe the seat was and which side they sat on, or a senator’s place on the ticket and seats won. State politicians use the same table with their state seat results, and “Govt” or “Opp” means their own state. No seat notes. The black totals box stays at the bottom. `careerLog.ts` has the rules, including who won seats for a different party.
- **State leaders** wear a gold state tag beside the party logo and under the card number. Their job is spelled out (“Former QLD Premier”), and their years say which parliament they were in.
- No old campaign traits and no photo credits on a card. Credits are in My Collection, under Photo Credits.
- **Numbers** run in the order people were first elected, then by surname: C–001 to C–150 for candidates (federal Parliament), and L–001 to L–116 for leaders and Vault Legends together (any Australian parliament).
- Years count to the 2028 election. Data comes from `tools/careers.py`, which names its sources. Run it, then `collection/generate.mjs`, when someone’s job changes.
- `cardfaces-browser.py` opens all 266 cards and fails if any words are cut on either side.


**Light in the drawn rooms:** the brass lamp is the only real light. Work every shadow out from its bulb (`BULB`, `FOOT` and `cast()` in `tools/office-scene.py`), falling away from it and softer with distance. In the shop it stands behind and to the right of the monitor, so the monitor shades the left of the desk and the mug is lit from behind. A screen adds a faint cool edge, never a second set of shadows.
