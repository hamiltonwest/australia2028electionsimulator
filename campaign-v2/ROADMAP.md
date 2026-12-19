# Campaign V2 roadmap

The 20-turn pilot lets a Labor candidate defend one of four seats while the full 150-seat House is counted. Stages 1–3.7 established the map, election count, stamina, random hands, rivals, promises, illustrated press questions, trading-card roles, career progression and live national simulation.

**Design principle:** Every meaningful decision deserves a visible, understandable and satisfying consequence.

| Stage | Feature | Status |
| --- | --- | --- |
| 1–3.7 | Core gameplay, trading cards, progression and national simulation | ✅ Implemented |
| **3.8** | **Dedicated end-of-turn results screen** | **✅ Implemented** |
| **3.81** | **Sequential card scoring and ability animations** | **✅ Implemented** |
| **3.82** | **Event consequences and illustrated headlines** | **Next priority** |
| 3.83 | National seat changes, milestone presentations and sound | Planned |
| 3.9 | Competing AI national campaigns | Planned |
| 4.0 | Playable PM and Opposition Leader modes | Planned |
| 4.1 | National campaign cards and travel | Planned |
| 4.2 | Compulsory national questions every turn | Planned |
| 4.3 | Four-question leaders’ debate | Planned |
| 4.4 | Election night and minority government negotiations | Planned |
| 5.0 | Branch meetings and political relationships | Planned |
| 5.1 | Party Room and leadership challenges | Planned |
| 5.2 | Cabinet appointments and promises | Planned |
| 6.0 | Pack opening, binder and achievements | Planned |

A leadership change replaces the active party effect. Candidate effects stay in the home seat. A politician holding both roles gets each set once. Collection rarity never changes voting power. Local-only cards use distinct IDs and do not consume classic numbers. Save compatibility is optional during development.

## Stage 3.8–3.81 end-of-turn resolution overhaul

Pressing **End turn** in the 20-turn campaign opens an itemised Campaign Dispatch modal before any between-turn press question. Every turn receives one of seven colour-coded classifications (*Exceptional breakthrough*, *Successful campaign stop*, *Modest gains*, *Uneventful appearance*, *Campaign setback*, *Major embarrassment* or *Campaign disaster*), steps through a nine-phase sequential scoring timeline (dealing the three played cards, accumulating live reach card by card, illuminating matching card combinations, showcasing triggered candidate and party-leader trading cards with their original artwork and rarity frames, resolving risk checks and rival interference, counting up two-candidate preferred movement, and revealing local consequences), and stores every turn and press outcome in a permanent Campaign Journal. Click anywhere, press `Space`, or switch between `Normal`, `Fast` and `Instant` speeds (`prefers-reduced-motion` defaults to `Instant`).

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
