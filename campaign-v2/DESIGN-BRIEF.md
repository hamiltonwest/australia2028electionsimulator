# Campaign ’28 | Design brief and AI handoff

**Checkpoint** · Phase D beta, game revision [d23aa10](https://github.com/hamiltonwest/australia2028electionsimulator/commit/d23aa10e856e041fb99c848e78442e5096fdc965)
**[Play the beta](https://electionsimulator2028.au/campaign-build/?effects=1)** · [Repository](https://github.com/hamiltonwest/australia2028electionsimulator) · [Roadmap](ROADMAP.md) · [Benchmark data](phase-d-balance.csv)

### Start here if taking over development

> Continue the browser campaign in `campaign-v2/`. Check the latest main and codex/campaign-v2 commits against this snapshot before editing. Preserve later work. First extend the national balance script to report opening and final seat counts, majority gaps and usable decisions per seed. Reproduce the five-seed results below before changing any gameplay values. Keep Phase E as the next player-facing feature. Work in small tested commits and push each checkpoint when authorised. Report the commit, verification and remaining uncertainty after each stage.

This is the consolidated brief. The roadmap tracks delivery. Earlier card and interface studies include proposals and historical observations. For implemented behaviour, check the code and tests at the revision you are working on. The balance targets and event flow below are proposals unless explicitly described as shipped.

## 1. What the player should experience

Win an Australian election by choosing where to go, what to say and who to take. Each turn should offer a credible reason to protect a lead, take a risk or invest in the people who make a future play possible. A returning player should find that yesterday’s best opening can fail against a different rival, hand or promise deadline.

Keep the browser and the existing React, TypeScript and Leaflet stack. Keep the map in view, the arithmetic legible and the consequences memorable. Defer decorative styling. Borrow the persistent map and Decisions panel from Hearts of Iron IV, the political consequences of promises from Suzerain and the link between answers and geography from The Campaign Trail. Reuse the project’s Australian photography, trading cards and original written material.

| Role | Available in the beta | Longer-term direction |
| --- | --- | --- |
| Local candidate | Defend Dickson, Rankin, Sydney or Grayndler. The home result is distinct from the national count. | Verified real branch meetings, local relationships and more seats. Record party, electorate, source and verification date. Mark missing data explicitly. |
| PM or opposition leader | Lead Labor or the Coalition across 150 seats. A majority requires 76. Report the leader’s own seat separately. | Illustrated questions, debate, election-night count and negotiations for a hung House. |
| Leadership challenger | Planned | Secure individual and faction support, promise posts and face the consequences. On winning leadership, replace the active leader effect. Keep the candidate effect local and apply each once. |

**Collection rule to preserve.** Start with the sitting member and actual party leader for the scenario. The intended progression unlocks a candidate across seats after a home win and an alternative leader for future runs after taking leadership and winning government. Owned Vault Legends are exceptions in either role. Keep existing card art, later restore packs and binder, and give rarity no electoral advantage. Beta wins currently award no permanent unlocks.

## 2. The live turn

1. **Read the map.** Check the rival, current margin or gap to 76, promises due and likely travel costs. Inspecting an electorate should leave the chosen plan intact until the player confirms a stop. Preserve deep inspection down to polling places where data exists.
2. **Build a plan.** Over 20 turns, play one Venue, one Diary and one Crew card. Normally see three of each, including a rival venue. Keep up to one eligible spare per row for the next turn. It occupies a slot. Base stamina resets to 10 with explicit carry-over modifiers. Pay attention to risk, combos, travel and next-turn stamina.
3. **Manage the team.** Campaign Unity and Candidate Support are local. Party Unity and Public Confidence are national. Start at 50%, bounded to 1–100%, separate from polling. Unity of 16–30% gives two Crew slots and 1–15% gives one. Above 30% gives three. A low team must have a viable path back.
4. **Choose one optional decision.** Political Power starts at 40, caps at 100 and normally earns about 10 per subsequent turn. Preserve Undo before commitment. At 75% or above, spend 20 points from the relevant track for a special action. This also uses the decision slot. Local actions replace fresh Crew or Diary cards. National actions cover an interstate stamina shortfall of one or bring in a forum. Protect held cards.
5. **Compare and commit.** Compare single or multiple changes by expected swing, risk or stamina. Show the trade-off before committing. Example — when keeping a return hearing below 90% Support, Packed hall can exchange 9 reach for 10 Support while keeping its stamina discount. Show the actual capped result. The dispatch explains the outcome and links to the journal.
6. **Adapt.** Four optional dilemma windows occur on turns 3–4, 7–8, 11–12 and 15–16. Exhausted volunteers and a leaked proposal create opposing pressures. Passing is free. Seed the timing so reloading cannot reroll a choice. Local press events already exist. Compulsory national questions are still to come.

**Interface standard.** Desktop should keep the map, hand and commitment controls together. On mobile keep the map accessible while switching rows and inspecting a plan. Make draw, hold, play and score distinct, brief animations. Support keyboard use, reduced motion, fast playback, skip and replay. Give each consequential choice a visible upside, downside or opportunity cost. Keep detailed calculations one action away. Never reveal a future random outcome in Compare.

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
| B1 · Before Phase E tuning | Preserve seeds 0–4. Log one row per run with revision, party, scenario, policy, seed, start/end seats, gap to 76, home result, hung House and winner. Capture turns 1, 5, 10, 15 and 20. | Reproduce the table above. Replaying an order log gives identical totals. Expand to seeds 0–99 for 1,800 national campaigns. Report median and spread alongside means. |
| B2 · Separate the starting map from campaign strength | Compare the empty forecast, a no-visit control with the same headlines, and both parties under matched strategies. Track marginal seats available within 1, 3 and 5 points. Test targeting, repeat visits and hold use before altering polls. | Report gains relative to each opening. Preserve the direction of the two asymmetric scenarios. If both sides cannot contend on the proposed competitive map, trial one baseline change at a time. |
| B3 · Test the economy in both roles | Count turns high, actions legal, offered, chosen, skipped and blocked by cost or timing separately. Track PP wasted at cap, stamina, holds, promise defaults and Crew slots. Add low-Unity starts at 15, 16, 30 and 31. Test 74 and 75 for both tracks. | A legal plan remains possible. Investigate four consecutive low turns despite recovery. Aim for each track to change a real choice two to five times per run. Ask players which decision changed and why. |
| B4 · Cards, traits and replayability | Run reach-first, risk-aware, organisation-first and adaptive policies. Add a beta local harness for all four seats with sitting members, then swap one trait at a time. Compare identical hands and seeds with and without each effect. | Flag a card chosen on over 80% of affordable offers across multiple strategies for review. Inspect repeated openings, ignored cards, comeback rates and late-game costs. Check that one trait never fires twice. |
| B5 · During Phase E and before release | Compare events off, questions only, then questions plus debate on matched seeds. Test neutral, aggressive and cautious answers. Keep future seeds 100–199 for confirmation after tuning. | Separate event-driven seat changes from card and visit effects. Verify both leaders, reload safety and geographical scope. Capture phone and desktop feedback from new and returning players. |

The sample sizes and review thresholds above are proposed working targets. Record each change, its rationale, the before/after figures and a revert decision. If a high action is legal but overlooked, improve its explanation first. If rarely reachable even with deliberate preparation, test a smaller threshold or a stronger build-up card separately. If always selected when offered, examine the cost and competing options. Avoid changing starting polls, trait values and card prices together.

## 5. Next feature and later roadmap

**Phase E · 4.2–4.3 / E5 / UI-5.** Audit the classic question bank, photographs and credit lines. Tag questions by office, topic, date, geographical scope and repeat eligibility. Start with one complete PM event and one opposition event. Save the pending question ID and the committed answer. Show a short response report with affected states or seat types, the political trade-off and any deadline. Use the existing preference count for all 150 seats. Avoid granting the same benefit through both legacy swing and a new track effect.

Proposed sequence — resolve cards, show dispatch, answer the national question, see consequences, advance. On turn four substitute a four-question debate for the routine question to avoid two mandatory interruptions. On turn 20 resolve the final answer before certifying the count. Keep optional Decisions independent. Confirm that reload, Back, replay and double-click cannot skip a required choice or apply an effect twice. Keep candidate-only play free of leader-only questions.

**Phase F** covers election night and negotiations, verified branches, Party Room challenges, cabinet promises and collection features. **Phase G** expands the roster, electorates, start dates and tested polling baselines before release. Retain fixed scenario snapshots for reproducible balance tests even when live polling changes.

## 6. Engineering and verification

| Area | Start in campaign-v2 |
| --- | --- |
| Hand, holds, local runs and comparisons | `hand.ts`, `cardRun.ts`, `compare.ts`, `Table.tsx` |
| National rules, AI, geography and results | `leadership.ts`, `tour.ts`, `federalAI.ts`, `national.ts`, `house.ts`, `TourHand.tsx` |
| Percentages, costs, dilemmas and promises | `attributes.ts`, `campaignEffects.ts`, `politicalPower.ts`, `localDecisions.ts`, `nationalDecisions.ts`, `dilemmas.ts` |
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

The Phase D checkpoint passed 74 tests. For a gameplay release, run `npm run build` and include the generated `../campaign-build/` with the source. Each production build changes the release stamp and resets beta runs. Keep classic saves and collection progress separate. Documentation-only edits need no game rebuild.

Serve the repository root with `python3 -m http.server 4917 --bind 127.0.0.1`. With Python Playwright and Chromium available, run these checks from `campaign-v2/` in a second terminal.

```sh
python3 board-browser.py 4917 --effects
python3 compare-browser.py 4917
python3 national-decisions-browser.py 4917
python3 federal-browser.py 4917 --effects
python3 beta-browser.py 4917
```

Keep new mechanics behind the beta switch while testing. Verify the standard route as well. GitHub Pages publishes from main. Verify the live release stamp and assets after deployment. Update this brief, the roadmap and the benchmark snapshot when a new balance baseline is accepted.

**Detailed references** · [Interface](UI-OVERHAUL.md) · [Card effects](CARD-EFFECTS.md) · [Decisions](DECISIONS.md) · [Original hand design](CARD-PLAN.md) · [Build notes](README.md)
