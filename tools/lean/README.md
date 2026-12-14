# Ideological lean — data build

`build.py` (with `vv.py`) generates `assets/wiki-studio/us-lean-data.js` and refines third-party ideology in `us-thirds.js`.

Inputs (not committed; download them and fix the paths at the top of each script):
- Voteview member ideology: https://voteview.com/static/data/out/members/HSall_members.csv
- MIT Election Lab, U.S. Senate statewide 1976–2024: https://doi.org/10.7910/DVN/PEJ5QU
- MIT Election Lab, U.S. House 1976–2024: https://doi.org/10.7910/DVN/IG0UN2

`benchmark.js` scores the lean against the independent benchmarks in `assets/wiki-studio/lean-benchmarks.json`:
Berry et al. citizen ideology (1960–2012), Gallup, and held-out third-party votes. The era weights in `us-thirds.js` (ERA_DEFAULT)
were chosen with it. Full citations: `wiki-studio-credits.html`.
