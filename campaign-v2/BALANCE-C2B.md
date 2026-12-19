# Draw scaling check · C2b

[Per-run results](balance-c2b.csv) · [B1 control](BALANCE-B1.md) · [Roadmap](ROADMAP.md)

Revision `4f1a19f`, seeds 0–99, both parties, all three policies and scenarios. Each of the 1,800 campaigns is paired with the same campaign in B1. Both sides use the scaled draw. Scripts are not estimates of human win rates.

| Scenario | Player | B1 mean | C2b mean | Paired change ± standard error | Majorities B1 → C2b / 300 |
| --- | --- | ---: | ---: | ---: | ---: |
| On a knife edge | Labor | 76.60 | 75.95 | −0.65 ± 0.18 | 198 → 173 |
| On a knife edge | Coalition | 64.68 | 64.63 | −0.04 ± 0.15 | 0 → 0 |
| Labor recovery | Labor | 81.50 | 81.05 | −0.45 ± 0.13 | 295 → 295 |
| Labor recovery | Coalition | 60.71 | 60.55 | −0.16 ± 0.11 | 0 → 0 |
| Coalition surge | Labor | 64.49 | 64.17 | −0.32 ± 0.14 | 0 → 0 |
| Coalition surge | Coalition | 77.72 | 77.63 | −0.09 ± 0.18 | 218 → 199 |

## How often each row size appeared

| Policy | Diary 1 / 2 / 3 | Crew 1 / 2 / 3 | Hearing swaps | Longest spell with a one-card row |
| --- | ---: | ---: | ---: | ---: |
| Early recovery | 870 / 11,121 / 9 | 29 / 11,824 / 147 | 100 | 2 turns |
| Adaptive | 248 / 11,234 / 518 | 498 / 11,386 / 116 | 25 | 3 turns |
| Organise | 2,566 / 9,434 / 0 | 3 / 6,569 / 5,428 | 261 | 3 turns |

Row counts are turns out of 12,000 per policy.

**Recovery gap found and closed.** The first version kept recovery at 30% or below while rows dropped to one card at 33%. Campaigns stalled at 31–33%, and 521 of 1,800 had a one-card row for four or more turns running, up to 17. Team meetings, the guaranteed Listening session and its +10 now open whenever the matching row has one card. No campaign then exceeded three turns. Risk penalties still begin at 30%.

## Local seat

Dickson, seeds 0–99, Ali France with Anthony Albanese, adaptive script, beta effects on for both columns.

| Pins | Wins before | Wins with C2b | Mean vote |
| --- | ---: | ---: | ---: |
| None | 72 | 54 | 50.59% → 50.20% |
| Purposeful | 62 | 48 | 50.51% → 50.11% |

Local play is clearly harder, because the local rival's pressure does not shrink with the hand. This covers one seat, one pairing and one script that rarely invests in Unity or Support. Check the other seats and some human runs before changing rival pressure or card reach.

```sh
for policy in early adaptive organise; do
  node national-balance.mjs 100 "$policy" "$policy-c2b.csv"
done
node --experimental-strip-types cards-balance.mjs 100 anthony_albanese ali_france adaptive none beta
```
