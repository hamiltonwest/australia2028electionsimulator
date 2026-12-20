# Campaign V2

[Design brief, balance plan and AI handoff](DESIGN-BRIEF.md) · [Campaign V2 roadmap](ROADMAP.md) · Current progress and delivery order for all stages.

Campaign beta at `/campaign-build/?effects=1`. Start a 20-turn campaign and select the Unity, Support or PP counter for details. Playtest runs have separate local and national save slots. Playtest wins do not award collection unlocks. The standard address keeps existing rules. With the repository served on port 4917, run `python3 desk-browser.py 4917` to check the beta and `python3 board-browser.py 4917` to check the standard game.

The beta desk uses Fraunces and Source Sans 3, and the between-turn newspaper uses Newsreader and UnifrakturCook. All are self-hosted under the SIL Open Font License. Card photos are in `assets/img/campaign-cards`. Their sources and licences are in `cardArt.ts` and shown in the game under **Menu → Cards and photo credits**.

Open **Compare → Multiple cards** to try a different plan without ending the turn. Check **Decisions** for one-turn dilemmas and extra options when Unity, Candidate Support or Public Confidence reaches 75%. These actions compete for one decision per turn. Run `python3 compare-browser.py 4917` to check both roles.

National beta campaigns include Party Unity, Public Confidence, state hearing promises, Team meetings, Backbench Peace Summits and a two-seat Digital Blitz. Select a complete plan at an outer-metro seat, then choose Decisions to extend the visit. Run `python3 national-decisions-browser.py 4917` to check both leaders through reload.

Each production build stamps a release ID in the HTML. Beta runs resume only within that release. Classic campaign data and collection unlocks stay separate. Test a simulated update with `python3 beta-browser.py 4917`. Beta hands open at 3/2/2. Support or Confidence sets the Diary row and Unity sets the Crew row. Both beta campaigns share one top bar, the Decisions drawer and row tabs on phones.

Separate preview at /campaign-build/index.html. Serve the repository root over HTTP.
Rebuild from campaign-v2 with Node 22.18+ and npm ci followed by npm run build.
Commit the campaign-build output alongside the source for static hosting.
The roster and 2025 polling places use the shared simulator data. Grey is the historical name for the O’Donoghue entry.

The map uses Leaflet and adapted Australian Bureau of Statistics ASGS 2025 Commonwealth Electoral Divisions, CC BY 4.0. To regenerate the simplified boundaries run python3 campaign-v2/boundaries.py from the repository root. Counts use the project's AEC 2025 booth data. The map is for gameplay, not legal boundary identification.

The [planned card catalogue](CARD-CATALOGUE.md) is generated from `card-plan.txt`. Run `node --experimental-strip-types card-plan.mjs` after editing it.

## Current preview · Stage 4.1 and UI-1–4

Choose **National campaign** to lead Labor or the Coalition for 20 turns. The three polling scenarios each save separately per party in browser storage. Choose **Local campaign** for the nine-card candidate game. See [the roadmap](ROADMAP.md) for the active rules and upcoming stages.

Run `npm test` and `npm run build` in this directory. With the repository root served on port 4871, run `python3 federal-browser.py 4871` for both national roles and `python3 keep-browser.py 4871` for local card checks. Run `python3 motion-browser.py 4871` for fresh deals, carried cards, skip, replay, journal and reduced-motion checks. Browser tests use Playwright and Chromium.

Run `python3 swing-map.py` from campaign-v2 after replacing the ABS-derived division boundaries, then rebuild. The compact dispatch map is derived from campaign-geography/seats.geojson and shares its attribution. It only illustrates national movement.

## Earlier pilots

### Dickson pilot
Choose Play Dickson to start or resume a fictional 10-turn campaign. One browser-local save stores committed orders only. The six politician cards are for exploring electorates. Only Ali France has a playable campaign in this build. No national swing, real polls or campaign collection unlocks are used.
The fictional baseline and deterministic events are in game.ts. The shared ENGINE.count applies outer-metro preference flows to the adjusted primary votes. Run npm test from campaign-v2 to check the balance examples.

### Stage 2 · Original questions
Run npm run catalogue to list the original five content packs by event ID and review route. The classic packs remain authoritative for choices, follow-ups, modifiers and leader restrictions. Only six reviewed titles and prompts enter the local pilot. Run node catalogue.mjs --write after reviewing upstream wording changes. npm test checks for drift.

### Stage 2.1–2.2 · Dickson
The new default uses a separate version 2 save. Open Original Dickson save to resume a 0.3 run. The same seed reproduces issues, press questions and random checks for identical orders. The deck asks three or four local questions per campaign. Answers can create a forum obligation, risk a press backlash or trade support for power. A pending question resumes after opening Play Dickson. Only committed orders and answers persist.

Run python3 browser-test.py with Playwright and Chromium installed, serving the repository root on port 4197. It checks desktop and phone runs, pending questions, the count, replay and the old save slot.

### Strategy checks
Run node --experimental-strip-types balance.mjs to compare five scripted behaviours on the same 1,000 seeds. Standing orders stays in one place. Media repeatedly interviews. Field follows the rival with forums and alternating recruitment and door shifts. Old routine follows the issue bonus. Adaptive also considers commitments, banked briefings and available teams. These checks measure scripts, not human difficulty.

### Dickson cards · 2.25
Select Play Dickson · Cards. Older save slots remain under Previous campaigns. The new campaign stores committed orders, answers and redraws in campaign_v2_dickson_cards_3. Partial selections are local to the screen. A turn costs the sum of the three cards less the displayed matching discount. Stamina resets to 10 plus last turn's card modifiers only, capped to 7–15.

Venue 1 is the rival's stop. Venue names come from 2025 polling places. The scenario assigns fictional traits, not demographic claims about suburbs. Press questions still come between turns. Hearings accept either forum card. The campaign lasts ten turns.

Run python3 cards-browser.py 4197 against a local build on port 4197. Run node --experimental-strip-types cards-balance.mjs to compare four scripts over 1,000 shared seeds. All take the media reply and never redraw. “Immediate” picks the highest upside and ignores risk. “Adaptive” weights odds and next-turn energy. These are diagnostic comparisons, not human win rates.

### 20-turn Dickson campaign
Choose Play Dickson, then select a Labor candidate and party leader. The nominee defends the seat from 27 March to 28 April with a count on 29 April 2028. Each pairing has a separate local run. Classic strengths and liabilities are adapted for local play in cardRun.ts. The final four turns simulate early voting. Dispatches use the original credited question photography. Development saves may reset as the rules change.

Run python3 leaders-browser.py 4198 against a build served from the repository root on port 4198. For a strategy comparison use node --experimental-strip-types cards-balance.mjs 200 jim_chalmers ali_france adaptive. Arguments are seed count, leader ID, nominee ID and optional strategy.

### Rival tactics and expanded deck
The 20-turn game draws from 12 venue types (including the rival), 14 diary cards and 13 crews. Five special pairs replace generic bonuses. Two consecutive diary plays with the same local or media tag trigger a 70% counter check. Otherwise the rival draws normally from four tactics, including the possibility of targeting the same tag by chance. The tactic and issue stay fixed through a redraw. The expanded deck starts fresh save slots because the same seed now deals different cards.

### Career progression
The four-seat picker supersedes free selection in the Dickson prototype. See ROADMAP.md for eligibility. Build from a checkout that includes campaign-geography, assets/css, the shared card and member artwork, logos and scripts. Run python3 leaders-browser.py PORT against a server at the repository root. This uses isolated browser contexts with synthetic classic game results.
