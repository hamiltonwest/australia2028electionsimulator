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

## The real record

The leadership contest is balanced on these. Sources, read December 2026: the Parliamentary Library quick guide on party leadership changes (to 2022) and Wikipedia, Leadership spill (to February 2026). Votes are leader first. Ballots held because a leader had already gone, or straight after an election, are left out.

| Date | Party | Leader and challenger | Votes | Leader |
| --- | --- | --- | --- | --- |
| March 1931 | Labor, government | Scullin, Beasley | 40–5 | Stayed |
| October 1954 | Labor, opposition | Evatt, spill motion | 52–28 | Stayed |
| April 1966 | Labor, opposition | Calwell, Whitlam | 49–24 or 49–25, sources differ | Stayed |
| April 1968 | Labor, opposition | Whitlam, Cairns | 38–32 | Stayed |
| 1969 | Liberal, government | Gorton, spill motion | about 33 or 34 of 65 | Stayed |
| March 1971 | Liberal, government | Gorton, McMahon | 33–33 | Fell |
| 1975 | Liberal, opposition | Snedden, Fraser | 27–37 | Fell |
| May 1977 | Labor, opposition | Whitlam, Hayden | 32–30 | Stayed |
| April 1982 | Liberal, government | Fraser, Peacock | 54–27 | Stayed |
| July 1982 | Labor, opposition | Hayden, Hawke | 42–37 | Stayed |
| 1985 | Liberal, opposition | Peacock, Howard | Peacock stood down | Fell |
| May 1989 | Liberal, opposition | Howard, Peacock | 27–44 | Fell |
| May 1989 | Nationals, opposition | Sinclair, Blunt | not published | Fell |
| June 1991 | Labor, government | Hawke, Keating | 66–44 | Stayed |
| December 1991 | Labor, government | Hawke, Keating | 51–56 | Fell |
| May 1994 | Liberal, opposition | Hewson, Downer | 36–43 | Fell |
| June 2003 | Labor, opposition | Crean, Beazley | 58–34 | Stayed |
| December 2006 | Labor, opposition | Beazley, Rudd | 39–49 | Fell |
| September 2008 | Liberal, opposition | Nelson, Turnbull | 41–45 | Fell |
| November 2009 | Liberal, opposition | Turnbull, spill motion | 48–35 | Stayed |
| December 2009 | Liberal, opposition | Turnbull, Abbott | 41–42 | Fell |
| June 2010 | Labor, government | Rudd, Gillard | no ballot | Fell |
| February 2012 | Labor, government | Gillard, Rudd | 71–31 | Stayed |
| March 2013 | Labor, government | Gillard, nobody stood | no ballot | Stayed |
| June 2013 | Labor, government | Gillard, Rudd | 45–57 | Fell |
| February 2015 | Liberal, government | Abbott, spill motion | 61–39 | Stayed |
| September 2015 | Liberal, government | Abbott, Turnbull | 44–54 | Fell |
| 21 August 2018 | Liberal, government | Turnbull, Dutton | 48–35 | Stayed |
| 24 August 2018 | Liberal, government | Turnbull, spill motion | 40–45 | Fell |
| February 2020 | Nationals, government | McCormack, Joyce | not published | Stayed |
| June 2021 | Nationals, government | McCormack, Joyce | not published | Fell |
| 2 February 2026 | Nationals, opposition | Littleproud, spill motion by Boyce | not published | Stayed |
| 13 February 2026 | Liberal, opposition | Ley, Taylor | 17–34 | Fell |

What it says, and what the game does with it:
- **It’s close to even.** Of these 33, the leader stayed 17 times and fell 16. Careful play on Minister now wins about half the time.
- **Winners win narrowly.** Successful challengers got 50 to 67% of the vote, most of them 51 to 58%. The middle scripted win is now 59%.
- **Leaders keep a base.** Every beaten leader who faced a counted ballot kept a third or more. A third of the room is now the leader’s own (`balance.core`), picked from public facts: senior job, same faction, loyal nature.
- **Leaders rarely go without a vote.** It is now a one in four chance, and only when you’re far ahead and it’s public.
- **Prime ministers usually survive the first try.** Labor in Labor Recovers is the hardest contest on Minister.

Contests begun before this keep the old rules (`era` in the save).

## Difficulty

Easy, Medium and Hard (`minister`, `powerbroker` and `kingmaker` in the code). Backbencher, which scripts won 80 to 90% of the time, is gone, though a contest begun on it can be finished. Where these notes say Minister, Powerbroker or Kingmaker, read Easy, Medium or Hard.

## Jobs

Every job is a real one with the person who holds it now (`partyJobs.ts`, sourced and dated 29 December 2026): 52 for Labor and 41 for the Liberals, across cabinet, outer ministry, assistants and Parliament (Speaker, President, Senate leaders, Leader of the House, Manager of Opposition Business, whips).

- **It suits them**: a job in the field they care about counts for a step more than its size, and adds 5. Presiding jobs suit elders and mediators, and floor jobs suit operators and kingmakers.
- **Chambers**: senators can’t be Speaker, and members can’t lead the Senate.
- **Somebody has it**: promise a job and its holder may hear about it. Taking one from a supporter can cost you a vote.
- **Not here**: jobs the Nationals hold and special envoys.
- **The Liberal room is now 49**, and 25 wins. Duniam and Askew have retired (Sarah Courtney and Chris Gatenby follow them) and Leah Blyth has joined One Nation. Sarah Courtney’s photo is the Liberal Party’s, on the backdrop the other senators have.
- Contests begun before this keep their old room and jobs (`era` in the save).

Scripts again, careful play on Minister: Labor 53% in Blues and 66% in Rebirth (108 each). Liberal 55% in Blues, 67% in Recovers and 33% in Rebirth (150 each; on a second set of 70 the last two were 61% and 53%, so take these as rough). Measured before the last small nudges: Liberal Powerbroker 37%, Kingmaker 28%, Backbencher 90%. The table below is from before the real jobs.

## Measures

Scripts, not people. Minister unless it says otherwise. Careful play: 216 Labor and 120 Liberal challenges a cell. One tactic: 90 and 120.

| How they play | Labor · Blues | Labor · Recovers | Labor · Rebirth | Liberal · Blues | Liberal · Recovers | Liberal · Rebirth |
| --- | --- | --- | --- | --- | --- | --- |
| Factions alone | 40% | 30% | 51% | 13% | 13% | 8% |
| Jobs alone | 11% | 1% | 8% | 29% | 29% | 23% |
| Marginal seats alone | 39% | 0% | 41% | 32% | 5% | 1% |
| Unity message alone | 51% | 21% | not rerun | 13% | 25% | 13% |
| Leaks and pressure | 4% | 0% | 6% | 13% | 0% | 4% |
| Careful, mixed play | 48% | 38% | 63% | 58% | 57% | 49% |

Before this change careful play won 83, 79, 96, 62, 74 and 23% in the same script (20 for each challenger).

Careful play in Mid-Term Blues, Labor then Liberal: Backbencher 81% and 93%, Minister 48% and 58%, Powerbroker 34% and 28%, Kingmaker 19% and 14%. April 2027 44% and 52%. Real Labor rules 20%. Samples of 50 to 190.

Careful play by challenger, Minister, Blues: Marles 54%, Burke 54%, Clare 54%, Bowen 50%, O’Neil 50%, Chalmers 46%, Wells 46%, Plibersek 42%, Butler 38%. Wilson 67%, Tehan 63%, Leeser 58%, Hastie 54%, O’Brien 50%. 24 each, so 20 points either way.

- A unity message is about as good as careful play in Labor’s room. Watch it with real players.
- Random play never wins. The practice room is easier on purpose, about 80%.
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
- **Laptop** (`Laptop.tsx`, `mails.tsx`, `sites/`, `sites.css`): a web browser with working tabs, addresses, Back and Forward. Mail is written from what has really happened. The other tabs are six invented websites with their own pages: Legwork (board, activity, team), Corridor (networks, people, search, profiles), Plainview (daily tracker, seats, how they poll), a spreadsheet of promises you can move around with the arrow keys, a calendar with details behind every entry, and The Capital Record (sections, stories, readers’ poll), which prints only what is public. The stories are in `sites/stories.ts`: short active headlines, with the joke in the line below. The pages you have open aren’t saved.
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
