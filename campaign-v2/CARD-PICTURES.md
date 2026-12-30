# Card pictures · sweep and shopping list

**Beta update.** See `betaPhotos.ts` for sourced replacements, including editorial images. About lists links and rights status. The following audit and selection rules describe the original set.

[Card catalogue](CARD-CATALOGUE.md) · [Design brief](DESIGN-BRIEF.md) · Pictures: `assets/img/campaign-cards/{id}.webp`, crop and credit in `cardArt.ts`

Swept 22 Dec 2026 against all 47 card pictures. Each picture was checked against its card's title and what the card does.

**Rules for new pictures** (as for the current set):
- Public domain or Creative Commons. Record the credit in `cardArt.ts` and Menu → Cards and photo credits.
- Australian settings where a place shows.
- No identifiable politicians, party branding or real campaign material.
- Landscape at 600 × 400 or larger, with the subject clear in the middle third, because phone cards crop hard.

## Replace: the picture does not show the card (19)

| Card | Now shows | Problem | Picture needed |
| --- | --- | --- | --- |
| Friendly Crowd (`home`) | An empty playground | No crowd at all | A small, warm local crowd: a community fete, footy club barbecue or street festival |
| Headquarters (`hq`) | Open timber doors | Could be any building | A shopfront campaign office, or an office with desks, phones and volunteers |
| Local Studio (`studio`) | A plain concrete building | Not a studio | A community radio or local TV studio: microphones, desk, on-air light |
| TV Studio (`tv`) | City towers from below | Not a studio | A television studio floor with cameras and lights |
| Talkback Calls (`callin`) | Transmission towers | Reads as power lines | A radio desk with a microphone and headphones, or a phone on a studio desk |
| TV Debate (`night`) | Melbourne skyline at night | No debate | Two lecterns on a lit stage, with an empty debate set |
| Social Post (`post`) | Sydney skyline | No phone or post | A hand holding a phone, with the screen blurred or generic |
| Photo Opportunity (`photo`) | Sydney Harbour and the Opera House | Tourist shot | Press photographers and camera crews at an outdoor doorstop |
| Camera Operator (`camera`) | Sydney Harbour Bridge | No camera | A camera operator filming with a shoulder camera |
| Digital Team (`digital`) | City lights on a river | No team | People at laptops editing video or social content |
| Research Desk (`research`) | Reserve Bank entrance | A bank, not research | A desk with briefing papers, folders and a laptop |
| Phone Bank (`phones`) | A city from the air | No phones | Volunteers making calls at long tables |
| Media Advisers (`media`) | Parliament House | Same idea as Policy Launch | Advisers briefing someone before an interview, or a press office |
| Press Delegation (`press`) | The House of Representatives chamber | The chamber, not the press | A press gallery or a media scrum with microphones |
| Branch Mentors (`mentors`) | Sausages on a barbecue | **Duplicate** of Democracy Sausage Stall | An older volunteer coaching a newer one at a branch meeting |
| Volunteers (`volunteers`) | Voters outside a Salvation Army hall | **Duplicate** of Early Voting Centre | Volunteers in matching shirts handing out leaflets |
| Reply to Residents (`letters`) | A suburb from the air | Same look as Marginal Area | A desk with letters and envelopes being signed |
| Listening Session (`listen`) | A heritage pub | Reads as a pub | A small circle of chairs in a community room, or a candidate listening at a café table |
| Stand Down (`off`) | A reef from the air | Reads as a holiday | An empty, quiet campaign office at night, or stacked chairs after an event |

## Improve: the picture fits loosely (10)

| Card | Now shows | Better picture |
| --- | --- | --- |
| Morning Radio (`radio`) | Morning traffic into Brisbane | A radio microphone at dawn. The traffic suits Station Greetings better |
| Station Greetings (`commute`) | A terminal concourse (looks like an airport) | Commuters at a suburban railway station entrance in the morning |
| Community Forum (`forum`) | Warwick Town Hall from outside | People seated in a hall facing a microphone. The exterior repeats the Town Hall venue |
| Doorknocking (`doors`) | Weatherboard houses on a street | Someone at a front door with a clipboard (face away or blurred) |
| Letterbox Run (`leaflet`) | Homes and apartments among trees | A row of letterboxes, or a leaflet going into one |
| Full Mobilisation (`blitz`) | A historic black-and-white crowd | A modern crowd of volunteers setting out together |
| Volunteer Drivers (`drivers`) | A motorway distance sign | Volunteers loading a car, or a car of volunteers on a country road |
| Mobile Polling Team (`mobile`) | A hospital building | Polling officials with a ballot box at an aged-care home |
| Showground Booth (`showground`) | Mostly sky and a tree; the marquee is cut off | Recrop lower (y about 85%) or replace with a showground pavilion with voters |
| Policy Launch (`policy`) | Parliament House | A lectern with microphones at a launch venue |

## Fine as they are (18)

Shopping Strip, Marginal Area, Hostile Turf, Station, Town Hall, Road Trip, Office, Rival Stop, Street Walk, Marathon Rally, Union Organisers, Quiet Preparation, Early Voting Centre, Pre-Poll Queue, Shopping Centre Pre-Poll, School Polling Place, Church Hall Booth and Democracy Sausage Stall.

## Order to source them

1. **The two duplicates:** Volunteers and Branch Mentors, because the same photo shows twice in one hand.
2. **The media set, which mostly shows Sydney landmarks today:** Social Post, Photo Opportunity, Camera Operator, Digital Team, TV Studio, TV Debate, Talkback Calls and Local Studio.
3. **The field set:** Phone Bank, Headquarters, Friendly Crowd, Listening Session, Reply to Residents, Research Desk, Media Advisers, Press Delegation and Stand Down.
4. **The improvements list.**

## Drawn, not photographed (35)

These 35 cards carry an original flat illustration made for the game (`tools/card-art.py`), not a photograph. They are listed here so they can be swapped for real photos when good ones are found; until then they are safe to ship, since nothing in them is anyone's copyright. Every other card uses a real photo. To redraw one, edit its scene in `tools/card-art.py`, run the file, and save the SVG as `assets/img/campaign-cards/<id>.webp` at 600 × 400.

**Venue cards (8)**

| Card | id | The drawing shows |
| --- | --- | --- |
| Retirement Village | `village` | Two neighbours sharing a letter outside a row of villas |
| Factory Floor | `factory` | Workers in hard hats outside a factory |
| Library | `library` | A reading table in front of full bookshelves |
| Airport | `airport` | A plane taking off at dusk |
| Main Street Parade | `parade` | A marching band under bunting on a main street |
| Outside Broadcast Van | `van` | A broadcast van with its dish up |
| Courthouse Steps | `courthouse` | A speaker at microphones on courthouse steps |
| Rival Heartland | `heartland` | A lone campaigner walking a road lined with signs at sunset |

**Diary cards (11)**

| Card | id | The drawing shows |
| --- | --- | --- |
| Two-Town Tour | `twotown` | A campaign bus on the road between two towns |
| Street Stall | `stall` | A street stall with leaflets under an awning |
| Press Conference | `presser` | A speaker behind a lectern of microphones |
| Night Shift Visit | `nightshift` | Hospital workers outside at night |
| Sunday at Home | `sunday` | A quiet house with a hills view and a white fence |
| Strategy Retreat | `retreat` | A whiteboard by a creek with stools around it |
| Campaign Review | `review` | Two people sorting cards on a pin board |
| Pledge Signing | `signing` | A hand signing a large pledge |
| Exclusive Story | `exclusive_story` | A front page with a press pass and a coffee |
| Early Voting Push | `evpush` | A line of voters outside an early voting centre |
| Final Pitch | `finalpitch` | A speaker on a lit stage before a crowd |

## Borrowed photos on the N2 and N3 cards

The 62 newest cards use photos the site already had, cropped differently from any other card. They are all public domain or Creative Commons, with credits in `cardArt.ts`, but many show a related subject and not the thing itself. Source these after the four groups above, starting with the cards that show people: Celebrity Guest, Interns, Pollsters and Canvassers.
