# Starting map and campaign strength · B2

[Local runs](balance-b2-local.csv) · [National runs](balance-b2-national.csv) · [C2b](BALANCE-C2B.md) · [B1](BALANCE-B1.md) · [Roadmap](ROADMAP.md)

Revision `178bcc2`, run on 21 Dec 2026. This covers the 21-day beta with its rival bus, M3 areas, M4 standing and the everyday decisions.

- **Local runs:** seeds 0–99 in all five seats, with the home member and Anthony Albanese.
- **National runs:** seeds 0–99 for both parties, all three scripts and all three scenarios.

Scripts are not people. The point is to compare like with like on the same seeds, not to predict human win rates.

## Answer

**The Coalition gap comes from the starting map, not from the campaign rules.** Both parties' campaigns move the result by about the same small amount. The bigger problem is that **campaigns barely move anything**, locally or nationally, so the opening map decides almost every result.

## National

Each figure is the mean of 300 runs (three scripts × 100 seeds). Results barely differ between scripts.

| Scenario | Player | Opens on | Finishes on | Change | Majorities / 300 | Hung / 300 |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| On a knife edge | Labor | 75 | 75.9 | +0.9 | 177 | 123 |
| On a knife edge | Coalition | 64 | 64.5 | +0.5 | 0 | 186 |
| Labor recovery | Labor | 81 | 81.2 | +0.2 | 291 | 9 |
| Labor recovery | Coalition | 59 | 60.5 | +1.5 | 0 | 20 |
| Coalition surge | Labor | 62 | 64.1 | +2.1 | 0 | 149 |
| Coalition surge | Coalition | 77 | 77.6 | +0.6 | 205 | 95 |

- **The 21-day game matches C2b.** For example, a knife-edge Labor game averages 75.9 seats now and 75.95 in C2b, and a Coalition game 64.5 against 64.6.
- **The campaign is worth about one seat.** The trailing side gains slightly more, up to about 2. A party that opens short of 76 never reaches it.
- **"On a knife edge" is not a knife edge for the Coalition.** Labor opens one seat short of a majority and the Coalition twelve short. The Coalition has enough targets: 18 Labor seats within 3 points and 30 within 5. The campaign is simply too weak to win them.
- **The two swing scenarios are not mirror images.** Labor recovery opens Labor at 81 seats, five over a majority, and Labor governs 97% of the time. Coalition surge opens the Coalition at 77, one over, and it governs about 68% of the time.

### Seats in play at the opening

Read each cell as "held / target", meaning the party's own close seats and the close seats it could take.

| Scenario | Labor ≤1 pt | Labor ≤3 | Labor ≤5 | Coalition ≤1 | Coalition ≤3 | Coalition ≤5 | Labor v Coalition contests ≤5 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| On a knife edge | 7 / 5 | 18 / 10 | 30 / 16 | 5 / 5 | 13 / 18 | 23 / 30 | 41 |
| Labor recovery | 6 / 2 | 16 / 9 | 27 / 12 | 2 / 5 | 14 / 15 | 20 / 25 | 34 |
| Coalition surge | 4 / 6 | 14 / 16 | 23 / 21 | 6 / 7 | 16 / 17 | 26 / 28 | 43 |

## Local

**Change v. control** is the mean change in Labor's share against a control on the same seed where nobody campaigns, ± standard error. It is measured in the knife-edge scenario. In the other columns, the first figure is the mean share and the second is the number of wins out of 100.

| Seat | Script | Knife edge share, wins | Labor recovery | Coalition surge | Change v. control | PP earned / spent / left |
| --- | --- | --- | --- | --- | ---: | --- |
| Dickson | No campaign (control) | 50.01, 50 | 50.89, 84 | 47.49, 0 | — | — |
| Dickson | Random | 48.48, 10 | 49.36, 33 | 45.95, 0 | −1.54 ± 0.08 | 100 / 0 / 100 |
| Dickson | Careful, no decisions | 50.21, 59 | 51.09, 85 | 47.68, 0 | +0.20 ± 0.08 | 100 / 0 / 100 |
| Dickson | Careful + decisions | 50.86, 86 | 51.74, 93 | 48.34, 4 | +0.85 ± 0.07 | 240 / 224 / 17 |
| Rankin | Careful + decisions | 61.88, 100 | 62.86, 100 | 59.39, 100 | +1.03 ± 0.07 | 240 / 225 / 15 |
| Corio | Careful + decisions | 59.43, 100 | 60.41, 100 | 56.96, 100 | +1.35 ± 0.08 | 240 / 224 / 16 |
| Sydney | Careful + decisions | 70.91, 100 | 71.59, 100 | 68.47, 100 | +0.75 ± 0.07 | 240 / 225 / 15 |
| Grayndler | Careful + decisions | 68.51, 100 | 68.73, 100 | 67.98, 100 | +0.22 ± 0.01 | 240 / 224 / 16 |

Every script in every seat is in the CSV.

- **Good play barely pays, bad play is punished.** Over 21 days a careful script gains only +0.1 to +0.7 points on doing nothing, while a random one loses 1.3 to 1.5 (0.3 in Grayndler). The rival's bus almost cancels a good campaign. This is the "local drop" that W2 flagged.
- **Decisions are worth more than card play.** Spending PP adds about 0.6 points and lifts Dickson from 59 to 86 wins out of 100. A player who never spends hits the 100 PP cap by about day 7 and wastes the rest of their income.
- **Four of the five seats are never in doubt.** Grayndler, Rankin, Sydney and Corio were won in every run, even under Coalition surge with random play. The lowest single result was Corio at 52.0%. Dickson is the only real contest, and under Coalition surge it is almost unwinnable (0–4 wins out of 100).
- **Areas and standing behave sensibly.** Runs visit about five areas each and finish with 5–8 standing points. Recovery works, with about one low turn per run.

### Decisions taken by the spending script

Mean uses per campaign, across all five seats.

| Decision | Uses | Note |
| --- | ---: | --- |
| Doorknock blitz | 4.7 | Best value |
| Press release | 3.9 | |
| Crisis comms on standby | 2.4 | |
| Thank-you barbecue | 1.2 | |
| Shadow the rival | 0.4 | |
| Phone bank | 0.3 | |
| Extra volunteers, Postal vote drive, Call local radio, Branch mediation | 0 | Never worth it to the script, or never available |

The script values decisions only by their effect on today's vote, plus a small value for Unity and Support. The zero rows still need a human check. Even so, +1 stamina for 20 PP is plainly overpriced next to +8 reach for the same price.

## Recommended adjustments, one at a time

1. **Make campaigning count (local).** Raise the player's reach-to-vote conversion, or lower the rival's bus pressure, until a careful script gains about 2 points on the control and a random one loses no more than about 1. In Dickson on a knife edge that would mean about 75–85 wins for careful play without decisions.
2. **Make campaigning count (national).** Aim for a careful campaign moving 3–5 seats, so a trailing party can close a 5-seat gap but not a 12-seat one.
3. **Even out the openings.** Make "On a knife edge" genuinely even, with both parties about equally short of 76. Mirror Labor recovery and Coalition surge so each leader opens on the same lead. Keep the current openings as the B1 control.
4. **Reprice decisions.** Cut Extra volunteers to about 10 PP, check that Postal vote drive and Call local radio are offered often enough to be used, and either raise the 100 PP cap or show a warning before income is lost.
5. **Harder seats.** Four of the five playable seats cannot be lost. P2, which brings in every seat, should open close seats first. Alternatively, add a "Tough local" option that starts the home seat closer.

Not tested here: the early voting slide (ordinary stops losing value from day 10 while polling stops keep it). The scripts do not choose polling stops on purpose, so that needs its own run.

```sh
node --experimental-strip-types b2-local.mjs 100 balance-b2-local.csv
for policy in early adaptive organise; do
  node --experimental-strip-types --import ./beta-env.mjs national-balance.mjs 100 "$policy" "$policy-b2.csv"
done
```

## Draft · Bigger campaigns with diminishing returns (not built)

This draft replaces adjustments 1 and 2 above. Campaigns would be worth **5–10 points**, but every point is harder to win the further a seat is from 50–50, **in both directions**.

### The rule

- **Scale.** Card reach, rival pressure and decisions convert to about **6×** today's points. A careful 21-day campaign then makes about +5 to +10 raw points, and a poor one costs about the same.
- **Resistance.** Any move that pushes a seat further from 50% loses strength:

| Distance from 50–50 | Strength of a move pushing further out |
| --- | ---: |
| Up to 2 points (48–52%) | 100% |
| 3 points | 86% |
| 4 points | 61% |
| 5 points (45 or 55%) | 41% |
| 6 points | 28% |
| 8 points | 15% |

- **Return.** Moves back toward 50–50 are always full strength. A lead built on a 55% seat can be lost quickly, and a seat at 45% can be pulled back quickly.
- The same curve applies to the rival, so the rival also struggles to push you below 45%.
- It applies per seat and per day, so it works the same way nationally, in every seat each party campaigns in.

### What a campaign is worth from 50–50

| Raw campaign points | −10 | −6 | −2 | 0 | +2 | +6 | +10 | +16 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Final share | 43.8 | 45.2 | 48.0 | 50.0 | 52.0 | 54.8 | 56.2 | 57.4 |

### Modelled on the B2 runs (6×, wins out of 100)

The figures below come from scaling each B2 run's campaign effect by 6 and applying the curve. That also scales luck, so treat them as rough.

| Seat | Script | Knife edge | Labor recovery | Coalition surge | Today, knife edge |
| --- | --- | --- | --- | --- | --- |
| Dickson | Random | 44.6%, 3 | 44.9%, 4 | 43.7%, 0 | 48.5%, 10 |
| Dickson | Careful | 50.9%, 61 | 51.6%, 70 | 49.0%, 40 | 50.2%, 59 |
| Dickson | Careful + decisions | 53.6%, 89 | 54.1%, 91 | 51.9%, 72 | 50.9%, 86 |
| Corio | Random | 50.6%, 56 | 51.5%, 61 | 48.6%, 34 | 56.8%, 100 |
| Corio | Careful + decisions | 59.0%, 100 | 59.8%, 100 | 57.4%, 100 | 59.4%, 100 |
| Sydney | Random | 61.3%, 100 | 62.3%, 100 | 58.8%, 97 | 68.7%, 100 |

- How you play now matters more than the scenario. In Dickson under Coalition surge, a careful player wins 40–72 times out of 100 instead of 0–4.
- Safe seats stay safe for good play, but a poor campaign can now lose Corio, and with a very poor one even Sydney.
- Strong seats hardly grow. Corio stays about 59% however well you play, so a landslide is never routine.

### Variants to compare

- **A · Wall at 50 (above).** It is simple to explain: "every point past 52 is harder".
- **B · Wall around the opening.** Resistance builds from each seat's starting share instead of 50, so every seat has the same room to move, about ±5. This keeps safe seats more stable but gives up the 55% feel.
- **C · Momentum.** As in A, plus three good days in a row add a small bonus that resets on a backfire. This rewards streaks without breaking the wall.

### Showing it to players

- The seat meter shades 52–55 and 45–48 as "hard ground" and past 55 or 45 as "very hard".
- The plan preview shows the softened gain: "+3.1 (+5.0 before resistance)".

## Draft 2 · Every seat can be lost, and momentum (not built)

This builds on variant B. Modelled on the real day-by-day results of the B2 test games (100 seeds per seat, script and scenario), with campaigns at 6× strength.

### The rule

1. **Above the opening:** each seat may gain 2 points freely, then pushes weaken: 61% at 4 points above the opening, 41% at 5 and 15% at 8. A good campaign adds about 3–7 points.
2. **Between 50% and the opening, the seat's stake:** moves here are multiplied by **1 + margin ÷ 18**, so a safe seat's lead can drain or recover faster.
   - Dickson (0 points): ×1
   - Corio (8): ×1.45
   - Rankin (11): ×1.6
   - Sydney (20): ×2.1
   - Maranoa, the safest seat (27): ×2.5, the baseline
3. **Below 50%:** the rival meets the same wall, so it is hard to be pushed under 45%. Moves back toward 50% are full strength.

The baseline is set so that a random, clueless campaign in the safest seat in the country loses about half the time. Every seat between there and a true 50–50 marginal falls in between.

### Results (mean share, wins out of 100)

| Seat (opening margin) | Random play | Careful play (average) | Careful + decisions (good) |
| --- | --- | --- | --- |
| Dickson (0) | 44.4%, 0 | 49.9%, 49 | 52.9%, 90 |
| Corio (8) | 47.3%, 15 | 59.6%, 100 | 62.2%, 100 |
| Rankin (11) | 48.3%, 24 | 60.6%, 100 | 63.7%, 100 |
| Grayndler (18) | 50.7%, 43 | 67.0%, 100 | 70.9%, 100 |
| Sydney (20) | 50.3%, 42 | 66.9%, 100 | 71.6%, 100 |

The figures are for "On a knife edge". Under Coalition surge, careful play in Dickson wins 19 times out of 100 and good play 67.

- Every seat can now be lost through bad play. Random play loses Sydney more than half the time, and Dickson every time.
- Average play holds the safe seats. They stay about level, or drift down up to 3 points as the rival chips away.
- Good play adds 1–4 points.
- Dickson is a true coin flip for average play and about a 90% win for good play.

### Momentum

Each good day in a row (a success that gains ground) adds 10% to the next gain, to a maximum of +30% from the fourth day. A backfire resets it.

| Momentum | Dickson average play | Dickson good play | Coalition surge average | Random, Sydney |
| --- | --- | --- | --- | --- |
| None | 49.9%, 49 | 52.9%, 90 | 48.2%, 19 | 50.3%, 42 |
| Good streaks only | 50.2%, 55 | 53.3%, 93 | 48.5%, 24 | 50.4%, 42 |
| Two-way (bad days in a row also cost 10% more each, to 30%) | 49.9%, 51 | 53.2%, 90 | 48.3%, 23 | 48.6%, 27 |

- Good-streak momentum is a gentle reward of about +5 wins in 100 for average play in Dickson, and does not change the safe seats.
- Two-way momentum leaves average and good play about the same but punishes runs of bad days. Random play loses Sydney 73 times in 100 instead of 58.
- At 10% a day, momentum is flavour, not a strategy. To make it something to plan around, use 15% a day to a maximum of 45%, and test that separately.

### How it would show

- **Seat meter:** the band from 50% to the opening is shaded "home ground" with its ×stake, the 2 free points above it are plain, and past that is hatched "hard ground".
- **Momentum:** three brass chevrons beside the vote share, which light up as good days chain. The ticker says "France has the momentum". On a backfire the chevrons crack and fade.
- **Two-way slump:** grey cracked chevrons pointing down, with "Campaign in a slump · next loss +20%".
- **Plan preview:** "+4.2 (+5.0 · resistance −1.3 · momentum +0.5)".

## Draft 3 · Safe seats about 70–75 for average play (not built, recommended)

This draft aims for Corio at about 70 wins in 100 for average play, with the other safe seats balanced around it. It is modelled on the same day-by-day B2 runs, with campaigns at 6× strength.

### Why the stake alone could not do it

Average play gives very consistent results. In Draft 2, Corio finished between about 57% and 62% almost every time, so the stake multiplier could not bring it near 70 wins without making bad play unplayable. Draft 3 makes two changes instead.

1. **Soft lead (replaces the ×stake multiplier).** At the start of each day, a seat's lead slips **a fifth of the way** back toward a floor of 50% plus a tenth of its opening margin.
   - Corio's floor is 50.8% and Sydney's 52.0%.
   - The slip is at full strength for seats 8 or more points ahead, and scales down below that.
   - A true marginal like Dickson does not slip.
   - Campaigning is what holds the lead up.
2. **Election-night uncertainty.** The real result differs from the final day's figure by a random amount, typically about ±3 points (a standard deviation of 3). A seat that finishes the campaign on 52% can still fall. Wins below are the chance of winning after this.

These stay the same as before:
- the wall above the opening (2 free points, then harder);
- the wall below 50%;
- good-streak momentum (+10% a day, to +30%).

### Results (mean share before election night, wins out of 100, knife edge)

| Seat (margin) | Bad play | Average play | Good play |
| --- | --- | --- | --- |
| Dickson (0) | 44.5%, 5 | 50.1%, 52 | 53.1%, 81 |
| Corio (8) | 46.1%, 13 | 52.1%, **74** | 53.2%, 84 |
| Rankin (11) | 46.3%, 15 | 51.7%, 70 | 52.8%, 81 |
| Grayndler (18) | 47.1%, 21 | 52.5%, 78 | 53.6%, 87 |
| Sydney (20) | 47.1%, 21 | 52.3%, 75 | 53.5%, 86 |

- **Balanced around 70–78.** Average play wins every safe seat about three times in four, good play about 81–87 times, and bad play loses about four in five.
- **Dickson stays the coin flip** at 52 for average play. Under Coalition surge it is 34 for average play and 61 for good play.
- **Safety still counts, a little.** The safest seats finish about half a point higher than Corio and Rankin.

Two settings to tune:
- To make safety count more, use a floor of 50% plus 15% of the margin. Average play then wins Corio 78 times, Rankin 75 and Grayndler and Sydney 84–85.
- A slip of a quarter a day instead of a fifth brings Corio to 71 and the others to 67–74.

### Side effects to know about

- **The national scenario hardly matters in safe seats now.** Their results come from the campaign, not the national mood. Dickson still feels the scenario.
- **The opening margin no longer protects a seat for long.** After about a week every seat plays like a marginal with a small cushion. This is the intended feel ("every seat is a fight"), but the opening forecast will overstate safety, so the seat meter should show the floor.
- **Election night adds luck.** Good play in Dickson drops from about 92 wins to 81, because a narrow finish can now flip.

### How it would show

- **Seat meter:** a dashed line at the floor, labelled "Floor 50.8%".
- **Overnight drift:** the daily line reads "Lead slipped 1.1 overnight".
- **Final result:** "Final result can differ by about ±3 points on election night".

## Draft 4 · Safe seats stay different, no election-night luck (not built, recommended)

Draft 3 dropped, at the user's request. It made every seat finish near 51–52%, and it relied on a random result on election night.

### What changed from Draft 3

- **No election-night uncertainty.** The final day's figure is the result.
- **Higher floors.** A lead slips 30% of the way each morning toward a floor of 50% plus **35%** of the opening margin.
  - Corio's floor is 52.8%, Rankin's 53.8%, Grayndler's 56.4% and Sydney's 57.0%.
  - The slip is at full strength from 8-point margins and scales down below that. Dickson does not slip.
  - Safer seats therefore keep a real cushion, and each plays differently.
- **Daily news swings.** Each morning's headlines move the seat by a random amount, typically about ±1.2 points.
  - The swing is shown on the ticker before you plan, so you can react to it.
  - This day-to-day luck replaces election-night luck. Without some luck, average play gives almost identical results every time, so a seat is either always won or always lost.
- **Kept from before:** the wall above the opening, the wall below 50%, and good-streak momentum.

### Results (mean final share, wins out of 100, knife edge)

| Seat (margin, floor) | Bad play | Average play | Good play |
| --- | --- | --- | --- |
| Dickson (0, none) | 46.0%, 10 | 50.4%, 59 | 52.1%, 76 |
| Corio (8, 52.8%) | 47.3%, 18 | 52.8%, **78** | 54.0%, 92 |
| Rankin (11, 53.8%) | 47.8%, 23 | 52.9%, 78 | 54.1%, 88 |
| Grayndler (18, 56.4%) | 49.6%, 42 | 55.3%, 90 | 56.7%, 96 |
| Sydney (20, 57.0%) | 49.8%, 44 | 55.4%, 89 | 56.9%, 97 |

Under Coalition surge, average play wins Dickson 35 times out of 100, Corio 77, Rankin 65, Grayndler 84 and Sydney 82.

- **Safety matters again.** Average play wins Grayndler and Sydney about 90 times in 100 and Corio and Rankin about 78. Bad play still loses the safest seats more often than not.
- **Corio settles at about 78, not 70.** The test player does unusually well in Corio: its average campaign gains about four times what it does in Sydney. Pushing Corio to 70 with a rule for every seat would drag Grayndler and Sydney down to about 80. A Corio-only check (its shared Torquay centre and booth count) is the better fix.
- **Dickson is more of a lottery.** Good play there wins 76 times in 100 instead of about 90, because the news swings add luck. A gentler swing of ±0.8 brings Dickson good play back to 79, but average play then wins Corio 91 times and Sydney 97.

## Draft 4 · Built in the beta (21 Dec 2026)

`stakes.ts` holds every number, and `cardRun.play()` applies it when the table passes the seat's lean (beta local campaigns only). The standard game is unchanged.

- **Lookup table.** The game counts the seat once for every local primary point from −30 to +30, so the walls, floor and slip work on the real after-preferences share. This matters most in Grayndler, which is Labor against the Greens, where a primary point is worth only about a third of a share point.
- **On screen.** The news briefing has an "Overnight" line (headlines and the lead's slip toward its floor) and a "Momentum" line. The plan preview's gain and loss figures include the stakes and name "Momentum" and "Hard ground" when they apply.

### Results from real games (100 seeds, scripts, wins out of 100)

[Per-run results](balance-b2-stakes.csv)

| Seat | Bad play | Average play (knife edge / recovery / surge) | Good play | Model said (average) |
| --- | --- | --- | --- | --- |
| Dickson | 11 | 50 / 51 / 40 | 70 | 59 |
| Corio | 23 | 75 / 80 / 73 | 86 | 78 |
| Rankin | 27 | 76 / 80 / 71 | 88 | 78 |
| Grayndler | 42 | 93 / 93 / 93 | 97 | 90 |
| Sydney | 44 | 91 / 92 / 86 | 95 | 89 |

The real game lands within a few wins of the model. Corio is now 75 for average play, close to the 70 target.

### Why Corio was easy

The same careful script, without stakes and averaged over 40 seeds, per day:

| Seat | Rival met at your stop | Area size bonus | Rival pressure | Net primary per day |
| --- | ---: | ---: | ---: | ---: |
| Corio | 39% | +1.5 | 44.0 | +0.021 |
| Rankin | 27% | +1.0 | 46.7 | +0.010 |
| Dickson | 26% | +1.0 | 46.9 | −0.004 |
| Sydney | 26% | −0.1 | 46.9 | −0.003 |

- **Two large areas near the office.** Geelong and Belmont are both large and near, so the cheapest stops also carry the +3 large-area bonus. Every other seat has at most one large near area, and Sydney's only large area is the far one, Balmain.
- **The rival is met far more often.** Corio has the most stops (31), and the rival's bus mostly picks the big central places the player is already near. Meeting the rival cuts its pressure by 8.

**Possible fixes** (one at a time, then rerun):
1. Count the large-area bonus only once per day for near areas. This applies to every seat but bites hardest in Corio.
2. Weight the rival bus away from the player's office area.
3. Mark Belmont medium. Its 2025 vote count is close to the large threshold, but this is a hand edit to the generated data.

## Retune after H2–H4 (22 Dec 2026)

[Per-run results](balance-h2-stakes.csv) · 100 seeds per seat, script and scenario, with deals (H3), booth coverage (H4) and voter groups (H2).

Each script now strikes a deal on day 8. The average script prints an open ticket, the random one picks any deal it can afford, and the spending one picks the deal worth most at that moment.

**First pass:** groups only added gains. Cards court a group on good days, and nothing took standing away, so average play got easier: Corio 88, Dickson 78. The fix is that the rival's bus, whenever it goes unopposed, courts the group worth most to you (−1, at most every other day). No B2 setting (scale, floor, slip, news) needed changing.

| Seat | Bad play | Average play | Good play | Target (bad / average / good) |
| --- | --- | --- | --- | --- |
| Dickson | 14 | 54 | 78 | under 15 / 45–55 / 70–85 ✓ |
| Corio | 26 | 80 | 87 | under 30 / 70–78 / 85–92: average 2 high |
| Rankin | 28 | 76 | 86 | under 30 / 70–78 / 85–92 ✓ |
| Grayndler | 39 | 91 | 98 | under 50 / 85–93 / 95+ ✓ |
| Sydney | 35 | 85 | 93 | under 50 / 85–93 / 95+: good 2 low |

Wins out of 100, knife edge. Corio is still the easiest marginal-to-safe seat, for the reasons found earlier (two large near areas, and the rival is met often).

## Real-poll openings (23 December 2026)

**Rule: a seat is about as hard as it would be in real life with those polls.** This replaces the earlier win-rate targets, which squeezed safe and marginal seats together. A strong campaign is worth a point or two, not ten.

Wins out of 100 (60 seeds each, `balance-openings.csv`), as Mid-Term Blues / Labor Recovers / Coalition Rebirth.

| Seat | Random play | Average play | Spending play |
| --- | --- | --- | --- |
| Dickson | 0 / 0 / 0 | 10 / 28 / 10 | 15 / 31 / 8 |
| Corio | 36 / 100 / 30 | 88 / 100 / 81 | 96 / 100 / 85 |
| Rankin | 86 / 100 / 95 | 100 / 100 / 96 | 100 / 100 / 100 |
| Grayndler | 100 / 100 / 100 | 100 / 100 / 100 | 100 / 100 / 100 |
| Sydney | 100 / 100 / 100 | 100 / 100 / 100 | 100 / 100 / 100 |

What changed in `stakes.ts` and `house.ts`:

- Dickson lost its 2.2-point head start.
- Losses now meet growing resistance the further a seat falls below its opening share. Before, a bad campaign could take 20 points off Sydney.
- A safe lead slips toward 70% of its opening margin, up from 35%.

Safe seats are now about beating par rather than surviving. National campaigns have not been rebalanced for these openings. The Coalition starts 27 seats short under Mid-Term Blues.

## Wave 1 seats (23 December 2026)

60 campaigns each. “No campaign” is where the polls leave the seat. Wins are average play, then play with decisions.

| Seat | Blues: no campaign → par, wins | Recovers | Rebirth |
| --- | --- | --- | --- |
| Lilley | 55.3 → 54, 98 / 100% | 59.5 → 57.3, 100 / 100% | 54.3 → 53.2, 93 / 100% |
| McMahon | 52.9 → 52.8, 90 / 100% | 58.3 → 57.9, 100 / 100% | 50.9 → 50.4, 57 / 70% |
| Hunter | 45.3 → 46.3, 20 / 32% | 51.1 → 51.4, 58 / 75% | 47.1 → 47.7, 33 / 42% |
| Hotham | 56.7 → 55.5, 100 / 100% | 61.1 → 59, 100 / 100% | 55.8 → 54.7, 100 / 100% |
| Bendigo | 45.5 → 45.5, 8 / 10% | 49.0 → 48.8, 37 / 52% | 44.2 → 44.6, 8 / 7% |
| Hindmarsh | 61.9 → 61.7, 100 / 100% | 62.9 → 60.5, 100 / 100% | 57.9 → 56.3, 100 / 100% |
| Brand | 55.6 → 54.7, 92 / 100% | 60.9 → 59.1, 100 / 100% | 56.7 → 54.8, 97 / 100% |
| Lyons | 51.5 → 51, 60 / 77% | 56.6 → 55.4, 100 / 100% | 53.0 → 53, 80 / 93% |
| Fenner | 63.2 → 60.6, 100 / 100% | 66.9 → 63.6, 100 / 100% | 61.9 → 59.4, 100 / 100% |
| Lingiari | 51.1 → 52.2, 85 / 85% | 54.6 → 53.4, 98 / 97% | 49.5 → 49.3, 38 / 67% |

The order follows real margins: Bendigo and Hunter are the hardest, Lyons, McMahon and Lingiari can go either way when the polls are poor, and Fenner, Hindmarsh and Hotham stay safe. As in the first five, a safe seat drifts down a little during a campaign.

## Wave 2 seats (23 December 2026)

Same method: 60 campaigns each, wins for average play then play with decisions, in 100.

| Seat | Blues: no campaign → par, wins | Recovers | Rebirth |
| --- | --- | --- | --- |
| Menzies | 44.7 → 46.4, 13 / 28 | 48.0 → 48.9, 42 / 57 | 43.0 → 45.3, 8 / 15 |
| Deakin | 45.5 → 47.1, 13 / 20 | 48.8 → 50, 55 / 65 | 43.9 → 46.2, 10 / 17 |
| Banks | 45.9 → 46.6, 20 / 32 | 49.4 → 49.8, 45 / 68 | 44.4 → 45.5, 18 / 25 |
| Aston | 46.0 → 47.3, 20 / 27 | 49.4 → 50.6, 63 / 67 | 44.5 → 46.5, 12 / 17 |
| Hughes | 46.3 → 46.1, 5 / 13 | 49.8 → 49.5, 52 / 55 | 45.1 → 45.3, 5 / 8 |
| Solomon | 46.3 → 47.2, 20 / 32 | 49.7 → 48.5, 32 / 38 | 45.0 → 46.5, 17 / 20 |
| Bullwinkel | 46.7 → 49.1, 40 / 55 | 51.4 → 53.4, 98 / 100 | 43.7 → 44.6, 8 / 12 |
| McEwen | 47.1 → 47.4, 20 / 28 | 50.5 → 50.7, 58 / 72 | 45.9 → 46.5, 15 / 18 |
| Forde | 47.1 → 48.6, 33 / 45 | 51.7 → 53, 93 / 100 | 48.2 → 50.4, 68 / 78 |
| Gilmore | 47.2 → 46.4, 13 / 22 | 51.1 → 50.2, 45 / 68 | 46.1 → 45.5, 7 / 10 |
| Griffith | 47.4 → 47.7, 28 / 37 | 61.7 → 59.5, 100 / 100 | 46.7 → 46, 27 / 37 |
| Blair | 47.9 → 49.4, 48 / 60 | 52.6 → 53.6, 98 / 98 | 49.8 → 52, 85 / 93 |
| Petrie | 48.1 → 50.4, 65 / 78 | 47.9 → 48.3, 35 / 48 | 43.4 → 44.8, 8 / 18 |
| Paterson | 48.2 → 49, 40 / 63 | 53.1 → 53.7, 90 / 95 | 49.4 → 50.6, 67 / 65 |
| Bonner | 48.4 → 49.1, 47 / 63 | 52.1 → 52.2, 73 / 90 | 47.0 → 47.8, 28 / 52 |
| Dunkley | 48.5 → 48.6, 37 / 52 | 51.9 → 51.8, 70 / 85 | 47.2 → 47.4, 20 / 28 |
| Leichhardt | 48.7 → 49.7, 43 / 55 | 53.4 → 54, 97 / 97 | 50.1 → 52, 82 / 83 |
| Chisholm | 49.0 → 49.3, 40 / 72 | 54.3 → 51.8, 77 / 90 | 48.7 → 48.1, 27 / 57 |
| Braddon | 49.1 → 49.6, 42 / 72 | 53.9 → 54.2, 93 / 95 | 48.4 → 47.8, 23 / 48 |
| Corangamite | 49.2 → 49.5, 42 / 62 | 52.5 → 52.6, 87 / 92 | 47.6 → 48.4, 37 / 50 |
| Fremantle | 49.8 → 48.3, 35 / 43 | 52.9 → 52.6, 82 / 97 | 50.8 → 51.6, 65 / 85 |
| Whitlam | 49.9 → 50.3, 45 / 72 | 54.3 → 54, 95 / 95 | 48.7 → 48.2, 30 / 38 |
| Werriwa | 50.0 → 50.5, 58 / 73 | 54.0 → 53.5, 88 / 97 | 49.1 → 49.7, 48 / 73 |
| Hawke | 50.0 → 51.3, 65 / 80 | 54.2 → 54.9, 85 / 95 | 46.7 → 47.1, 17 / 28 |
| Moore | 50.3 → 52.3, 78 / 83 | 51.3 → 51.9, 72 / 82 | 47.2 → 48.1, 28 / 38 |
| Sturt | 50.5 → 51.4, 67 / 87 | 55.1 → 54.3, 98 / 98 | 51.5 → 50.4, 48 / 62 |
| Shortland | 50.8 → 50.9, 53 / 75 | 56.0 → 55.3, 100 / 100 | 52.1 → 52.7, 77 / 88 |
| Eden-Monaro | 51.0 → 52.5, 83 / 93 | 53.9 → 52.8, 88 / 93 | 48.9 → 48.7, 37 / 60 |
| Pearce | 51.0 → 51.2, 60 / 85 | 56.0 → 55.9, 100 / 100 | 52.7 → 54.1, 98 / 100 |
| Bennelong | 51.2 → 50.8, 62 / 83 | 55.7 → 54.1, 100 / 100 | 49.7 → 49.4, 38 / 68 |
| Macquarie | 51.4 → 52.5, 88 / 97 | 52.6 → 51.9, 75 / 83 | 47.9 → 47.7, 25 / 40 |
| Dobell | 51.6 → 51.7, 70 / 82 | 56.7 → 56.7, 97 / 98 | 49.5 → 50.1, 58 / 62 |
| Wills | 51.6 → 53.2, 80 / 95 | 58.5 → 58.5, 97 / 100 | 55.7 → 56.3, 93 / 98 |
| Tangney | 51.7 → 51.5, 67 / 85 | 55.9 → 54.5, 100 / 100 | 50.6 → 50.5, 50 / 78 |
| Bass | 51.9 → 51.7, 75 / 93 | 55.2 → 53.2, 97 / 98 | 50.6 → 49.4, 40 / 53 |
| Melbourne | 52.3 → 54.7, 93 / 95 | 55.9 → 57.8, 100 / 100 | 46.5 → 46.8, 50 / 58 |
| Jagajaga | 52.3 → 52, 73 / 88 | 58.3 → 56.4, 100 / 100 | 53.5 → 52.9, 87 / 98 |
| Ballarat | 52.4 → 53.7, 98 / 98 | 55.6 → 54.5, 100 / 100 | 50.7 → 50.9, 60 / 77 |
| Gorton | 52.8 → 54.2, 100 / 100 | 53.7 → 53, 87 / 100 | 49.0 → 49.2, 42 / 58 |
| Robertson | 52.9 → 55, 98 / 100 | 53.8 → 54, 98 / 98 | 48.8 → 50.2, 57 / 68 |
| Brisbane | 53.0 → 54.4, 98 / 98 | 55.8 → 54.5, 100 / 98 | 51.1 → 53.3, 92 / 97 |
| Maribyrnong | 53.5 → 53.5, 93 / 100 | 59.8 → 58.1, 100 / 100 | 54.9 → 54.4, 100 / 100 |
| Bruce | 53.6 → 53.3, 98 / 98 | 58.7 → 58.2, 100 / 100 | 53.9 → 54.6, 80 / 93 |
| Isaacs | 54.1 → 53.7, 95 / 100 | 58.2 → 56.7, 100 / 100 | 53.1 → 53.1, 88 / 98 |
| Boothby | 54.1 → 53, 90 / 97 | 60.1 → 57.6, 100 / 100 | 54.7 → 53.4, 93 / 97 |
| Parramatta | 54.2 → 53.5, 97 / 98 | 58.4 → 56.6, 100 / 100 | 53.2 → 52.5, 78 / 92 |
| Holt | 54.2 → 54.7, 100 / 100 | 55.8 → 54.5, 100 / 100 | 51.1 → 50.8, 58 / 75 |
| Scullin | 54.3 → 52.9, 95 / 98 | 59.5 → 58.1, 100 / 100 | 56.1 → 55.3, 88 / 93 |
| Greenway | 54.4 → 53.2, 93 / 100 | 58.6 → 56.5, 100 / 100 | 53.4 → 52.4, 82 / 92 |
| Reid | 54.8 → 54.3, 98 / 100 | 59.2 → 57.5, 100 / 100 | 54.1 → 52.9, 83 / 88 |
| Macnamara | 55.0 → 53.9, 98 / 100 | 58.1 → 55.8, 100 / 100 | 52.9 → 52.4, 77 / 97 |
| Macarthur | 55.1 → 54.1, 100 / 100 | 60.3 → 60, 100 / 100 | 56.8 → 56.9, 100 / 100 |
| Gellibrand | 55.4 → 54.6, 100 / 100 | 59.7 → 57.9, 100 / 100 | 54.4 → 54.1, 97 / 98 |
| Swan | 55.7 → 54.5, 100 / 100 | 59.7 → 57.8, 100 / 100 | 54.9 → 54, 98 / 100 |
| Lalor | 55.9 → 56.7, 98 / 100 | 56.7 → 55.3, 100 / 100 | 52.1 → 52, 75 / 92 |
| Burt | 55.9 → 54.7, 97 / 98 | 59.6 → 57.7, 100 / 100 | 56.2 → 55.4, 100 / 100 |
| Blaxland | 56.0 → 54.9, 100 / 100 | 64.6 → 61.7, 100 / 100 | 59.9 → 57.8, 100 / 100 |
| Hasluck | 56.1 → 54.6, 100 / 100 | 61.5 → 60.5, 100 / 100 | 57.9 → 57.7, 100 / 100 |
| Barton | 56.2 → 55, 100 / 100 | 60.4 → 58.3, 100 / 100 | 55.4 → 54.4, 100 / 100 |
| Calwell | 56.3 → 57.4, 100 / 100 | 56.7 → 55.9, 100 / 100 | 53.1 → 53.5, 92 / 98 |
| Cooper | 57.2 → 59.3, 93 / 100 | 65.5 → 62.5, 100 / 100 | 62.6 → 60.2, 100 / 100 |
| Cowan | 57.3 → 56.4, 100 / 100 | 62.5 → 62.2, 100 / 100 | 55.4 → 54.6, 100 / 100 |
| Kingsford Smith | 57.6 → 56.1, 100 / 100 | 62.1 → 59.8, 100 / 100 | 56.6 → 55.4, 100 / 100 |
| Makin | 57.9 → 57, 100 / 100 | 63.1 → 61.4, 100 / 100 | 56.0 → 54.8, 100 / 100 |
| Chifley | 58.0 → 56.8, 100 / 100 | 63.4 → 62.6, 100 / 100 | 56.5 → 55.3, 100 / 100 |
| Fraser | 58.1 → 57.7, 95 / 97 | 66.6 → 63.5, 100 / 100 | 64.0 → 61.5, 100 / 100 |
| Bean | 58.6 → 56.6, 100 / 100 | 55.2 → 53, 75 / 83 | 57.6 → 55.8, 100 / 100 |
| Richmond | 59.1 → 61.8, 100 / 98 | 58.6 → 57.4, 100 / 100 | 54.3 → 56.4, 95 / 95 |
| Moreton | 59.1 → 57.4, 100 / 100 | 62.5 → 60.2, 100 / 100 | 57.7 → 56.3, 100 / 100 |
| Oxley | 59.3 → 57.7, 100 / 100 | 61.6 → 58.8, 100 / 100 | 57.0 → 54.8, 100 / 100 |
| Franklin | 59.4 → 58, 100 / 100 | 51.9 → 51.9, 80 / 88 | 56.5 → 54.6, 100 / 100 |
| Spence | 59.5 → 58.2, 100 / 100 | 63.5 → 61.4, 100 / 100 | 58.1 → 57.6, 100 / 100 |
| Cunningham | 60.2 → 59.1, 100 / 100 | 62.4 → 61, 100 / 100 | 55.5 → 54.2, 100 / 100 |
| Watson | 62.6 → 62.4, 100 / 100 | 66.8 → 64, 100 / 100 | 60.1 → 58.5, 100 / 100 |
| Adelaide | 62.6 → 60, 100 / 100 | 66.3 → 63.5, 100 / 100 | 61.4 → 59.5, 100 / 100 |
| Newcastle | 63.5 → 62.2, 100 / 100 | 68.1 → 66.1, 100 / 100 | 60.7 → 58.5, 100 / 100 |
| Kingston | 63.7 → 62.5, 100 / 100 | 66.6 → 65.2, 100 / 100 | 60.0 → 59, 100 / 100 |
| Canberra | 66.2 → 63.3, 100 / 100 | 70.8 → 67, 100 / 100 | 66.2 → 63.2, 100 / 100 |
| Perth | 67.8 → 68.5, 100 / 100 | 64.5 → 61.9, 100 / 100 | 59.9 → 58, 100 / 100 |

## X4 pilot seats (23 December 2026)

Same method, for the player's own party. Wins are average play then play with decisions, in 100.

| Seat | Blues: no campaign → par, wins | Recovers | Rebirth |
| --- | --- | --- | --- |
| Hume | 55.4 → 56.6, 100 / 98 | 57.8 → 59.4, 100 / 100 | 60.0 → 59.1, 98 / 98 |
| Maranoa | 49.0 → 49.8, 48 / 70 | 52.2 → 52.3, 80 / 88 | 53.8 → 53.3, 90 / 93 |
| New England | 48.6 → 51.3, 75 / 85 | 45.2 → 48.6, 40 / 45 | 43.8 → 48.1, 25 / 38 |
| Kennedy | 55.2 → 52.7, 88 / 95 | 60.4 → 56.9, 100 / 100 | 57.7 → 54.4, 95 / 100 |
| Bowman | 48.7 → 48.9, 42 / 50 | 54.6 → 55, 100 / 100 | 58.8 → 57.4, 98 / 100 |
| Cowper | 50.8 → 52.3, 92 / 93 | 50.3 → 50.9, 67 / 93 | 53.4 → 53.1, 92 / 100 |
| Goldstein | 57.1 → 55.9, 100 / 100 | 55.2 → 54.4, 98 / 100 | 59.2 → 57.6, 100 / 100 |
| Ryan | 49.9 → 51.1, 67 / 90 | 45.0 → 45.2, 22 / 42 | 48.5 → 50.2, 60 / 82 |
| Warringah | 51.8 → 51.4, 67 / 80 | 53.4 → 52.8, 88 / 95 | 49.1 → 49.7, 47 / 63 |
| Mayo | 62.3 → 61.2, 100 / 100 | 60.5 → 59.7, 100 / 100 | 57.5 → 57.4, 100 / 100 |
| Indi | 55.7 → 53.6, 97 / 97 | 57.0 → 55, 100 / 100 | 53.5 → 52.3, 82 / 95 |

- Hume, Goldstein and Mayo are safe, as their polling says. Bowman, Maranoa, New England, Ryan and Warringah are real contests.
- A candidate can finish third. Bowman and Hume sit close to that line against One Nation, so a few primary points can decide the seat.

## Waves 3 and 4 (23 December 2026)

Same method, for the player's own party. Wins are average play then play with decisions, in 100.

| Seat | Blues: no campaign → par, wins | Recovers | Rebirth |
| --- | --- | --- | --- |
| Capricornia | 34.8 → 40.4, 13 / 33 | 38.4 → 41.2, 15 / 35 | 48.9 → 51.9, 88 / 93 |
| Forrest | 41.5 → 41.2, 7 / 32 | 45.0 → 46.1, 20 / 52 | 55.9 → 56.4, 98 / 98 |
| Longman | 43.8 → 43.2, 8 / 27 | 45.0 → 44.3, 12 / 23 | 57.7 → 59.4, 97 / 98 |
| Hinkler | 37.7 → 43.5, 42 / 47 | 41.7 → 44.5, 17 / 30 | 50.8 → 53.2, 82 / 83 |
| Wright | 40.3 → 44, 32 / 43 | 38.1 → 38.5, 12 / 42 | 50.7 → 53.1, 93 / 95 |
| Canning | 43.8 → 44.1, 27 / 47 | 45.0 → 45.1, 15 / 23 | 58.9 → 60.4, 100 / 97 |
| Kooyong | 44.2 → 44.5, 5 / 10 | 46.0 → 46, 13 / 25 | 41.8 → 42.6, 5 / 8 |
| Wide Bay | 45.5 → 48.7, 72 / 78 | 44.8 → 47, 30 / 62 | 55.1 → 56.6, 100 / 100 |
| Curtin | 48.7 → 49.1, 40 / 43 | 50.9 → 50.8, 55 / 72 | 47.1 → 47.4, 23 / 35 |
| Calare | 50.1 → 49.5, 53 / 45 | 54.1 → 54.9, 97 / 90 | 48.7 → 48.6, 33 / 48 |
| Bradfield | 46.9 → 49.5, 50 / 60 | 48.2 → 51.3, 78 / 87 | 44.1 → 48, 20 / 20 |
| Parkes | 47.4 → 49.7, 55 / 65 | 50.8 → 53.2, 90 / 100 | 51.9 → 52.6, 87 / 95 |
| Groom | 50.5 → 49.8, 43 / 60 | 54.3 → 53.5, 93 / 100 | 54.8 → 52.8, 93 / 98 |
| Wentworth | 49.5 → 49.9, 47 / 65 | 50.0 → 50.4, 57 / 65 | 46.8 → 47.2, 20 / 35 |
| Mackellar | 49.9 → 50.1, 50 / 62 | 51.8 → 51.8, 72 / 83 | 47.9 → 48.3, 27 / 40 |
| Flynn | 47.6 → 50.6, 70 / 77 | 47.5 → 50.4, 77 / 73 | 51.9 → 53.7, 95 / 98 |
| Farrer | 51.6 → 51.7, 75 / 82 | 48.8 → 49.6, 55 / 60 | 47.2 → 48, 22 / 42 |
| Wannon | 53.6 → 52, 85 / 93 | 52.4 → 50.6, 55 / 68 | 56.1 → 53.6, 98 / 100 |
| Mallee | 53.0 → 52.7, 87 / 97 | 56.3 → 54.9, 100 / 100 | 57.9 → 56, 100 / 100 |
| Gippsland | 52.9 → 52.9, 88 / 95 | 56.3 → 55.2, 100 / 100 | 57.9 → 56.2, 100 / 100 |
| Riverina | 51.7 → 53, 90 / 100 | 54.5 → 54.7, 100 / 100 | 56.1 → 54.9, 100 / 100 |
| Fairfax | 52.7 → 53.1, 73 / 75 | 56.2 → 56.7, 98 / 100 | 60.0 → 59.6, 100 / 100 |
| Lyne | 51.6 → 53.2, 93 / 97 | 53.3 → 54.8, 92 / 93 | 55.8 → 55.3, 100 / 100 |
| Dawson | 51.2 → 53.4, 97 / 100 | 54.7 → 56.8, 97 / 100 | 55.7 → 55.5, 100 / 100 |
| O'Donoghue | 52.6 → 53.4, 98 / 100 | 45.4 → 42.5, 10 / 12 | 57.0 → 55.9, 100 / 100 |
| Nicholls | 52.8 → 53.7, 98 / 97 | 56.2 → 57.2, 100 / 100 | 57.5 → 56, 100 / 100 |
| O'Connor | 51.9 → 53.7, 98 / 95 | 54.9 → 56.5, 93 / 93 | 56.3 → 55.8, 100 / 98 |
| Monash | 54.0 → 54, 92 / 93 | 57.4 → 58.8, 98 / 100 | 58.8 → 57.6, 100 / 100 |
| Durack | 52.7 → 54.8, 100 / 97 | 48.8 → 48.4, 38 / 42 | 57.1 → 56.9, 100 / 98 |
| Fisher | 56.4 → 55.3, 100 / 100 | 59.6 → 59.9, 100 / 100 | 60.7 → 58.4, 100 / 100 |
| Fowler | 57.0 → 55.8, 100 / 100 | 54.3 → 52.5, 90 / 90 | 56.7 → 54.5, 100 / 100 |
| Berowra | 58.1 → 55.9, 100 / 100 | 55.3 → 53.7, 98 / 100 | 59.7 → 57.3, 100 / 100 |
| Mitchell | 58.1 → 55.9, 100 / 100 | 55.1 → 53.5, 95 / 100 | 59.9 → 57.4, 100 / 100 |
| Barker | 57.9 → 56.6, 100 / 100 | 60.0 → 59, 100 / 100 | 62.7 → 59.7, 100 / 100 |
| Fadden | 56.4 → 56.9, 98 / 100 | 58.3 → 58.5, 98 / 97 | 61.0 → 60, 100 / 97 |
| Casey | 59.4 → 57.5, 100 / 100 | 56.9 → 55.1, 100 / 100 | 61.0 → 58.5, 100 / 100 |
| La Trobe | 57.4 → 57.7, 98 / 100 | 54.4 → 53.9, 97 / 100 | 58.8 → 56.9, 100 / 100 |
| McPherson | 58.0 → 58.3, 100 / 98 | 57.2 → 57.1, 100 / 100 | 61.0 → 59.5, 100 / 100 |
| Moncrieff | 58.6 → 58.5, 100 / 100 | 58.2 → 56.6, 100 / 100 | 62.0 → 59.3, 100 / 100 |
| Herbert | 60.2 → 58.5, 100 / 100 | 60.3 → 57.9, 100 / 100 | 64.3 → 61.1, 100 / 100 |
| Flinders | 61.0 → 58.8, 100 / 100 | 60.7 → 58.2, 100 / 100 | 64.6 → 61.5, 100 / 100 |
| Cook | 61.2 → 59.2, 100 / 98 | 58.4 → 55.9, 100 / 100 | 62.9 → 59.8, 100 / 100 |
| Lindsay | 57.7 → 59.8, 98 / 93 | 54.7 → 54.9, 98 / 100 | 59.0 → 57.4, 100 / 100 |
| Clark | 63.6 → 60.6, 100 / 98 | 62.3 → 59.5, 100 / 100 | 63.8 → 61, 100 / 100 |
| Page | 60.1 → 60.7, 100 / 100 | 58.5 → 57.1, 100 / 100 | 62.4 → 60, 100 / 100 |

- Capricornia, Forrest, Longman, Hinkler, Wright and Canning are hard because One Nation leads or comes close there in current polls.
- One person as candidate and leader now carries one weakness, not two. Par was reset for Grayndler and Hume.

## National stakes and seat targets (23 December 2026)

**Replaced on 27 December 2026.** Labor’s goals still stand. The seat results, solid figures and chances below are from before [the national swing](#national-swing-27-december-2026).

In the beta, national visits, ad buys and daily headlines now count three times as much, for both parties (`national` in `voting.ts`). A national swing that pushes a party further out meets growing resistance. Coming back is always full strength. The standard game is unchanged.

Mean final seats over 40 scripted campaigns, with the solid result used to judge a campaign:

| Opening | Party | Average play | Good play | Solid |
| --- | --- | ---: | ---: | ---: |
| Mid-Term Blues | Labor | 59.1 | 69.7 | 65 |
| Mid-Term Blues | Coalition | 47.2 | 53.8 | 51 |
| Labor Recovers | Labor | 81.7 | 89.1 | 86 |
| Labor Recovers | Coalition | 39.6 | 46.1 | 43 |
| Coalition Rebirth | Labor | 51.5 | 61.8 | 57 |
| Coalition Rebirth | Coalition | 73.8 | 81.8 | 78 |

- In 12-run samples, bad to good play in Mid-Term Blues went from a 5-seat gap to a 15-seat gap for Labor.

**Goals (24 December 2026).** The goal shown to the player is what the party would really be playing for, not an average result. A government in trouble still plays to stay in government. Chances are for good scripted play over 40 campaigns.

| Opening | Party | Opens on | Goal | Reached |
| --- | --- | ---: | --- | ---: |
| Mid-Term Blues | Labor | 68 | 76, Stay in Government | 17% |
| Mid-Term Blues | Coalition | 49 | 60, Get Within Reach of Government | 27% |
| Labor Recovers | Labor | 86 | 90, Win a Bigger Majority | 50% |
| Labor Recovers | Coalition | 44 | 50, Rebuild the Coalition | 35% |
| Coalition Rebirth | Labor | 58 | 65, Stay in the Fight | 40% |
| Coalition Rebirth | Coalition | 78 | 76, Win Government | 75% |

If a campaign misses its goal but reaches the solid figure, election night says it was still a solid campaign from where it started.

## M5 and H5 national comparison · 24 December 2026

Mean final seats across 90 full campaigns. Each row uses the same five seeds (0–4) for each choice, default Sydney headquarters, the early intervention policy, and the rival’s seeded reply. All runs include M5. This compares tickets within the new rules. It does not isolate the effect of the map changes.

| Opening | Party | Open | Usual partner | Cross-party |
| --- | --- | ---: | ---: | ---: |
| Mid-Term Blues | Labor | 68.0 | 67.0 | 63.6 |
| Mid-Term Blues | Coalition | 55.8 | 58.0 | 54.8 |
| Labor Recovers | Labor | 87.0 | 86.8 | 85.0 |
| Labor Recovers | Coalition | 50.0 | 52.2 | 52.2 |
| Coalition Rebirth | Labor | 59.2 | 57.8 | 59.2 |
| Coalition Rebirth | Coalition | 87.8 | 88.0 | 87.0 |

Labor’s usual partner is the Greens. The Coalition’s is One Nation. The usual swap beat the open ticket for the Coalition and trailed it for Labor in all three openings. Check this across more seeds, different bases and playing styles before changing the seat targets. The result includes decisions made after printing as the map changes. Five seeds give a first indication only.

Run from campaign-v2 with Node 24.

```sh
for strategy in open friend cross; do
  TICKET=$strategy node --import ./beta-env.mjs national-balance.mjs 5 early
done
```

### P4.7 · Local leadership

Run `LEADER_SWEEP=1 node --experimental-strip-types b2-local.mjs 20`. In Mid-Term Blues, compare the adaptive player with each new leader against the first default for the same seat and 20 matching seeds. These 1,380 runs cover 64 alternatives and five defaults. The figures are changes in the player's mean final vote share in percentage points, averaged equally across alternatives.

| Seat | Alternatives | Average change | Range of leader means vs default |
| --- | ---: | ---: | ---: |
| Bowman | 27 | −0.09 | −2.49 to +2.96 |
| Wide Bay | 15 | −0.49 | −2.63 to +1.59 |
| Ryan | 11 | +0.32 | −0.18 to +0.70 |
| Bradfield | 7 | −0.40 | −0.47 to −0.27 |
| Farrer | 4 | −0.10 | −0.46 to +0.41 |

This is an initial check with one seat per group. Recheck Michaelia Cash, Tim Wilson and Mark Vaile across more seats and seeds before tuning. All seven advisers trailed the free manager in Bradfield. Check other independent seats and strategies before deciding whether advisers need a boost. The three-seed Corio baseline matched the preceding build exactly.

## N1.0 · Baseline before the card redesign

Recorded at aefb8be, before any N1 change, with 100 seeds a cell. Each cell is seats held out of 100, then the mean share after preferences. “No campaign” is a control nobody can play. These are scripts, not estimates of how people do. Rows are in `balance-n1-corio.csv` and `balance-n1-seats.csv`. National runs (20 seeds a cell, adaptive) are in `balance-n1-national.csv`.

| Seat and opening | No campaign | Random | Adaptive | Spender |
| --- | --- | --- | --- | --- |
| Corio · Mid-Term Blues | 100 · 52.6% | 47 · 49.9% | 91 · 53.3% | 95 · 54.1% |
| Corio · Labor Recovers | 100 · 57.6% | 98 · 54.1% | 99 · 57.5% | 100 · 57.8% |
| Corio · Coalition Rebirth | 99 · 52.2% | 33 · 49.2% | 80 · 52.3% | 91 · 53.0% |
| Dickson · Mid-Term Blues | 0 · 45.7% | 0 · 43.0% | 11 · 46.0% | 16 · 47.2% |
| Bowman · Mid-Term Blues | 45 · 51.2% | 40 · 48.4% | 57 · 51.9% | 53 · 51.7% |
| Bradfield · Mid-Term Blues | 0 · 46.9% | 22 · 47.3% | 49 · 49.5% | 61 · 50.0% |
| Indi · Mid-Term Blues | 100 · 55.8% | 80 · 51.6% | 97 · 53.6% | 98 · 54.7% |
| Ryan · Mid-Term Blues | 48 · 49.9% | 28 · 47.9% | 69 · 51.2% | 88 · 52.7% |

## National swing (27 December 2026)

The owner asked for national campaigns that swing more, sized on what a real campaign is worth. This applies to national campaigns in the beta, under both the current card rules and the preview. Local campaigns and the standard game are unchanged.

**What real elections do.** Our own calculation from Wikipedia’s table of federal results, 29 elections from 1951 to 2025, scaled to 150 seats:

| | Seats |
| --- | ---: |
| Average change for the government | −7.6 |
| Typical size of a change, either way | 12.4 |
| Worst: 1975, 1996, 1983 | −35, −32, −29 |
| Best: 2025, 1955, 1963 | +18, +13, +12 |

Governments gained seats at 10 of the 29. One two-party point is worth about 4 seats. These are changes over a whole term, not a campaign.

**What the campaign alone does** is harder to know, because polls carry error. In 2016 and 2022 the published polls barely moved. In 2019 the result was about 3.5 points better for the government than Newspoll at the start, much of it poll error. In 2025 the government finished about 4 points above Newspoll at the start of the campaign, part of it poll error. Our reading, not a published finding: an ordinary campaign moves 1–2 points (4–8 seats), and a very strong or very bad one 3–4 points (12–18 seats). Sources: Jackman and others in the ANU Press 2025 election book, Goot on 1983–2007, Bonham and Poll Bludger.

**What changed** (`swings` in `voting.ts`)

- A headline is worth more the more decisively it is won, from a fifth of an ordinary win to two and a half times one.
- The rival has a form for the whole campaign, from normal to −1.4 pitch a day. The daily report shows it.
- Daily pitch luck is 2.5 wide, not 6, so play decides more.
- The pull back to the start is a little stronger, to keep freak results rare.

**Result.** Seats gained or lost from the opening, both parties and all three openings, 180 campaigns a row, on seeds not used for tuning. `FROM=9000 node --experimental-strip-types national-swing.mjs 30`. These are scripts, not people.

| Play | Average | Middle 90% | Labor (government) | Average, preview rules |
| --- | ---: | --- | ---: | ---: |
| Strong | +11 | −11 to +30 | +7 | +10 |
| Middling | −3 | −24 to +16 | −7 | −2 |
| Random | −1 | −21 to +22 | −5 | 0 |
| Weak | −16 | −33 to 0 | −20 | −14 |

A government run in a middling way loses about 7 seats, close to the real average. Before this change, strong play gained about 1 seat and middling play lost about 2.

Goals reached by the strong script: Mid-Term Blues 50% Labor, 83% Coalition. Labor Recovers 63% and 80%. Coalition Rebirth 67% and 93%. The Coalition’s goals were too easy, so they were raised the same day: 64, 57 and 88. On 40 new seeds each, strong play reaches 45%, 78% and 75% for Labor, and 53%, 65% and 75% for the Coalition, in the same order. Middling play reaches 5–18%.

Known limits: the strong script beats a rival that does not adapt, and the best results (up to +41) go past anything a real government has managed since 1951. Election night now judges the campaign in seats from the start: brilliant +15, strong +6, ordinary −5, poor −14, disastrous below that.

## HQ1 · Office shoppers (27 December 2026)

`node --experimental-strip-types office-sim.mjs 500`. Scripted shoppers over full campaigns, 500 seeds each, with 40 PP to start, 10 PP a morning and the brief’s first prices. Nothing they buy has an effect yet, so this tests prices and stock only. These are scripts, not people.

| Shopper | Perks | Advantages | Bookings | Buys five perks | Visits with nothing affordable, of 10 | Took the 20 PP preference deal |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Buys all it can | 3.3 | 2.8 | 3.4 | 6% | 0.9 | 28% |
| Perks first | 3.8 | 2.1 | 4.0 | 17% | 0.8 | 38% |
| Cheapest one a visit | 0.9 | 3.2 | 5.8 | 0% | 0.1 | 99% |
| Saves for rare perks | 1.9 | 1.2 | 0.7 | 0% | 0.1 | 97% |

- The brief wants 40–70% of runs to buy five perks. At these prices even “Perks first” manages 17%, so the limit of five hardly matters. Look at prices or income in HQ2, once perks do something.
- Heavy spenders often can’t pay for a preference deal on day 8.
- No place in the shop was ever empty.

## HQ2 · The office in local campaigns (27 December 2026)

`node --experimental-strip-types office-balance.mjs 60 Corio,Dickson,Bradfield,Ryan`. Matched seeds in Mid-Term Blues on the new rules, 60 a cell, with an open ticket on day 8 in every mode. The same script plays the cards each time, so only the shopping differs. These are scripts, not people.

| Mean share after preferences | No spending | Old Decisions | Office, random buys | Office, perks first | Office, a fixed list |
| --- | ---: | ---: | ---: | ---: | ---: |
| Corio | 53.9% | 54.8% | 54.3% | 54.4% | 54.3% |
| Dickson | 47.9% | 49.5% | 48.4% | 48.8% | 48.4% |
| Bradfield | 50.4% | 51.0% | 50.9% | 50.6% | 50.7% |
| Ryan | 52.5% | 53.4% | 52.7% | 53.1% | 52.9% |
| Mean gain | | +1.0 | +0.4 | +0.5 | +0.4 |

- The office is worth about half what the old Decisions were, to a script. The shoppers don’t plan around what they buy, so a person should do better. Don’t raise it until people have played it.
- “Perks first” now buys 4.9 perks a campaign, against 3.8 in the HQ1 test. Press answers also pay up to 20 PP, and this shopper ignores the preference deal. So prices stay as they are for now.
- Unity ends 10 to 18 points lower than with Decisions, because the Thank-You Barbecue is gone. The script never holds a Team Meeting, which is free. Watch this with people.

## HQ2b · Campaign HQ in national campaigns (27 December 2026)

`national-swing.mjs 16` with `FROM=40000 RULES=new`, 96 campaigns a cell on matched seeds: both leaders, three openings. `OFFICE=shop` buys perks first, and `DECIDE=1` spends on Debate Prep, a Preference Deal and ad buys instead. These are scripts, not people.

| Mean seats gained | No spending | Old Decisions | Campaign HQ |
| --- | ---: | ---: | ---: |
| Strong play | +11.5 | +16.2 | +14.2 |
| Middling play | −0.8 | +3.1 | +0.7 |
| Random play | +0.6 | +5.1 | +1.2 |
| Weak play | −14.9 | −9.8 | −15.4 |

- Visiting without buying (`OFFICE=open`) gives the same results as no office, seat for seat. The office itself moves nothing.
- HQ helps strong play and not weak play. The old Decisions helped everyone by about the same amount, because they add votes directly.
- Shoppers end with about 20 points more Confidence, mostly from Local Hero, because a leader is nearly always in a new seat. Watch whether it becomes an automatic purchase.
- The rival leader has no office. They still spend on the old Decisions.

## C3 · Finite decks (27 December 2026)

**The next card shown is the next card dealt.** `deck.test.mjs` runs 1,000 seeded decks a role with random pins, promises, bookings, redraws, Advantages and exchanges. No copy was lost or doubled. The preview was right 98.9% of the time. Each miss was a dear card swapped for a cheaper one so the hand could be played, and the card says so. In the browser, 155 of 155 were right.

**Difficulty.** Matched seeds, scripts not people.

| | Old hands | Deck |
| --- | ---: | ---: |
| Four local seats, no spending (40 seeds each) | 50.8% | 51.1% |
| Four local seats, perks first | 51.5% | 51.6% |
| National, strong play (72 campaigns) | +13.8 seats | +13.6 |
| National, middling play | −0.5 | −0.9 |
| National, random play | +0.3 | +2.0 |
| National, weak play | −16.2 | −13.6 |

National hands from a deck carry a little more reach, which was worth about 2.5 seats at every level. `deckEase` in `newRulesNational.ts` takes it back. Weak and random play are still about 2 seats better off.

**Special pairs.** `PLAN=1 DECK=1 office-balance.mjs` pins half a special pair when the other half is coming. The brief wants a special pair on 30–50% of days.

| | Can afford one | Plays one |
| --- | ---: | ---: |
| Old hands | 16% of days | 6% |
| Deck, no planning | 20% | 6–7% |
| Deck, planning with pins | 26% | 19% |

Planning ahead triples them without raising the score, so they are a choice and not a winning trick. Reaching 30% needs more cards that pair, which is N2’s job.

## HQ3 · First batch of office cards (27 December 2026)

Nine perks and four Advantages, for 21 and 12. Scripts, not people.

**What a perk is worth by itself.** `EACH=1 DECK=1 office-balance.mjs` starts a campaign with one perk and buys nothing. Four local seats on matched seeds. The change is in final share, with twice the standard error.

| Perk | First measured | After tuning, on new seeds |
| --- | --- | --- |
| The Regulars | +0.54 ±0.20 at 4 reach, 30 PP | +0.47 ±0.18 at 3 reach. Now 35 PP |
| Message Discipline | +0.16 ±0.22 and 26 Unity | +0.30 ±0.17 and 17 Unity, at 2 Unity a day |
| The Messiah | +0.01 ±0.16, adding Standing | +0.16 ±0.10, echoing the visit |
| Local Hero | +0.33 ±0.27 | +0.54 ±0.25 |
| The Underdog | +0.28 ±0.20 | +0.20 ±0.17 |
| Regulars with Political Dynasty | +0.86 ±0.28 | +0.86 ±0.23, for 120 PP |

Walking Shoes, Phone Tree, Party Machine, Steady Hands and Political Survivor all measured within 0.15 of nothing. The script seldom runs out of stamina, so it can’t show what a cheaper card is worth. Watch them with people.

**Local Hero for leaders.** It paid for each new seat, and a leader is nearly always in one: +3.3 seats and 92% Confidence. It now pays once a state, which is worth +1.5 seats.

**The gate.** The brief asks for 100 matched seeds for each role and scenario.

| | No purchases | Perks first |
| --- | ---: | ---: |
| National, strong play, 600 campaigns | +11.3 seats | +12.1 |
| Four local seats, 50 seeds each | 51.1% | 51.8% |

No opening or party gains more than about 3 seats, so there is no guaranteed route.

**Five perks.** With more cheap perks to choose from, “Perks first” buys all five in 46% of campaigns, up from 17%. The brief wants 40–70%. Prices stay as they are.

## HQ3 · Second batch of office cards (27 December 2026)

Fourteen perks and six Advantages, for 35 and 18. Measured the same way as the first batch, with a script that also pins for pairs in the first run. Seats are for strong national play, 150 campaigns.

| Perk | Local share, first | National seats, first | Trimmed to | Local share after |
| --- | --- | ---: | --- | --- |
| On a Roll | +0.66 ±0.17 | +1.7 | 5 to 3 reach, 45 PP | +0.54 ±0.15 |
| Pre-Poll Crew | +0.61 ±0.17 | +2.3 | 4 to 3 reach, 35 PP | +0.50 ±0.16 |
| Front Foot | +0.48 ±0.21 | +0.4 | 4 to 3 reach | +0.41 ±0.17 |
| The Long Road | +0.28 ±0.17 | +2.0 | 4 to 3 reach | +0.33 ±0.14 |
| Spin Doctor | +0.56 ±0.22 | −0.8 | Kept at 55 PP | |
| Weekend Crowd | +0.29 ±0.09 | +0.6 | Kept | |
| Broad Church | +0.22 ±0.17 and 16 Support | +0.5 | Kept | |
| Open Door | +0.15 ±0.17 and 19 Support | +0.2 | Kept | |

- The strongest pair found is On a Roll with Political Dynasty: +0.84 ±0.20 points for 130 PP.
- Day Off, Local Paper, Well Prepared and Happy Team measured within 0.1 of nothing. The script doesn’t play for them: it seldom rests, pins or keeps Unity high. Watch them with people.
- One national run of 150 campaigns moves by a seat or so on its own, so treat single-seat gaps as noise.

**The gate**, 600 national campaigns on new seeds: +9.9 seats without purchases and +11.2 with perks first. No opening or party gains more than about 3 seats. Four local seats: 51.1% and 51.9%.

**Five perks:** “Perks first” now buys all five in 55% of campaigns, inside the brief’s 40–70%.

## HQ3 · Last batch of office cards (27 December 2026)

Fifteen perks and seven Advantages, for the full 50 and 25. Same method: 40 seeds in four local seats, and 72 strong national campaigns for each perk (base +11.4 seats on these seeds). These are scripts, not people.

| Perk | Local share | National seats |
| --- | --- | ---: |
| Deep Pockets, at 4 reach | +0.82 ±0.20 | |
| Deep Pockets, trimmed to 3 reach | +0.69 ±0.19 | +2.8 |
| Grand Tour (Rare, 60 PP) | +0.71 ±0.18 | +2.0 |
| Final Stretch | +0.38 ±0.11 | +1.0 |
| Change of Tune | +0.34 ±0.14 | +0.8 |
| Fortress | +0.28 ±0.13 | +2.0 |
| Thick Skin | +0.28 ±0.18 and 14 Support | |
| New Faces | +0.19 ±0.13 | +1.8 |
| Counterpunch | +0.14 ±0.09 | +1.5 |
| Corner Store | +0.06 ±0.14 | +0.2 |

- Deep Pockets is flattered here: this script holds its Power and buys nothing else. Watch it with people.
- Grand Tour with Political Dynasty adds +1.28 ±0.26 points for 145 PP. Deep Pockets, Grand Tour and On a Roll together add +1.57 ±0.31 for 150 PP. Those are the strongest sets found.
- Packed Lunch, Night Owl and Story Factory measured within 0.1 of nothing. Regular Customer, Favours Owed and Advance Team measured nothing, because the script never books a card or makes a promise.

**The gate**, on new seeds: 150 strong national campaigns average +9.3 seats without purchases and +9.9 with perks first. Four local seats: 51.1% and 51.8%. “Perks first” buys all five in 62% of campaigns, inside the brief’s 40–70%.

## N2 · First batch of everyday cards (27 December 2026)

Seven cards take the place of seven second copies, so every row still has 20. `PICKS=1 DECK=1 FROM=20000 node --experimental-strip-types office-balance.mjs 25` plays 100 local campaigns with no purchases, and `OLD=1` plays the same seeds with the old deck. These are scripts, not people.

| Card | Afforded | Played when afforded |
| --- | ---: | ---: |
| Youth Wing | 185 | 75% |
| Fundraisers | 188 | 44% |
| School Fete | 212 | 34% |
| Budget Reply | 189 | 33% |
| Mine Site | 164 | 24% |
| Business Lunch | 214 | 18% |
| Front Bar | 200 | 17% |

- All seven are inside the brief’s 10% to 80%. Youth Wing is the one to watch. The script ends campaigns with low Unity (28%), and it doesn’t mind.
- The deck as a whole: 50.8% of the vote against 51.3% with the old deck, and Unity 28 against 34. Strong national play: +10.5 seats against +10.6.
- Outside the brief’s range already: Marathon Rally (86%) and Doorknocking (85%) are played too often, and Headquarters (9%) too rarely. They are for the next every-card review (B4).


## N2 · Second batch of everyday cards (27 December 2026)

Seven more, in place of seven second copies. `FROM=30000`, 100 local campaigns with no purchases. `OLD=1` now plays the deck with only the first batch, and `OLD=0` the deck before N2.

| Card | Afforded | Played when afforded |
| --- | ---: | ---: |
| Celebrity Guest | 172 | 77% |
| Safety Marshals | 202 | 56% |
| Wharf Gates | 202 | 44% |
| Live Cross | 217 | 35% |
| Storm Clean-Up | 192 | 30% |
| Trade School | 196 | 30% |
| Viral Stunt | 227 | 16% |

- All 14 new cards stay inside 10% to 80%. Celebrity Guest is the one to watch, and Mine Site and Business Lunch have slipped to 12–13%.
- The whole deck: 51.2% of the vote against 51.2% with one batch, and Unity 36 against 34. Strong national play: +10.6 seats against +11.3 (100 campaigns, inside the noise).
- These are scripts, not people.
- The first try left Venues with two Media cards and no legal weekly exchange. The deck test now asks for three of each kind per row, and an exchange can give up a single card when there is no second copy to spare. It never takes a hearing, a rest or half of a special pair.

## N2 and N3 · The rest of the new cards (27 December 2026)

`PICKS=1 DECK=1 FROM=0`, 120 local campaigns with no purchases. These are scripts, not people. 69 new cards are in the pool.

| Card id | Afforded | Played when afforded |
| --- | ---: | ---: |
| guest | 442 | 85% |
| canvassers | 427 | 78% |
| whistle | 298 | 75% |
| signs | 458 | 74% |
| hecklers | 273 | 73% |
| youth | 468 | 72% |
| pledge | 276 | 67% |
| festival | 335 | 65% |
| notes | 382 | 65% |
| captains | 475 | 62% |
| marshals | 411 | 61% |
| liaisons | 423 | 58% |
| bbq | 310 | 56% |
| show | 359 | 52% |
| wharf | 378 | 52% |
| petition | 265 | 50% |
| catering | 437 | 49% |
| policyunit | 486 | 49% |
| breakfast | 272 | 48% |
| sorry | 292 | 48% |
| planners | 393 | 47% |
| band | 430 | 46% |
| school | 363 | 44% |
| column | 312 | 42% |
| cross | 342 | 42% |
| press_club | 536 | 41% |
| legal | 548 | 41% |
| budget | 326 | 39% |
| watchers | 424 | 38% |
| feature | 319 | 38% |
| surf | 396 | 38% |
| pollster | 498 | 38% |
| bingo | 452 | 36% |
| factsheet | 304 | 36% |
| footy | 391 | 35% |
| storm | 282 | 34% |
| merch | 366 | 32% |
| estate | 284 | 32% |
| monitors | 541 | 31% |
| campus | 522 | 31% |
| charity | 376 | 30% |
| goodnews | 331 | 29% |
| garden | 328 | 29% |
| whip | 443 | 28% |
| hospital | 388 | 28% |
| caravan | 364 | 27% |
| funds | 525 | 26% |
| fete | 387 | 26% |
| growers | 340 | 26% |
| memorial | 372 | 25% |
| trade | 404 | 25% |
| mine | 300 | 24% |
| park | 392 | 24% |
| fire | 380 | 24% |
| treasurer | 462 | 22% |
| teletown | 306 | 22% |
| clip | 382 | 21% |
| wind | 508 | 21% |
| lunch | 258 | 18% |
| attack | 308 | 17% |
| facts | 491 | 16% |
| stunt | 343 | 16% |
| bar | 332 | 15% |
| mock | 276 | 14% |
| rooftop | 510 | 14% |
| childcare | 338 | 14% |
| podcast | 423 | 12% |
| interns | 447 | 11% |
| doorstop | 361 | 6% |

- Share 50.9%, Unity 50, Support 62.
- Outside 10% to 80%: Celebrity Guest (85%, trimmed twice) and Doorstop (6%, because the script can’t see the rival pressure it removes).

## Leader traits (27 December 2026)

`trait-value.mjs 9`: nine campaigns for each leader, with their own deck. The figure is reach a day over the best plan without the traits.

- Ordinary leaders are worth 0 to 3.1 a day, and most sit between 0.3 and 1.5. Vault Legends are worth 1.8 to 4.4.
- A weakness never lands on more than 60% of the plans that use the strength. Before, some always did: Katter’s forum strength and rival-stop weakness met on every forum at a contested stop.
- Candidate cards of leaders now have separate traits, so one person in both roles gets both pairs in full.
- With both sets of traits removed, the fixed-seed replays match the old recording exactly, so nothing else in the current beta rules moved. The new recording is `replay-baseline-traits.json`.

## N4 and C4 · Rule-bending cards and rarity (28 December 2026)

120 local campaigns with no purchases. Scripts, not people.

| Card id | Afforded | Played when afforded |
| --- | ---: | ---: |
| evpush | 198 | 76% |
| gotv | 289 | 72% |
| streetteam | 356 | 70% |
| stall | 254 | 70% |
| twotown | 238 | 68% |
| buscrew | 295 | 64% |
| scrutineers | 303 | 61% |
| oldhands | 307 | 61% |
| momentum | 332 | 57% |
| nightshift | 158 | 54% |
| signing | 230 | 53% |
| logistics | 241 | 49% |
| damage | 342 | 48% |
| director | 245 | 46% |
| finalpitch | 269 | 45% |
| speech | 270 | 44% |
| translators | 309 | 39% |
| parade | 203 | 37% |
| nightcrew | 230 | 37% |
| review | 199 | 35% |
| recruiters | 334 | 35% |
| courthouse | 178 | 35% |
| elders | 336 | 35% |
| factory | 327 | 33% |
| datateam | 375 | 32% |
| van | 448 | 31% |
| airport | 346 | 25% |
| presser | 253 | 25% |
| village | 236 | 24% |
| crisisteam | 292 | 21% |
| heartland | 242 | 18% |
| library | 336 | 18% |
| sunday | 215 | 13% |
| retreat | 245 | 13% |
| exclusive_story | 215 | 5% |

Exclusive Story was picked 5% of the time and has gained 4 reach since. Everything else was inside 10% to 80%.

The same seeds with decks capped at each rarity (`TOP=common` and so on):

| Highest rarity in the deck | Share | Unity | Support |
| --- | ---: | ---: | ---: |
| Common | 50.6 | 39.5 | 67.0 |
| Uncommon | 50.6 | 52.9 | 62.4 |
| Rare | 50.4 | 52.6 | 59.9 |
| Legendary | 50.5 | 52.7 | 59.7 |

Rarity moves the vote by less than half a point, far under the brief’s five-point review trigger. A deck of Commons alone still wins as often, but it ends with less Unity.

## B3 and B4 · Economy and skill (28 December 2026)

`FROM=5000 review.mjs 30`: 120 held-out local campaigns for each way of playing, on matched seeds, with no purchases. Scripts, not people.

| Way of playing | Share | Wins | Corio | Dickson | Bradfield | Ryan | Over random, 95% interval | Days with a second good plan |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- | ---: |
| random | 46.22 | 18% | 47% | 0% | 10% | 13% | 0.00 [0.00, 0.00] | 66% |
| biggest | 47.86 | 31% | 53% | 3% | 33% | 33% | 1.64 [1.19, 2.10] | 64% |
| matcher | 48.93 | 45% | 73% | 10% | 43% | 53% | 2.71 [2.20, 3.20] | 67% |
| today | 50.63 | 64% | 93% | 20% | 67% | 77% | 4.41 [3.92, 4.89] | 65% |
| planner | 51.37 | 73% | 93% | 43% | 63% | 93% | 5.15 [4.63, 5.62] | 58% |
| field | 50.04 | 55% | 87% | 10% | 47% | 77% | 3.82 [3.33, 4.32] | 68% |
| media | 49.50 | 47% | 80% | 10% | 43% | 53% | 3.29 [2.83, 3.76] | 66% |
| defence | 49.84 | 57% | 87% | 27% | 60% | 57% | 3.62 [3.12, 4.12] | 69% |
| organiser | 50.84 | 65% | 93% | 27% | 63% | 77% | 4.62 [4.11, 5.09] | 69% |

**Skill counts.** Good play wins about 45 points more often than random play. The brief asks for a look above 30. The gap comes from one-day value (risk, the rival and the issue). Playing the biggest printed number closes about a third of it, so reading the cards matters.

**Planning pays.** The planner sees tomorrow’s cards, as the deck shows a player, and can pin. All seats +0.74 [0.42, 1.07]. Corio 0.58 [0.14, 1.02]. Dickson 1.32 [0.60, 2.04]. Bradfield -0.13 [-0.77, 0.47]. Ryan 1.17 [0.68, 1.70]. That is clear of zero in three of the four seats. Bradfield is unresolved.

**More than one approach works.** Field, media, defence and organising all beat random play, and organising is as good as playing for today. On about two days in three there is a second plan, with at least two different cards, within one link’s worth of the best. The target is 70%.

**Low Unity and Support.** Nobody gets stuck. Days at 33% or less are rare: under 1% for every sensible policy, and 4% for the one that only chases big numbers. A free Team Meeting or a legal plan could lift the low track on all of them. Policies that hold Team Meetings were above 33% Unity the next morning every time. Support came back at once in all but a few cases for the media policy. No campaign had four days in a row with one Diary and one Crew. These scripts seldom fall that low, so careless human play is still the open question.

Still to do: 1,000 paired seeds before any release decision, and the same review for national campaigns.

## B5 · National questions and the debate (28 December 2026)

`EVENTS=… FROM=100 RULES=new OFFICE=open DECK=1 national-swing.mjs 12`: 72 national campaigns for each cell, on matched seeds. Mean seats gained over the opening forecast. Scripts, not people.

| How questions are answered | Strong card play | Random card play | Weak card play |
| --- | ---: | ---: | ---: |
| No questions | 8.3 | -3.1 | -15.1 |
| Random | 10.9 | -2.5 | -15.9 |
| Bold | 12.2 | 1.0 | -13.0 |
| Careful | 8.2 | -4.3 | -19.0 |
| Smart | 11.1 | 0.6 | -14.1 |

Card skill still decides most of it: strong play beats weak play by more than 20 seats whatever is answered. The answers are worth a few seats on top. Going for votes beats looking after Unity and Confidence, which is the thing to watch with players. The spread of results is about the same with questions as without.

## Talks after a hung result (28 December 2026)

About a third of scripted national campaigns ended hung, and about a fifth led to talks. These figures replay 71 of those Houses with 20 talk seeds each (`TALKS=1 national-swing.mjs` gives the smaller version).

| How you negotiate | You govern | You govern, when it could go either way |
| --- | ---: | ---: |
| Sign the rival’s next target first | 62% | 74% |
| Always agree in full | 59% | 61% |
| Always offer half | 60% | 65% |
| Biggest group first | 58% | 52% |
| Random | 54% | 31% |

Talks last about 3.8 nights. The seats decide most of them: only 18% could go either way between these five plans. In those, watching your rival clearly helps. Scripts, not people.
