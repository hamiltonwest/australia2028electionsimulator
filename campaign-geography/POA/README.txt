Australia 2028 campaign map study | POA | 150 House electorates
One GeoJSON file per simulator seat. Load just the selected seat. Coordinates use longitude then latitude. Preserve codes as strings, including leading zeroes. The CSV links ABS codes and seat names. An ABS area may span multiple seats.
SAL = Suburbs and Localities. POA = Postal Areas, statistical approximations of postcodes. These are not current postal delivery boundaries or official electoral maps.
The source is ABS ASGS Edition 3 POA 2021 GDA2020, clipped to the simulator's simplified 2025 Commonwealth Electoral Divisions. Grey is named O'Donoghue in this dataset. GDA2020 coordinates treated as equivalent to WGS84 at game scale. Simplification at 0.00018 degrees and rounding to five decimals may cause small gaps or overlaps. Tiny boundary fragments can be artefacts. Review=true flags intersections under about 1 hectare or 0.1% of the ABS feature. Part is approximate share of the source shape by degree area. Neither field estimates population or votes.
Use AEC booth counts for gameplay weights. Group neighbouring localities before presenting them as campaign regions. No live game behaviour is changed.
Adapted from Australian Bureau of Statistics data, © Commonwealth of Australia, CC BY 4.0 https://creativecommons.org/licenses/by/4.0/
https://www.abs.gov.au/statistics/standards/australian-statistical-geography-standard-asgs/edition-3-july-2021-june-2026/access-and-downloads/digital-boundary-files/POA_2021_AUST_GDA2020_SHP.zip
https://github.com/hamiltonwest/australia2028electionsimulator/blob/f0070bb/campaign-geography/seats.geojson
To reproduce, from campaign-v2 run python3 clip.py POA input.zip output.zip
