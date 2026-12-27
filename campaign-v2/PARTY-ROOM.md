# The Party Room · leadership challenges

Phase F of the beta. The owner’s brief of 28 December 2026 sets fifteen stages, PR0 to PR14. This page records what is built, what it measured and what is still open.

**Try it:** open [the test room](https://electionsimulator2028.au/campaign-build/?effects=1#partyroom). No menu links there yet.

| Stage | What | Status |
| --- | --- | --- |
| PR0 | Dates, membership and sources | Started. The room below is invented, so nothing real is claimed yet. The real roster is due before PR4 |
| PR1 | Any eligible member can lead a national campaign | Built: Chalmers, Plibersek, Marles, Burke and Hastie |
| PR2 | The numbers game, with invented colleagues | Built, on a plain screen |
| PR3 | The desk in Parliament House | Next. Design drafts first |
| PR4 | Linked portraits, risk and state views, the real roster | Open |
| PR5 | Branching calls | Open |
| PR6 | Promises, the ministry and forming it | Part built: jobs, double promises and what they cost |
| PR7 | A leader who adapts | Part built: three strategies, limited knowledge and capital |
| PR8 | News, research and events | Part built: three leaks and exposure |
| PR9 | Ballot routes | Part built: ties, standing aside and defeat |
| PR10 | What carries into the election | Part built: Unity, Confidence, Power and the vote. Promises don’t carry over yet |
| PR11–14 | A year earlier, full roster, authentic rules, art and sound | Open |

## Real and invented

- Every colleague, network and job offer in the test room is invented. Only Jim Chalmers and Anthony Albanese are real people, and the contest between them is fiction.
- When real members join, their seat, party, office and election results must come from a source. Loyalties, moods, promises and votes stay invented, and the screen must say so.
- The ballot is a simplified contest: most votes wins and a tie keeps the leader. It is not Labor’s real procedure. Real rules need their own research for each party and date (PR13).

## How the test room works

- 36 votes, so 19 wins. You and the leader each start with one. Three networks, six rounds, six time units a round and 30 Political Capital.
- Before you start, choose a message, two policies and a style.
- A call takes one time unit, or two for an organiser. There are six things you can say. A job, a policy or a campaign visit can go with it. If they say no, the offer is withdrawn.
- An organiser brings up to three allies. The screen says how many **new** votes that is, so nobody counts twice.
- There are twelve jobs. After six, each new one makes your word worth less. Promising one twice needs a tick, and both people may find out.
- Exposure rises with calls, reports, meetings and leaks. The leader calls more colleagues as it rises. At 100 the ballot happens at the end of the round.
- The leader acts only on reports and public facts, never on private intentions. A test checks this.
- What you see is a belief. Calls and counts sharpen it, and it blurs again each round.
- The result screen gives each reason for the change to Unity, Confidence, Power and the vote. The election then starts with those values, once.

## Who can lead

`nationalLeaders.ts` holds one entry per leader: name, home seat, one strength, one weakness. The rules read their effects from it. Scripts played 40 campaigns each from Mid-Term Blues:

| Leader | Average seats |
| --- | --- |
| Anthony Albanese | 71.5 |
| Jim Chalmers | 70.4 |
| Richard Marles | 70.6 |
| Tony Burke | 72.0 |
| Tanya Plibersek | 74.4, so her pitch bonus was then halved |
| Angus Taylor | 56.8 |
| Andrew Hastie | 55.5 |

## First measure

Scripts, not people: 1,000 challenges each in Mid-Term Blues and 400 in the other two. The brief’s bands are for a standard scenario.

| How they play | Brief | Mid-Term Blues | Labor Recovers | Coalition Rebirth |
| --- | --- | --- | --- | --- |
| Random legal play | 5–15% | 0% | 0% | 0% |
| Factions alone | 25–40% | 20% | 7% | 23% |
| Jobs alone | 25–45% | 17% | 3% | 21% |
| Marginal seats alone | — | 38% | 2% | 43% |
| Unity message alone | — | 17% | 1% | 20% |
| Leaks and pressure | — | 68% | 6% | 75% |
| Careful, mixed play | 70–85% | 83% | 33% | 88% |

- Better polls make a challenge much harder, as the brief asks.
- Leaks and pressure win the room often, but the new leader starts at about 31 Party Unity, against 53 for careful play. That is one Crew card a day instead of two.
- Random play and single-idea play sit a little under the brief’s bands. The easier difficulty in PR14 is the place to help new players.
- Careful play still hands out nine jobs. PR6 should make a crowded ministry cost more.
- Not tested: whether people understand why they won or lost. That needs real players.

## Files

`partyRoom.ts` rules · `partyRoomFixture.ts` the invented room · `partyRoomPlayers.ts` scripts · `PartyRoom.tsx` and `partyRoom.css` plain screen · `nationalLeaders.ts` leaders · `party-room-balance.mjs [seeds] [scenario]` measures · `party-room-browser.py` plays it at three sizes.
