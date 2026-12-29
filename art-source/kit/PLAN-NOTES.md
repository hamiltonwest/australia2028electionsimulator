# Vault Legends build plan (29 December 2026)
- Pulling a chase card unlocks normal leader cards for everyone on it. Those cards: no Vault tag or border, years rarity, existing L- number, one strength + one weakness, normal pool, hidden until unlocked.
- No leader or Vault packs. State packs: local candidate, any candidate, any leader (50% missing). Chase replaces the leader slot: portrait 1:20, relic 1:80, spill 1:120, guarantee on 25th. No doubles. Print runs 75 / 50 / 25.
- Perk pairs: pairs.py (Holt final: All the Way with LBJ change r5, Vietnam Backlash mediaCrew r-4). Pack simulation: packs.py.
- Later: chase cards for all leaders. Old game still sells Legends for Dust in the shared wallet: must not unlock here.
Update, 14:10: old game will be replaced by the beta, ignore its shop. Portrait print run 100. Dust never buys packs.
- Binder: buy candidates by border: E 1000, D 1500, C 2500, B 4000, A 6500, P 10000. Borders: Chrome 500, Parliament Prism 1500 (1000 from Chrome), set frame 1000 a card once the set is complete (SETS in assets/js/campaign-collection.js; hidden leaders shown as blank slots). Beta already draws foil-1, foil-2 and set-done.
Update 14:13: four tiers. Portrait (Curtin, Chifley, Chipp, Stott Despoja) 1:20 run 150; Signed Portrait (10) 1:40 run 100; Dismissal 1:80 run 75; Spill 1:120 run 50/25.
Update 14:16: 'Zero to 76' Easter egg (Katter 1 seat, Democrats 0) on ROADMAP as 6.2, later. Until then Chipp/Despoja lead Independents locally.
Update 14:45: STAGE 1 DONE and on main. 18 = normal leaders (hidden), 22 former-member candidate cards (guests.ts), Katter uses katter_kennedy. Vault packs (Dust) still open them until stage 2 (chase cards in packs). Rarity = years for every leader. Next: leaders into state packs. Nine portraits wanted from user: McEwen Holt Joh Gorton Fraser Anthony Chipp Fischer Despoja.
Update 15:35: STAGES 2+3 DONE, live (ebb8727). State packs = 3 candidates + 1 leader (half the time home state). Legends in legends.ts; viewer assets/legends/view.html built by legends_out.py + legends_view.py. Spill five hidden from ordinary packs.
Store/binder DRAFTS sent (drafts/desk, not in game): "Billycart" shop in desk laptop tab / phone; ring binder with sleeves, price stickers on empty pockets, black page with screw-down cases for Vault Legends. Await approval.
Binder rule: pocket = card's true shape plus one even margin (5px, 12px for Vault cases, 4px phone). Never stretch a card.

## 29 Dec, afternoon: binder and Daintree live (1da4a62)
Binder.tsx (leaf page turns, sleeves, buy with Dust), Store.tsx = Daintree parody shop, Cork.tsx shared corkboard. Next: borders with Dust, then the bigger Vault Legend pull.
Dispatch Box draft: disp.py + disp_img.py (Albanese pointing). Needs better Taylor photo and both real signatures. Ley now in The Concession; 10 series.
Dispatch Box: overworked version rejected; clean vs.py direction approved, user wants it a little fancier but not over the top. Starter card: owned by default, unlocks Albanese + Taylor.
Acting PM: die-cut acting.py approved in principle; faces normalised with fit(). Vaile + Marles photos small, ask for bigger.
- The Concession: con.py, drafts sent 29 Dec (CN-01 to CN-04, clear band, big photo heads on drawn bodies). Awaiting approval. Bigger Shorten photo wanted.
- The Concession v2 (29 Dec): white-border classic look, faded colour person on black-and-white photo; conc2.py + dep.py. Latham: Labor logo on front, One Nation on back, two weaknesses from leaderTraits. Replaces big-head version.
- Concession backs: no strengths or weaknesses (they live on the game's leader cards). Eye lines matched on fronts.
- Latham flicker: rests on Labor (logo, frame red), blends to One Nation orange as the card tilts, both sides, via --m 0..1 from tilt; source flick.py. Port into useCardMotion when the series is built. Shoulders rebuilt from the real photo.
- Concession fronts: black fade round every photo; Latham open collar (no buttons).
- Please Explain (PE-01 to 04, orange) and Green Wave (GW-01 to 12, green): shared angled silver frame, photo cut-out popping over the top; popcut.py, popimg.py, popcard.py. Drafts sent 29 Dec. Back facts (years, jobs, one-liners) still to verify.
- Hanson photo for PE-01: ABC News, 15 Sep 2016 (page credits Nicholas Haggarty for most Hanson shots; confirm this one), abc.net.au/news/2016-09-15/.../7845648. Permission needed.
- 29 Dec 17:36: PE/GW v2: designed scenes (radio waves, green waves), bodies stay inside the frame except Joyce, Roberts, Bandt, Chandler-Mather; gold foil stamped print numbers (stamp.py, same as first set) on PE, GW and Concession.
- 29 Dec 17:52: Joyce other arm and Bandt sleeve inside frame; Shoebridge left hand out; stamps straight.
- The Crossbench (CB-01 to 06): same frame; teal (#0fa3b1) for Community Strong (Steggall, Spender), grey for independents (IND hexagon); chamber seating plan scene. Drafts sent 29 Dec. Back facts to verify.
- State Heroes (SH-01 to 17): white border, state flag behind, emblem per state named after the parliament's street (Macquarie St bridge, Spring St parliament, George St sun, North Tce piping shrike, Harvest Tce swan). state.py. No Tasmania, ACT or NT leaders in the series. Back facts to verify.
- State Heroes v2: flags are rendered cloth (flags.py; badge shapes adapted from circle-flags, MIT); emblems share one template (disc + 156px picture + name + gold second line with stars).
- State Heroes: state name + series name now on a state-colour ribbon with a star medallion.
- State Heroes: ribbon was 'a bit much'; now bold state-colour text with a small gold star, no band.
- Red Chamber (RC-01 to 09) and Green Chamber (GC-01 to 21): marble columns, leather behind, dark title bar, Parliament flagpole roundel (Senate/House), party badge bottom right. chamber.py, chimg.py. Drafts sent 29 Dec. Back facts to verify.
- Green Chamber 'Hawke' = ALEX Hawke (Mitchell), not Bob. Bob Hawke already has the Hawke-Keating dual signature.
- Renamed 29 Dec: Red Chamber = Upper House (UH-01 to 09), Green Chamber = Lower House (LH-01 to 21).
- Cabinet-in-Confidence (CC-01 to 12): manila folder on timber, photo print + paperclip, redacted notes, red stamp, sticky note per minister; cabinet.py, cabtex.py. Drafts 29 Dec. Facts to verify. Idea: tilt to read under the redactions.
