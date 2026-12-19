# Campaign V2
Separate preview at /campaign-build/index.html. Serve the repository root over HTTP.
Rebuild from campaign-v2 with Node 22.18+ and npm ci followed by npm run build.
Commit the campaign-build output alongside the source for static hosting.
The roster and 2025 polling places use the shared simulator data. Grey is the historical name for the O’Donoghue entry.

The map uses Leaflet and adapted Australian Bureau of Statistics ASGS 2025 Commonwealth Electoral Divisions, CC BY 4.0. To regenerate the simplified boundaries run python3 campaign-v2/boundaries.py from the repository root. Counts use the project's AEC 2025 booth data. The map is for gameplay, not legal boundary identification.

## Dickson pilot
Choose Play Dickson to start or resume a fictional 10-turn campaign. One browser-local save stores committed orders only. The six politician cards are for exploring electorates. Only Ali France has a playable campaign in this build. No national swing, real polls or campaign collection unlocks are used.
The fictional baseline and deterministic events are in game.ts. The shared ENGINE.count applies outer-metro preference flows to the adjusted primary votes. Run npm test from campaign-v2 to check the balance examples.

### Stage 2 · Original questions
Run npm run catalogue to list the original five content packs by event ID and review route. The classic packs remain authoritative for choices, follow-ups, modifiers and leader restrictions. Only six reviewed titles and prompts enter the local pilot. Run node catalogue.mjs --write after reviewing upstream wording changes. npm test checks for drift.
