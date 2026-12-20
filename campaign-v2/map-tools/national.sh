#!/bin/sh
# Light national map. Run from an empty folder after: npm i mapshaper
# Boundaries: seats.geojson (adapted ABS, CC BY 4.0). Roads: Natural Earth, public domain.
G="$1" # path to campaign-geography
curl -sLo roads10.geojson https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_roads.geojson
npx mapshaper "$G/seats.geojson" -filter-islands min-area=3km2 remove-empty -simplify visvalingam weighted interval=350 keep-shapes -clean -o precision=0.001 "$G/seats-light.geojson"
# states.json is [{"name":seat,"st":state}] taken from SIM.DATA.seats
npx mapshaper "$G/seats-light.geojson" -join states.json keys=name,name -dissolve st -innerlines -o precision=0.001 borders.geojson
npx mapshaper roads10.geojson -clip bbox=112,-44,154,-10 -filter 'type=="Major Highway"||type=="Secondary Highway"&&scalerank<=6' -each 'big=type=="Major Highway"' -filter-fields big -dissolve big -simplify interval=1200 -o precision=0.01 highways.geojson
# national.json holds borders, highways and roads as lists of [lat,lon] lines.
