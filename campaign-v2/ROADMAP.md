# Campaign V2 roadmap

The 20-turn pilot lets a Labor candidate defend one of four seats while the full 150-seat House is counted. Stages 1 and 2 established the map, election count, stamina, random hands, rivals, promises and illustrated press questions.

| Stage | Deliverable |
| --- | --- |
| 3.1 | Read original artwork, IDs, rarity and card numbers through the binder’s own numbering function. |
| 3.2 | Apply the local nominee’s candidate traits and only the current party leader’s leadership traits. |
| 3.3 | Select and inspect both roles using the original card design. |
| 3.4 | Compare pairings on shared seeds, check small screens and test a full campaign. |
| 3.5 | Add real home electorates and party-specific rivals, starting polls and scenarios. |
| 3.6 | National House count, local preferences and searchable results. |
| 3.7 | Three starting scenarios, a live forecast and a winner map. |
| 3.8 | Expand the seeded national headlines into competing AI campaigns. |
| 4 | Playable PM and opposition leader campaigns. Require one national decision every turn, including election eve. Keep turn 14 for a debate opener plus three tactical exchanges within one turn. Add minority negotiations. |
| 4.5 | Verified branch meetings, Party Room ballots, factions and portfolio promises. |
| 5 | Reconnect pack opening, binder, foil variants and campaign rewards through classic IDs. |

A leadership change replaces the active party effect. Candidate effects stay in the home seat. A politician holding both roles gets each set once. Collection rarity never changes voting power. Local-only cards use distinct IDs and do not consume classic numbers. Save compatibility is optional during development.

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
