# Ideological lean — data build

`build.py` (with `vv.py`) generates `assets/wiki-studio/us-lean-data.js` and refines third-party ideology in `us-thirds.js`.

`build_extra.py` (run after `build.py`) adds survey, legislature, pre-1976 House, county and census data.

Inputs (not committed; download them and fix the paths at the top of each script):
- Voteview member ideology: https://voteview.com/static/data/out/members/HSall_members.csv
- MIT Election Lab, U.S. Senate statewide 1976–2024: https://doi.org/10.7910/DVN/PEJ5QU
- MIT Election Lab, U.S. House 1976–2024: https://doi.org/10.7910/DVN/IG0UN2
- Caughey & Warshaw replication data (file caughey_warshaw_summary only): https://doi.org/10.7910/DVN/K3QWZW
- American Ideology Project state file: https://doi.org/10.7910/DVN/BQKU4M
- Shor & McCarty aggregate data: https://doi.org/10.7910/DVN/AP54NE
- Tamas, US House 1840–1974: https://doi.org/10.7910/DVN/WAWZWZ
- MIT Election Lab county presidential 2000–2024: https://doi.org/10.7910/DVN/VOQCHQ
- Census Working Paper 56 combined state tables: https://www2.census.gov/library/working-papers/2002/demo/pop-twps0056/tabs15-65.xlsx

`model.js` (run last) fits the state-space model — measurement noise per source and era by EM, drift and landslide factor on the tuning elections, ± calibration against Berry et al. — and precomputes every election's default lean into the data file. `sweep.js` tunes on elections in years divisible by 8 and reports the untouched rest. `benchmark.js` scores the lean against the independent benchmarks in `assets/wiki-studio/lean-benchmarks.json`:
Berry et al. citizen ideology (1960–2012), Gallup, and held-out third-party votes. The era weights in `us-thirds.js` (ERA_DEFAULT)
were chosen with it. Full citations: `wiki-studio-credits.html`.
