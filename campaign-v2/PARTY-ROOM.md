# The Party Room · leadership challenges

Phase F of the beta. The owner’s brief of 28 December 2026 sets fifteen stages, PR0 to PR14. All are built. This page says what each one does, what it measured and what is still open.

**Play it:** Lead a Party → Challenge for the Leadership. You need the challenger’s card, or use the practice room. The [test address](https://electionsimulator2028.au/campaign-build/?effects=1#partyroom) opens every challenger.

| Stage | What is in the beta |
| --- | --- |
| PR0 | Rosters, offices and listed factions as of December 2026, with sources below |
| PR1 | Fourteen challengers: nine Labor, five Liberal. Each has a home seat, an election trait pair and a party room trait pair |
| PR2 | The numbers game, and the practice room of 36 votes |
| PR3 | The desk: phone, whiteboard, laptop, promises, newspaper, notes and rules. The light changes each round |
| PR4 | 124 Labor and 50 Liberal votes, with photos, networks, faction, state, seat risk and ministry views |
| PR5 | Six ways to argue. Colleagues who are nearly there say what they want; agree, promise less, ring back or refuse |
| PR6 | 24 Labor or 19 Liberal jobs, double promises, displaced ministers, forming the ministry |
| PR7 | Seven kinds of leader with limited capital and knowledge |
| PR8 | 100 events, three leaks, polling, research, mobilising and mending fences |
| PR9 | Ballot, tie, unopposed, standing aside, defeat and defending your own seat |
| PR10 | Unity, Confidence, Power, vote, a honeymoon that fades, up to four benefits or liabilities, three portfolios and up to three promises to keep |
| PR11 | April 2027: ten rounds, then four decisions in a year in office |
| PR12 | Every challenger has a route. See the table |
| PR13 | The parties’ real rules, as an option |
| PR14 | Sound, four difficulties, eight seals, reduced motion, phones from 320 px |

## Real and invented

**Sourced** (Wikipedia, read December 2026: Second Albanese ministry, Taylor shadow ministry, Members of the Senate 2025–2028, Labor Left, Labor Right, National Right, Moderates, Centre Right): who sits, for which seat or state, which job they hold and which faction page lists them. People on no list, or on two, are Unaligned. Margins come from this game’s own forecast.

**Invented:** nature, concerns, networks, moods, promises and votes. They follow fixed rules in `partyRoster.ts`. The setup screen says so. Real colleagues are described on the phone, never quoted.

**Real rules**
- Labor in government: three quarters of the caucus must petition, then caucus and party members have half the vote each. A leader can also resign or ask for a ballot. Source: Parliamentary Library quick guide on party leadership changes.
- Liberal in opposition: a leader who has not won an election can be removed by a simple majority. The two-thirds rule of 2018 protects only a prime minister who won one.
- How party members would vote is invented.
- The caucus rules are an internal document. Check them again if either party changes its rules or government changes hands.

## Measures

Scripts, not people. 200 challenges for each cell, except 80 for Labor in Labor Recovers.

| How they play | Labor · Blues | Labor · Recovers | Labor · Rebirth | Liberal · Blues | Liberal · Recovers | Liberal · Rebirth |
| --- | --- | --- | --- | --- | --- | --- |
| Random play | 0% | 0% | 0% | 0% | 0% | 0% |
| Factions alone | 42% | 18% | 65% | 37% | 41% | 7% |
| Jobs alone | 10% | not rerun | 24% | 35% | 44% | 10% |
| Marginal seats alone | 35% | 8% | 55% | 41% | 16% | 0% |
| Unity message alone | 53% | 29% | 75% | 32% | 50% | 7% |
| Leaks and pressure | 11% | not rerun | 31% | 9% | 2% | 1% |
| Careful, mixed play | 81% | 53% | 93% | 71% | 79% | 34% |

Careful play in Mid-Term Blues: Backbencher 100%, Minister 81%, Powerbroker 60%, Kingmaker 13%, April 2027 49%, real Labor rules 48%.

Careful play by challenger: Plibersek 92%, Clare 94%, O’Neil 94%, Burke 90%, Bowen 90%, Chalmers 81%, Wells 76%, Marles 70%, Butler 63%. Tehan 82%, Hastie 68%, Wilson 50%, O’Brien 55%, Leeser 44%.

- The brief’s bands are 70–85% for highly optimised play, 25–40% for factions, 25–45% for jobs and 5–15% for random play.
- Random play is still under the band at about 0%. Jobs alone can’t win a room of 124.
- Kingmaker may be too hard, and Clare, O’Neil, Burke, Bowen and Plibersek a little easy.
- Not tested: whether people understand why they won or lost, or whether it’s fun. That needs players.

## Still open

- Third candidates as a full contest. One event covers it for now.
- A separate Nationals room and Coalition bargaining, governing between elections, historical challenges and challengers from outside Parliament. The brief lists these as later expansions.
- The 1,000-seed study across every scenario, including who wins both the room and the election.

## Files

`partyRoom.ts` rules · `partyRoster.ts` rooms · `partyRoomEvents.ts` events · `partyRoomMods.ts` what carries over · `partyRoomRecord.ts` seals and unlocks · `partyRoomWords.ts` manner · `PartyRoom.tsx`, `partyRoomParts.tsx`, `partyRoom.css` set-up, count and aftermath · `spill/` the office itself · `nationalLeaders.ts` leaders · `partyRoomFixture.ts` practice room · `partyRoomPlayers.ts`, `party-room-balance.mjs` scripts · `tools/party-margins.mjs` remakes `partyMargins.json` after a forecast change · `party-room-browser.py` plays it at six sizes.

## The office (December 2026)
The contest is played from the member's own desk. `spill/Room.tsx` holds the room and decides nothing: every action goes through `partyRoom.ts`.
- **Speech** (`Speech.tsx`): starts pinned to the board. Its gaps set the message, two policies, a state and the style. Nothing can be done until it is signed (`draft` in the save).
- **Board** (`board.ts`): everyone in the room, as 3 by 4 prints, sized to fit. A photo slides when someone moves.
- **Phone, book and call** (`names.ts`, `Book.tsx`, `Talk.tsx`): everyone has a four-digit extension. The book opens from its tabs and turns pages; organisers have boxed ads. The call is made of the desk phone's own parts: a green display with their photo, and cream keys. Replies are described, never quoted: many colleagues are real people.
- **Laptop** (`Laptop.tsx`, `mails.tsx`): mail written from what has really happened, plus the office's programs. Polling can be ordered, and leaked, by email.
- **Camera** (`camera.ts`): one eye and one vanishing point. The laptop is redrawn at full size once the camera stops.
- **Window**: the real view north down the land axis, in four lights that follow the rounds (`tools/spill-art/window-view.py`).
- **Art**: `assets/img/spill/`, made by `tools/spill-art/`. Businesses in the book are made up, and the cover drawing is our own.

## Loading, days, columns and mail

- `spill/Loading.tsx`: the loading board. It has the same frame, tray and light as the board in the office, and settles onto it when the player taps Take Your Seat. The quote is Malcolm Turnbull in *Nemesis* (ABC, 2024).
- `spill/Devices.tsx` and `devices.css`: everything on the desk with depth. `camera.ts` works out `--lx`, `--ly` and `--hx` for each object from where the lamp stands, and no shadow or highlight on the desk uses anything else.
- A turn is a day (six, Thursday to Tuesday) or a month in the long contest. `dayOf` in `partyRoomParts.tsx` counts them. Between turns the screen fades to black.
- On a small screen the board has two distances: all of it, then one column (`camera.column`). `snug` in `camera.ts` brings tall screens in close. The clock is left out when there's no room above the board.
- Mail: `mails.tsx` holds what arrives, what you can answer and what comes back. `staffOf` in `names.ts` gives the invented staff new names in every challenge, from its seed. Offices and services keep theirs.
- The page hangs the tall desk picture 120 units higher than `tools/spill-art/bake.js` draws it. The wall is drawn to match.

## The nomination form and the speech

- `Nomination.tsx` starts a challenge: a form in a manila folder, with a tab for each party. Nobody is chosen until the player writes a 1. A challenge that isn't finished can be continued from here.
- The speech starts blank. `written` in the save lists the gaps that have been filled, and it can't be signed until all five are. Each blank is spaces under one underline, so writing in it doesn't move the lines below.
- What the chief of staff thinks goes on the one sticky note at the foot.
- `spill/constituents.ts` holds the letters from the electorate. One arrives on the first day and two a day after that, drawn by the seed. Some only fit once the challenge is in the news, once it's declared, or on the last day. A letter that has arrived never changes.
- `spill/replies.ts` holds what you can write back and what comes of it. Two lines are always offered. The seed deals them, and `told` in `Room.tsx` stops anyone sending the same answer twice until they run out.
- A knock, an email or a story in the paper stands in front of the desk (`Alert`) until it's answered or put off. A ringing phone doesn't, because it's obvious enough.

## After the ballot is called

`ballot/` holds everything from the count to the handover.

- `Hall.tsx`: outside the caucus room. One drawn scene (`tools/spill-art/corridor.py`, using `solid.py` for the solids) with the news, the clock and the sign laid on it as live text. The numbers on air are leaks and can be out until the doors open.
- `chat.ts`: the office group chat. Staff are invented. Colleagues are never quoted.
- `Paper.tsx`: the front page the next morning, 1100 by 1560 units. Any part can be read up close.
- `After.tsx`: the order of the screens, the ministry on the whiteboard, the year in office, the handover and a loss.
- `photos.ts`: which photo each person uses.

Your first words after a win are a rule (`firstWords` in `partyRoom.ts`, act `words`). They are optional, so older saves still work.

Wide screens show more of the office: shelves, a year planner, trays, a pen pot, a photo, folders, and a radio and cactus on the sill. `tools/spill-art/office.py` makes them for `bake.html`. They are scenery. The board hangs on the wall there and stands on posts on tall screens.
