# National baseline · B1

[Per-run results](balance-b1.csv) · [Roadmap](ROADMAP.md)

At revision `06998ac`, replaying seeds 0–4 reproduced all 18 summary rows in [the earlier check](phase-d-balance.csv). The expansion uses seeds 0–99, each played as both parties under all three policies and scenarios. The 90 overlapping runs matched the short check in every recorded field except the revision. No rules changed.

| Scenario | Player | Opening | Mean finish | Median | Range | Majorities / 300 | Hung / 300 |
| --- | --- | ---: | ---: | ---: | --- | ---: | ---: |
| On a knife edge | Labor | 75 | 76.60 | 77 | 67–82 | 198 | 102 |
| On a knife edge | Coalition | 64 | 64.68 | 65 | 58–71 | 0 | 205 |
| Labor recovery | Labor | 81 | 81.50 | 82 | 72–87 | 295 | 5 |
| Labor recovery | Coalition | 59 | 60.71 | 60 | 56–68 | 0 | 29 |
| Coalition surge | Labor | 62 | 64.49 | 64 | 57–70 | 0 | 167 |
| Coalition surge | Coalition | 77 | 77.72 | 78 | 69–87 | 218 | 82 |

On a knife edge, the best scripted Coalition result fell five seats short. A hung House was common. B2 should measure whether geography, opening seats or visit choices explain that gap using a no-visit control and matched routes. Preserve all three scenarios while testing an alternative competitive start. These are paired scripted outcomes with repeated seeds. Human win rates remain unknown.

| Policy | Turns at 75% or above / 12,000 | Travel possible | Travel used | Hearing possible | Hearing used |
| --- | ---: | ---: | ---: | ---: | ---: |
| Early recovery | 0 | 0 | 0 | 0 | 0 |
| Adaptive | 213 | 0 | 0 | 153 | 0 |
| Organise | 2,796 | 2,121 | 777 | 0 | 0 |

An action counts as possible once per turn if any trio in the routed hand permits it before another decision is reserved. Policies currently never choose Public hearing. B3 should test an explicit hearing strategy before inferring demand. Gaps are 76 minus the player's seats, so negative values show a surplus. Turn columns are post-turn totals. The home column names the winner of the player's own electorate.

Run from campaign-v2 at the recorded revision with Node 24. The CSV destination must be new. Omit the path to print only the original summary.

```sh
for policy in early adaptive organise; do
  node national-balance.mjs 100 "$policy" "$policy-100.csv"
done
```
