# Campaign V2 roadmap

[Interface overhaul design brief](UI-OVERHAUL.md) · proposed layout, interaction, motion and testing plan.

[Card effects proposal](CARD-EFFECTS.md) · Campaign Unity and Candidate Support locally, Party Unity and Public Confidence nationally. Both tracks use 1–100%. Unity sets the Crew draw. Design only.

[Political Power and Decisions](DECISIONS.md) · economy, map drawer, local and national options, and rollout. Design only.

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
| 4.2 | Compulsory national questions every turn | Planned |
| 4.3 | Four-question leaders’ debate | Planned |
| 4.4 | Election night and minority government negotiations | Planned |
| 5.0 | Branch meetings and political relationships | Planned |
| 5.1 | Party Room and leadership challenges | Planned |
| 5.2 | Cabinet appointments and promises | Planned |
| 6.0 | Pack opening, binder and achievements | Planned |

A leadership change replaces the active party effect. Candidate effects stay in the home seat. A politician holding both roles gets each set once. Collection rarity never changes voting power. Local-only cards use distinct IDs and do not consume classic numbers. Save compatibility is optional during development.

## Board interface · first implementation

- **UI-0** — Reproduce the starting boards with `python3 board-browser.py 4871` on a build served from the repository root. The original 1280 × 720 baseline showed three full card faces in each campaign. Both updated starting boards show nine.
- **UI-1** — Shared map and hand layout, compact status and turn summary. Map, Hand and Plan views retain tentative picks on mobile. Short phone screens use the Map view for the full map.
- **UI-2** — Inspect a seat, then apply a venue change explicitly. National mode includes search, a route line, close races and changes of control since the last turn. Undo restores the previous national venue and pin until another venue or venue pin is chosen. Local mode separates inspection of a booth from playing a stop.
- **UI-3** — Complete a hand, then choose Compare to see six single-card swaps. Keyboard focus and pointer hover give short previews. A stamina shortfall prompts an affordable single swap when one exists.
- **UI-4a** — Both hands use the same interruptible deal. Carried cards stay face up. Completed combos mark their contributing cards.
- **UI-4b** — Dispatches share Normal, Fast, Instant, sound, Skip and Replay controls. National cards, leader effects, risk and election results reveal in sequence. Local scoring retains the detailed breakdown and completes in about 1.6 seconds, or 1.98 seconds for significant results. Reopening a committed turn or journal starts with the settled report. Reduced motion selects Instant.
- **UI-4c** — Both dispatches show a 150-division overview, change of control, separate gains and losses, and a seat selector for inspecting changes. The map is simplified for national scale. The gold ring locates a division approximately. Use the main map for booth detail.

Remaining design work includes compact row tabs, metro clusters, comparison of multi-card alternatives, and accessibility and human playtesting. The design brief describes the broader target.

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

## Stage 3.5 career progression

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
