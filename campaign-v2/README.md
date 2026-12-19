# Campaign V2
Separate preview at /campaign-build/index.html. Serve the repository root over HTTP.
Rebuild from campaign-v2 with Node 22.18+ and npm ci followed by npm run build.
Commit the campaign-build output alongside the source for static hosting.
The roster and 2025 polling places use the shared simulator data. Grey is the historical name for the O’Donoghue entry.

The map uses Leaflet and adapted Australian Bureau of Statistics ASGS 2025 Commonwealth Electoral Divisions, CC BY 4.0. To regenerate the simplified boundaries run python3 campaign-v2/boundaries.py from the repository root. Counts use the project's AEC 2025 booth data. The map is for gameplay, not legal boundary identification.
