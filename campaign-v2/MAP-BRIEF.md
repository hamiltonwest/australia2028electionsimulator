# Campaign ’28 | Bringing the map back into the game

**Beta geography update** · The Race panel offers Suburbs & postcodes for every electorate. Use the dropdown or select a shape to zoom. Local campaigns also offer Areas, Suburbs and Postcodes on the map. Only the selected layer and seat load on demand. Inspection never changes a campaign order.

### Boundaries and gameplay

The [ABS digital boundary files](https://www.abs.gov.au/statistics/standards/australian-statistical-geography-standard-asgs/edition-3-july-2021-june-2026/access-and-downloads/digital-boundary-files) supply 2021 SAL (Suburbs and Localities) and POA (Postal Areas), adapted under CC BY 4.0. Each is clipped to the simulator’s simplified 2025 electoral divisions. These are game-scale boundaries. POAs approximate postcodes. The explorer omits tiny overlaps flagged for review. Select Lord Howe Island by name in Sydney to view it separately.

The five playable seats keep their named campaign groups. Additional localities join the group of the closest anchor suburb. A whole locality fragment within a seat belongs to one group. For locations outside those polygons, the nearest polygon supplies the group. Booth counts measure where votes were cast, not individual voters’ home addresses. Postal areas are informational. Other electorates have boundary inspection only until candidate rules, stops and campaign groups are prepared.

### Regeneration

From campaign-v2 with Node 24, Python, Shapely 2.2 and pyshp 3.2, download the two GDA2020 shapefile ZIPs above and run

```sh
python3 map-tools/clip.py SAL SAL_2021_AUST_GDA2020_SHP.zip SAL-150.zip
python3 map-tools/clip.py POA POA_2021_AUST_GDA2020_SHP.zip POA-150.zip
python3 map-tools/layers.py SAL-150.zip POA-150.zip
python3 map-tools/build-seat.py --no-map <Seat>
node --test geography.test.mjs
```

With the repository root served on port 4917, run `python3 geography-browser.py 4917` and `python3 map-browser.py 4917` against a fresh production build.

**Decided on 20 December 2026:** the new look comes before polling places, far stops cost 1 stamina, and every campaign starts from the seat's real electorate office.

![Two concept maps of Dickson. The first shows roads, forest and water. The second adds campaign areas, a headquarters, three stops, a route and the rival's bus](map-concept.jpg)

*Concept drawn from real map data. Area shading uses 2025 polling place results. Road, water and land data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) (ODbL), via OpenMapTiles and OpenFreeMap. Seat boundary adapted from the ABS, CC BY 4.0.*

## The short version

1. **The map feels useless because place does not matter.** In a local campaign a stop's location changes one thing: whether the rival is there. Everything else comes from the card.
2. **Fix that with three ideas that build on each other.** Split the seat into five or six named areas, run the campaign from the electorate office, and let visits build lasting support in an area.
3. **Make it pay off at the ballot box.** Support built in an area makes its polling places stronger once voting opens. Three weeks of choices then show up on one map on election day.
4. **Yes, roads can be shown in our own style.** The picture above uses Dickson's real ones.

## 1. What the map did before M1

| | Local campaign | National campaign |
| --- | --- | --- |
| Shows | Seat outline, flat party colour, small dots for booths, three numbered stops | 150 seats in party colours, three numbered stops, a dotted line from the last stop |
| Place affects the result? | **Barely.** Only the rival's stop matters. Any other place gives the same result for the same card. | **Yes.** A visit moves votes in that seat, crossing a state border costs stamina, and repeat visits earn half. |
| Remembers where you have been? | No visible trace | No visible trace |
| On a phone | A strip 92 px tall | The same strip, where a northern stop can be cropped |

So the national map has a job but hides it. The local map has no job.

It also looks unfinished. There are no roads, suburbs, water or land, so a player who lives in the seat cannot find home. Party colour fills the whole shape and leaves nothing to look at.

## 2. What we want

- **A glance answers three questions.** Where am I strong? Where is the rival? Where should I go today?
- **Place changes the choice of card.** Sometimes the weaker card is right because of where it is.
- **The map remembers.** On day 21 it tells the story of the campaign.
- **A local recognises it.** Roads, suburbs, rivers and stations are where they should be.
- **Phones stay quick.** A turn still takes three taps. Nobody has to open the map to play well.

Avoid a second game beside the cards. Every map rule should appear on a Venue card in a few words, such as “Petrie · your ground +4”.

## 3. Brainstorm

Scored for how much it adds to decisions, how easy it is to grasp, and the work involved.

| Idea | How it plays | Adds | Easy to grasp | Work | Verdict |
| --- | --- | --- | --- | --- | --- |
| **Campaign areas** | Five or six named parts of the seat, each with its own voters and lean | High | High | Medium | **Core.** Everything else needs it |
| **Headquarters** | Your campaign runs from the electorate office. Nearby stops are free and far ones cost more | High | High | Medium | **Core** |
| **Local support that lasts** | Good visits build your standing in an area. The rival wears it down | High | High | Medium | **Core** |
| **Polling payoff** | Standing in an area strengthens its polling places once voting opens | High | High | Low | **Core.** Joins up with W2 |
| **Rival's bus** | The rival moves between areas, with a hint of where next | High | High | Medium | **Core** |
| **Whole hand on the map** | Venue cards sit at their place with a picture of the venue type. Diary and Crew show what they would do there | Medium | High | Low | **Core.** See below |
| Routes on real roads | A line runs from your office to today's stop along the roads | Low | High | Low | **Yes**, for feel |
| Signs on fences | Standing shows as corflutes lining the roads in an area | Low | High | Low | **Yes**, as how standing is drawn |
| Trouble spots | Today's issue belongs to an area, such as a hospital in Petrie. Going there earns more | Medium | High | Low | **Later**, easy once areas exist |
| Second office | Open a smaller office late in the campaign | Medium | Medium | Low | **Later**, as a Decision |
| Fog over rival support | Their strength is hidden until you scout | Medium | Low | Medium | **No.** Hard to explain, easy to resent |
| Road trips with several stops | Plan a route through two or three towns | Medium | Medium | High | **No.** Slows the turn. A few cards already cover this |
| Moving staff around like troops | Place volunteers on areas each day | High | Low | High | **No.** A second game beside the cards |
| Live traffic or weather | Real conditions change costs | Low | Low | High | **No** |

### Should every card in the hand go on the map?

**Venues, yes.** They are places, and each should be a small picture of its type, such as a market stall, town hall or station. Today they are plain numbers.

**Diary and Crew, only as a preview.** A radio interview has no place, and pins for it would be clutter. Instead, choosing one changes what the map shows. A radio card lights up the whole seat. Door knocking lights up streets around today's stop. Letterboxing lights up the area. The map then explains the card.

## 4. The recommended rules · Local campaigns

### Areas

Each seat has five or six areas with familiar names. Dickson could have Dayboro, Samford Valley, Petrie, Strathpine, Albany Creek and The Hills. Areas are built from real polling places, so each has a real 2025 result and a real share of voters.

| Area size | Effect on reach | Why |
| --- | ---: | --- |
| Large, such as Petrie | +3 | More voters nearby |
| Medium | 0 | |
| Small, such as Dayboro | −2 | Fewer voters, but easier to win over |

Small areas need a reason to visit, so **standing there builds one step faster**.

### Headquarters

Your headquarters is the seat's **electorate office**. It is set for you, so day 1 has nothing extra to learn.

| Seat | Office |
| --- | --- |
| Dickson | Strathpine |
| Grayndler | Marrickville |
| Rankin | Logan Central |
| Sydney | Redfern |
| Corio | Geelong |

- The office belongs to the seat. Anyone standing there uses it.
- Stops in the office's area or next to it cost nothing extra.
- **Stops further away cost 1 stamina.** The Volunteer drivers card removes that, which gives it a local job for the first time.
- **All 150 offices are in.** Addresses come from Parliament's [members' contact list](https://www.aph.gov.au/Senators_and_Members/Members), dated 29 January 2026. 97 sit on the exact building, 49 on the right street and 4 at the suburb centre. A gold house marks the office on the map.
- A few offices are just outside their own seat, such as Blaxland's in Bankstown. That is where they really are.
- A second, smaller office can be a Decision later.

### Built in M3 (beta, December 2026)

`map-tools/build-seat.py` groups each seat's suburbs into named areas and writes `campaign-geography/play/<Seat>.json`. The first five seats keep areas grouped by hand. Shapes follow the union of the seat’s clipped ABS localities. Size comes from each area's share of 2025 ordinary booth votes: at least 1.3× an even share is large (+3 reach), at most 0.6× is small (−2). Near means the office's area or one that touches it. Pre-poll centres in another seat are always far.

| Seat | Office area | Near | Far (+1 stamina) |
| --- | --- | --- | --- |
| Dickson | Strathpine (large) | Petrie, Albany Creek | The Hills, Samford Valley (small), Dayboro (small) |
| Grayndler | Marrickville (large) | Stanmore, Ashfield, Canterbury (small) | Leichhardt, Croydon Park (small) |
| Rankin | Logan Central | Springwood, Crestmead | Browns Plains, Calamvale (large) |
| Sydney | Redfern | The City (small), Newtown, Green Square | Balmain (large), Glebe |
| Corio | Geelong (large) | Norlane, Belmont (large), Whittington, Hamlyn Heights | Lara, Bannockburn (small) |

- Corio has seven areas, because Lara and the rural west are too far apart to share one.
- **Every hand has a stop near the office.** If none of the cheapest stops is near, one of them moves to a near place of the same kind (suburb, pre-poll centre or booth), so the hand costs no more than before. The rival's stop, a kept stop and a stop asked for with Borrow organisers never move. Checked over 1,000 seeded campaigns (21,000 hands).
- **Volunteer drivers** make far stops free, as on the national trail.
- Cards print the area beside the venue type, travel as “+1 travel”, and size as “+3 big area” or “−2 small area” while the card has room. The report always shows size in the Won or Lost bar.
- The map draws dotted area borders, names in Fraunces, and a faint shade with a “+1 stamina” chip on far areas.

### Standing

Your standing in each area runs from 0 to 3 and shows as signs along its roads.

- **Up 1** when a visit there works. Small areas go up 2 the first time.
- **Down 1** when the rival visits and you do not answer.
- **Each step adds 2 reach** to your visits there.
- **Two days running in the same area** adds no standing the second day, so it pays to move around.

**Built in M4 (beta, December 2026).** As above: 0–3 per area, up 1 on a visit that works (2 the first time in a small area), none on a second day running in the same area, down 1 in the rival's area when it is left unopposed (contesting the stop or Shadow the rival protects it). Each step adds 2 reach, or 3 at a polling place, which is the payoff below. Signs sit on a cream chip under the area name; a new one springs up and a lost one tips over once the day's report closes. Cards print “+N standing” while there is room, the report shows it in the Won bar with a note of what changed, and the news warns when the rival threatens an area where you have standing. Over 200 simulated campaigns per play style, players visited about five areas (most at least four), and standing added about 3 reach a day.

### The payoff

Once early voting opens, each step of standing adds **3 reach at that area's polling stops**. On election day the areas you built are the booths you win. This is also why a quiet early visit to Dayboro can matter in the last week.

### The rival's bus

- The rival appears as a bus at one of the three stops, as already planned for W2.
- It moves to a nearby area most days. A faint arrow shows the area it is likely to visit tomorrow, and it is right about two times in three.
- Meeting the bus works as it does now: it clears pressure and adds risk. It also protects your standing there.
- **Built (beta, December 2026).** A purple bus sits beside the rival's numbered pin and drives in from yesterday's stop once the day's report closes (600 ms, follows the motion setting). With a full plan, a dashed purple trail runs to a ghost bus marked “Tomorrow?”. The forecast follows from today's plan (which places you leave unguarded) and is right two times in three, seeded per day, so changing cards can move it. Areas are not in yet, so it forecasts a place rather than an area.

### A worked turn

It is day 8. Your office is in Strathpine. The hand offers a 12-reach hall in Petrie, a 16-reach road trip in Dayboro and a 13-reach marginal stop in Albany Creek, where the rival's bus is parked.

- **Petrie:** 12, +3 for a large area, +4 for your standing of 2. **19 reach**, nothing extra to pay.
- **Dayboro:** 16, −2 for a small area. **14 reach** and 1 more stamina, but it adds 2 standing before voting opens.
- **Albany Creek:** 13 reach and more risk, but leaving it alone costs you a step of standing there.

Today those three would be separated only by the number on the card.

## 5. The recommended rules · National campaigns

The beta national desk uses the same rules for both leaders. The rival chooses its base by the number of competitive seats within six points, then seats held.

- **Home base.** Choose a base city at the start. The first interstate trip into its state each week is free. Weeks start on days 1, 8 and 15. The base locks after the first order.
- **Standing by state**, from 0 to 3, earned by visits that work. Each step adds 0.02 points to a visit in that state. It replaces nothing and stays small, because seats decide the House.
- **The campaign plane.** A route line stays on the map for the last three stops and fades with age.
- **The other leader** appears as a plane at their next stop.
- **Seats in play** stand out. Safe seats fade back, and any seat within 2 points gets a clear outline.
- **City insets.** Most close seats are tiny on a map of Australia. Five capital-city boxes at the edge make them big enough to tap.

## 6. How it should look

**The idea: a printed campaign map on the office wall.** Cream paper, ink lines and pins, matching the cards and the newspaper.

| Layer | Style |
| --- | --- |
| Land | Warm cream inside the seat. Paler and faded outside it |
| Forest | Soft sage with tiny drawn trees |
| Water | Muted blue-green with a thin darker edge, never party blue |
| Highways | Gold with a dark edge |
| Main roads | Cream with a brown edge |
| Local roads | Thin and pale, shown only when zoomed in |
| Rail | Ink line with sleepers. Stations as small dots |
| Suburb names | Source Sans. Area names in Fraunces |
| Seat boundary | Heavy ink line with a pale outer edge, like a cut-out |
| Party lean | A light tint over each area, so roads and trees still show. Always paired with words, such as “Labor 53%” |
| Your office | Gold square with a house (in beta) |
| Venues | Round pins with a drawing of the venue type and its number |
| Rival's bus | A bus on a purple pin, whichever party it is |

**Rules to keep.** Red and blue only for parties. No text under 12 px. Pins never cover a suburb name. Colour is never the only sign of who leads. At most three kinds of label at any zoom.

### Motion

| Moment | Movement | Length |
| --- | --- | ---: |
| Day starts | The rival's bus drives to its new stop | 600 ms |
| Choose a Venue | Its pin lifts and the route draws along the roads from your office | 350 ms |
| Choose a Diary or Crew card | The streets or area it affects light up | 250 ms |
| Visit works | A sign pops up and the area's tint shifts | 400 ms |
| Standing lost | A sign falls over | 300 ms |
| Early voting opens | Ballot boxes drop onto the map one by one | 900 ms |
| Election night | Booths fill with colour as the count comes in | Set by the count |

All of it follows Normal, Fast and Instant, and never holds up a tap.

## 7. Phones

The map cannot need its own step, so:

- **The map is the screen.** It now fills the phone behind the cards, framed on today's three stops and the office. The strip is gone.
- **The card carries the facts.** Each Venue card gains one line, such as “Petrie · large · your ground +4”. The map confirms it but is never required.
- **Tap a pin to play its card.** The chosen card marks its pin. In beta.
- **Full map** opens with one tap and shows areas, standing and the route. Tapping an area explains it in a sheet.

## 8. Roads and map data

### What the test showed

Dickson's main roads, rail, rivers, lakes, forest and built-up areas came to about **70 KB compressed**. At that size each local seat can have its own file, loaded only when that seat is played.

Our seat boundary file is the bigger problem. It is **7.8 MB, or 2.2 MB compressed**, and every campaign loads it. A simpler version for the national view should come first and will help phones straight away.

### Where the data can come from

| Source | Good for | Licence | Notes |
| --- | --- | --- | --- |
| OpenStreetMap | Roads, rail, water, parks, suburb names | ODbL | Used for the concept. Needs a visible credit on the map |
| Geoscience Australia, Major Roads | Highways and main roads | CC BY 4.0 | Roads only. Needs its own credits. An 87 to 109 MB download to cut down |
| Natural Earth | National view | Public domain | Too coarse for a single seat |

**Recommendation:** OpenStreetMap for the four local seats and Natural Earth for the national view.

OpenStreetMap asks that people can [see the credit without having to tap](https://osmfoundation.org/wiki/Attribution). Its licence can also require sharing changes made to the data. Publishing our cut-down seat files openly under the same licence is the simple way to respect that. This is a reading of the rules, not legal advice, so check it before release.

### How to build it

- Keep Leaflet for moving and zooming. Draw the land and roads as one prepared picture per seat underneath, with areas, pins and routes as live layers on top.
- Prepare the files once with a script in the repository. Players never contact a map server, so there is no running cost and nothing to break.
- Store each stop's route in the same file, so the line follows roads without working it out on a phone.
- If a file fails to load, fall back to today's plain shapes. The game must still play.

## 9. Order of work

| Stage | What arrives | Changes rules? | Ready when |
| --- | --- | --- | --- |
| **M1 · The new look (in beta)** | Roads, land, water and suburb names for the four local seats. A lighter national map with city boxes | No | The map appears within 2 seconds on a mid-range phone. Five locals can point to a place they know |
| **M2 · The hand on the map (mostly in beta)** | In beta: full-screen map, named pins, routes, pins that play their card, and the rival's bus. Open: Venue pictures on the map | No | Choosing a card shows its effect in under 400 ms. A turn still takes three taps |
| **M3 · Areas and headquarters (in beta)** | Named areas, the electorate office and travel costs | Yes | At least one Venue in every hand is free to reach. Every hand still has a plan you can afford |
| **M4 · Standing and payoff (in beta)** | Signs, standing, polling bonus and the rival's effect | Yes | Players say why they chose a place, not just a card. Visits spread over at least four areas |
| **M5 · National** | Home base, state standing, planes and seats in play | Yes | Both leaders and the AI follow the same rules |

### Where it fits

**M1, W2, most of M2 (including the rival's bus), M3, M4 and M5 are in beta.**

- **M1 came before W2**, so polling places are drawn once, on the new map.
- **M3 and M4 before B2**, because they change results. Measuring balance first would mean doing it twice.
- **New cards (N1 on) after that**, so some can use areas. Several drafts would suit, including Sign crew, Volunteer drivers, Road trip and Two-town tour.
- **M5** uses the national forecast layer. Seats above six points fade.

## 10. Risks

| Risk | Answer |
| --- | --- |
| Too much to learn at once | M1 and M2 change no rules. The office is already chosen. Standing needs no setup |
| An office at the edge of its seat makes far areas a chore | Dickson's is in the east. Check how often each area is visited over 1,000 campaigns and adjust which areas count as near |
| The map becomes compulsory on phones | Every effect is printed on the card |
| A player snowballs in one area | Standing stops at 3, and a second day running adds none |
| Results read as real predictions | Label 2025 figures as 2025. Keep the fictional 2028 note |
| Only four local seats are mapped | The script takes any seat name, so adding a seat is data work |

## 11. M1 as built

- Each local seat has its own drawn map of 105 to 205 KB compressed, loaded only for that seat. It shows land, forest, water, rail, roads and suburb names.
- The national map fell from 2.2 MB to about 0.3 MB compressed. It gains highways, state borders and five capital city boxes that open with a tap.
- Polling places appear as small ballot boxes once voting opens, and election night shows them all.
- The map credit stays visible under the stamina cells at every size.
- If a seat's map fails to load, the plain party-colour map appears instead.
- **Borders:** wherever there are streets, the party colours, the black outline and the streets all use one exact border (`campaign-geography/edges/<Seat>.json`, from `map-tools/edges.py`). The dashed area lines stop short of it. The lighter national outlines carry on outside the street map.
- `map-tools/build-seat.py` and `map-tools/national.sh` rebuild the files. A very large seat, such as Lingiari, has street detail around its towns and a plainer map between them.
- The country view starts below the zoom that shows the whole seat, so stops stay visible in a seat the size of the Northern Territory. `map-browser.py` checks every seat in both browser engines.
- **Fixed with W2:** ordinary stops and booths now sit inside their seat. Only real shared early voting centres can be outside it. Also, and the Sydney map includes the Balmain peninsula, which the first version left out.
- **Still open:** real phones are untested.

## 12. Smooth zoom (beta, 23 Dec 2026)

- The wheel, trackpad and + and − buttons glide continuously around the cursor or the centre. A long pull out settles on the whole country.
- **Nothing is painted while the map moves.** Streets, seats and national roads are finished pictures painted in the background (`artWorker.ts`, `painters.ts`, `artPaint.ts`, `seatPaint.ts`). The page only slides and scales them (`Picture` in `mapArt.ts`), then swaps in a sharp one when the zoom settles.
- **Fast zooms:** streets take about ten times longer to paint than seats, so each has its own worker. The seat's streets are also kept ready at five heights (`ladder` in `mapArt.ts`), painted in quiet moments. During a zoom the picture nearest the right size shows, so road widths stay right. A fling is capped at about ten zoom levels a second.
- A small picture of the whole country sits underneath, so there is never a gap while zooming out.
- Each picture is capped at 9 million pixels. The first version (23 Dec, morning) moved about 45 million on a 150% display, which is why it lagged.
- `Touch` in `mapArt.ts` handles clicks and hovering, and draws nothing. `glide.ts` holds the movement.
- Area names show only where they fit. Small names and pins hide when far out.
- The thin square lines in the sea were the straight edges of each seat's map data being drawn as shoreline. Those edges are now left out.
- Measure at 1920×1000 at 150% and 2560×1300, not only 1440×900. Without a graphics card, slow frames (over 34 ms) while zooming fell from 47 of 55 to 20 of 125 at 150%, and from 20 of 116 to 1 of 154 at 1440×900.
- The standard game keeps its old map.

## Sources

- Map code and rules: `Atlas.tsx`, `cardRun.ts`, `rival.ts`, `leadership.ts`
- [OpenStreetMap attribution guidelines](https://osmfoundation.org/wiki/Attribution)
- [Geoscience Australia Major Roads](https://data.gov.au/data/dataset/major-roads)
- [OpenFreeMap](https://openfreemap.org)
