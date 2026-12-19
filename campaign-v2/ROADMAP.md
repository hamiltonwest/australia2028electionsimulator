# Campaign V2 roadmap

The test scenario is a fictional 20-turn Labor defence of Dickson. Stages 1 and 2 established the map, election count, stamina, random hands, rivals, promises and illustrated press questions.

| Stage | Deliverable |
| --- | --- |
| 3.1 | Read original artwork, IDs, rarity and card numbers through the binder’s own numbering function. |
| 3.2 | Apply the local nominee’s candidate traits and only the current party leader’s leadership traits. |
| 3.3 | Select and inspect both roles using the original card design. |
| 3.4 | Compare pairings on shared seeds, check small screens and test a full campaign. |
| 3.5 | Add real home electorates and party-specific rivals, starting polls and scenarios. |
| 3.6 | Add unscheduled local events, verified branch meetings and additional classic dispatches. |
| 4 | National leadership campaigns, then Party Room ballots, factions, portfolio promises and consequences. |
| 5 | Reconnect pack opening, binder, foil variants and campaign rewards through classic IDs. |

A leadership change replaces the active party effect. Candidate effects stay in the home seat. A politician holding both roles gets each set once. Collection rarity never changes voting power. Local-only cards use distinct IDs and do not consume classic numbers. Save compatibility is optional during development.

## Stage 3.4 pilot benchmark

The first four Stage 3 checkpoints are implemented for Dickson. Run `node --experimental-strip-types cards-balance.mjs 100 jim_chalmers ali_france adaptive` with each leader and candidate ID. Each cell shows wins in seeds 0–99. The script scores expected swings, promised hearings and stamina, always takes the second press answer and never redraws. These results describe one strategy, not expected human win rates.

| Candidate / Leader | Albanese | Chalmers | Plibersek |
| --- | ---: | ---: | ---: |
| Ali France | 63 | 70 | 69 |
| Anthony Albanese | 72 | 67 | 72 |
| Jim Chalmers | 73 | 68 | 80 |
| Tanya Plibersek | 63 | 68 | 65 |

All twelve pairings use the same fictional local race. Only the three numbered cards can lead this pilot. Choosing the same politician twice starts with both roles. Mid-game promotions require the later Party Room work.
