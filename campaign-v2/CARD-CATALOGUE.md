# Campaign ’28 | Planned card catalogue

**150 cards, 50 in each type, no two with the same effect.** This is a plan. The 46 cards in bold are in the game today, and some of them gain a new effect here. Costs, reach and effects are starting points for testing.

Generated from `card-plan.txt` by `card-plan.mjs`. Edit the text file, then run the script. It fails if two cards share a name or an effect, or differ only in their numbers.

## How to read it

- **Support** is Public Confidence in national campaigns. Risk figures are for local campaigns. National figures are smaller.
- **Polling stops keep to the election calendar.** None appear until early voting opens on day 10. From then one of the three stops is always a pre-poll, with a growing chance of more. On election day all three are polling places. Pre-poll cards are Early voting centre, Pre-poll queue, Shopping centre pre-poll and Mobile polling team. Election day cards are School polling place, Church hall booth, Democracy sausage stall and Showground booth.
- **Polling stops never lose reach to early voting.** Other stops do, a little more each day.
- **The rival is at one of the three stops.** It can be any of them, including a polling stop. That stop keeps its own cost, reach and effect, clears rival pressure and adds 29 points of risk. The rival is a marker, so there is no separate Rival stop card.
- Rival pressure exists only in local campaigns. Cards that use it change national pitch instead.
- Every card also keeps the general rule that matching tags score a pair. That bonus belongs to the plan, so it is not repeated on each card.
- Rarity per type is 30 Common, 12 Uncommon, 6 Rare and 2 Legendary. It reflects how unusual a card is. Rare cards do not replace weaker copies.

## Venue

| # | Card | Tag | Stamina | Reach | Rarity | Effect |
| ---: | --- | --- | ---: | ---: | --- | --- |
| 1 | **Shopping strip** | Local | 1 | 4 | Common | With a Crew card costing 1 or less, +5 reach. |
| 2 | **Friendly crowd** | Local | 2 | 8 | Common | With a Rest Crew card, +6 reach. |
| 3 | **Marginal area** | Local | 3 | 13 | Common | If the seat is within 1 point, +6 reach. |
| 4 | **Hostile turf** | Contest | 5 | 22 | Uncommon | Risk +29 points. If it works, tomorrow +10 reach. |
| 5 | **Headquarters** | Rest | 0 | 0 | Common | Tomorrow +2 stamina. |
| 6 | **Local studio** | Media | 2 | 7 | Common | With a Media Diary card, risk −10 points. |
| 7 | **Station** | Local | 2 | 8 | Common | Pairs with Station greetings, +9 reach, −1 stamina. |
| 8 | **Town hall** | Local | 3 | 12 | Common | Pairs with Community forum or Listening session, +9 reach, −1 stamina. |
| 9 | **TV studio** | Media | 4 | 16 | Uncommon | Pairs with Late debate, +11 reach, −1 stamina. |
| 10 | **Road trip** | Local | 3 | 16 | Common | Tomorrow −1 stamina. If tomorrow’s Venue is a different type, +6 reach. |
| 11 | **Office** | Local | 1 | 2 | Common | Tomorrow +1 stamina. Pairs with Reply to residents, +10 reach, −1 stamina. |
| 12 | Regional show | Local | 4 | 24 | Uncommon | Can be visited once only. Tomorrow −3 stamina. |
| 13 | Front bar | Local | 2 | 5 | Common | +5 Unity, or +10 if Unity is 33% or less. |
| 14 | School fete | Local | 2 | 7 | Common | +5 Support. |
| 15 | Footy ground | Local | 4 | 17 | Common | If your last visit worked, +8 reach. |
| 16 | Surf club | Local | 2 | 7 | Common | With 3 or more stamina left over, +6 reach. |
| 17 | Growers’ market | Local | 1 | 3 | Common | With a Local Diary card, +5 reach. |
| 18 | University campus | Local | 3 | 13 | Common | With a Media Crew card, +7 reach. |
| 19 | Hospital forecourt | Local | 3 | 11 | Uncommon | Counts as keeping a hearing, whatever the Diary card. |
| 20 | Retirement village | Local | 2 | 7 | Common | If Support is 33% or less, +9 reach. |
| 21 | Factory floor | Local | 3 | 13 | Common | With a Crew card costing 4 or more, −1 stamina. |
| 22 | Mine site | Contest | 4 | 21 | Common | Always −5 Support. |
| 23 | Wharf gates | Local | 3 | 14 | Common | +5 Unity and −5 Support. |
| 24 | Fire station | Local | 2 | 6 | Common | If it backfires, the vote loss is halved. |
| 25 | Community garden | Local | 1 | 2 | Common | +2 reach for each Local Venue visited so far, up to +10. |
| 26 | Library | Local | 1 | 3 | Uncommon | Swap one unplayed Diary card now, free. |
| 27 | Childcare centre | Local | 2 | 7 | Rare | A Local issue today counts twice. |
| 28 | Press club | Media | 3 | 13 | Rare | A Media issue today counts twice. |
| 29 | Airport | Media | 3 | 12 | Uncommon | Tomorrow, choose from four Venues. |
| 30 | Caravan park | Local | 1 | 5 | Common | Cancels the repeat penalty on your Diary card. |
| 31 | New housing estate | Local | 3 | 12 | Uncommon | If you are behind in the seat, +7 reach. |
| 32 | Main street parade | Local | 5 | 25 | Uncommon | Releases all pins. |
| 33 | Memorial hall | Local | 2 | 6 | Rare | Halves rival pressure. |
| 34 | Rooftop fundraiser | Media | 3 | 8 | Uncommon | +10 Power and −5 Support. |
| 35 | Outside broadcast van | Media | 2 | 9 | Uncommon | Half the time +10 reach, otherwise −5 reach. |
| 36 | Courthouse steps | Contest | 4 | 18 | Legendary | The rival cannot visit this place for three turns. |
| 37 | Trade school | Local | 2 | 8 | Common | With a Local Crew card, get 1 stamina back now. |
| 38 | Bingo night | Local | 1 | 3 | Common | +1 reach for every two turns played. |
| 39 | Wind farm | Media | 3 | 13 | Rare | If your Diary card matches today’s issue, +10 Power. |
| 40 | Storm clean-up | Local | 3 | 9 | Rare | With no Media cards in play, +10 Support. |
| 41 | Riverside park | Local | 2 | 8 | Common | After a backfire yesterday, +8 reach. |
| 42 | **Early voting centre** | Local | 2 | 9 | Common | +1 reach for each day early voting has been open. |
| 43 | **Pre-poll queue** | Local | 3 | 12 | Common | With a Local Crew card, +8 reach. |
| 44 | **Shopping centre pre-poll** | Media | 3 | 13 | Common | With a Media Diary card, +9 reach. |
| 45 | **Mobile polling team** | Local | 2 | 7 | Uncommon | If you have visited a hospital or retirement village, +12 reach. |
| 46 | **School polling place** | Local | 3 | 14 | Common | +3 reach for each pre-poll stop you made, up to +15. |
| 47 | **Church hall booth** | Local | 2 | 10 | Common | No extra risk if the rival is here. |
| 48 | **Democracy sausage stall** | Local | 4 | 20 | Uncommon | +1 reach for every 5 points of Unity above 50%. |
| 49 | **Showground booth** | Local | 5 | 26 | Rare | Spends all leftover stamina for +3 reach each. |
| 50 | Rival heartland | Contest | 6 | 30 | Legendary | Risk +40 points. If it works, the rival loses a turn’s tactic. |

## Diary

| # | Card | Tag | Stamina | Reach | Rarity | Effect |
| ---: | --- | --- | ---: | ---: | --- | --- |
| 1 | **Community forum** | Local | 4 | 18 | Common | Keeps a hearing, +10 Support, or promise one. |
| 2 | **Morning radio** | Media | 3 | 16 | Common | Risk +21 points. With a Station stop, +6 reach. |
| 3 | **Marathon rally** | Local | 6 | 28 | Uncommon | If it works, +10 Support. Always −10 Unity. Tomorrow −2 stamina. |
| 4 | **Street walk** | Local | 2 | 10 | Common | +2 reach for each Local card in today’s plan. |
| 5 | **Social post** | Media | 1 | 7 | Common | Risk +21 points. If it works, +7 reach. |
| 6 | **Policy launch** | Media | 5 | 23 | Uncommon | Risk +21 points. If it works, tomorrow’s Diary card gains +5 reach. |
| 7 | **Quiet preparation** | Rest | 0 | 0 | Common | Tomorrow +3 stamina. After Full mobilisation, +10 Unity. |
| 8 | **Door knocking** | Local | 3 | 14 | Common | Ignores rival pressure. |
| 9 | **Listening session** | Local | 2 | 9 | Common | Keeps a hearing, +10 Support. If Support is 33% or less, +10 Support. |
| 10 | **Station greetings** | Local | 2 | 13 | Common | Tomorrow −1 stamina. Pairs with Station, +9 reach, −1 stamina. |
| 11 | **Talkback calls** | Media | 4 | 19 | Common | Risk +21 points, less 7 for each other Media card. |
| 12 | **Late debate** | Media | 5 | 27 | Uncommon | Risk +21 points. Tomorrow −2 stamina. Pairs with TV studio, +11 reach, −1 stamina. |
| 13 | **Reply to residents** | Local | 1 | 4 | Common | Tomorrow +1 stamina. Pairs with Office, +10 reach, −1 stamina. |
| 14 | **Photo opportunity** | Media | 2 | 11 | Common | Risk +21 points. Pairs with Camera operator, +10 reach, −1 stamina. |
| 15 | Doorstop interview | Media | 1 | 12 | Common | Risk +35 points. If it works, rival pressure −4. |
| 16 | Public apology | Local | 2 | 0 | Uncommon | +15 Support and −5 Unity. |
| 17 | Budget reply | Media | 5 | 21 | Uncommon | Risk +21 points. If it works, +10 Power and +5 Unity. |
| 18 | Charity run | Local | 3 | 13 | Common | Tomorrow, your first card costs 1 less stamina. |
| 19 | Supporters’ breakfast | Local | 2 | 6 | Common | +5 Power for each pinned card. |
| 20 | Two-town tour | Local | 4 | 15 | Rare | A second stop gets half the reach. |
| 21 | Attack ad | Media | 4 | 20 | Common | If it works, rival pressure −8. Always −5 Support. |
| 22 | Good news ad | Media | 4 | 17 | Common | Risk +10 points. If it works, +5 Support. |
| 23 | Podcast | Media | 2 | 8 | Common | Tomorrow and the day after, +3 reach. |
| 24 | Newspaper column | Media | 2 | 10 | Common | No risk. Cannot be part of a pair. |
| 25 | Petition | Local | 1 | 3 | Common | Gains +6 reach each time it is pinned. |
| 26 | Street stall | Local | 1 | 5 | Uncommon | Play a second Diary card costing 2 or less. |
| 27 | Press conference | Media | 3 | 14 | Uncommon | Choose whether today’s issue is Local or Media. |
| 28 | Night shift visit | Local | 3 | 12 | Common | +5 Unity. Tomorrow −1 stamina. |
| 29 | Fact sheet drop | Local | 2 | 8 | Common | Your next Media Diary card has no risk. |
| 30 | Community barbecue | Local | 3 | 11 | Common | With two other Local cards, +10 Unity. |
| 31 | Business lunch | Media | 2 | 7 | Common | −5 Support and +15 Power. |
| 32 | Tele-town hall | Local | 3 | 13 | Uncommon | Takes the tag of your Venue card. |
| 33 | Debate prep | Rest | 0 | 0 | Uncommon | Tomorrow, risk −20 points. |
| 34 | Day off | Rest | 0 | 0 | Common | Tomorrow +2 stamina and +5 Unity. |
| 35 | Strategy retreat | Rest | 1 | 0 | Common | Tomorrow, draw 1 extra Crew card. |
| 36 | Campaign review | Rest | 0 | 0 | Common | Tomorrow, one free redraw. |
| 37 | Viral stunt | Media | 3 | 10 | Rare | Risk +30 points. If it works, this card’s reach doubles. |
| 38 | Live cross | Media | 4 | 20 | Common | Risk +25 points, or none if Support is 67% or more. |
| 39 | Parliament clip | Media | 3 | 12 | Uncommon | Uses the reach of yesterday’s Diary card if it was higher. |
| 40 | Cost-of-living pledge | Local | 4 | 16 | Rare | +10 Support now. −10 Support if tomorrow’s Diary card is Media. |
| 41 | School visit | Local | 2 | 9 | Common | After two turns without a Media card, +5 Support. |
| 42 | Meet the hecklers | Contest | 3 | 16 | Common | Risk +15 points. At the rival’s stop, +10 reach. |
| 43 | Handwritten notes | Local | 1 | 6 | Common | Matches any Crew tag for pairs. |
| 44 | Multicultural festival | Local | 3 | 13 | Uncommon | With three different tags in play, −2 stamina. |
| 45 | Pledge signing | Local | 2 | 7 | Uncommon | Moves a hearing deadline back one turn. |
| 46 | Exclusive story | Media | 3 | 16 | Rare | Risk +21 points. Shows the rival’s next two stops. |
| 47 | Front-page feature | Media | 6 | 32 | Rare | Costs 15 Power as well as stamina. |
| 48 | Whistle-stop tour | Local | 5 | 20 | Rare | +4 reach for each different Venue type in your last three turns. |
| 49 | Early voting push | Local | 4 | 15 | Legendary | At a polling stop, +12 reach. |
| 50 | Final pitch | Media | 6 | 24 | Legendary | In the last two turns, pair bonuses double. |

## Crew

| # | Card | Tag | Stamina | Reach | Rarity | Effect |
| ---: | --- | --- | ---: | ---: | --- | --- |
| 1 | **Letterbox run** | Local | 1 | 5 | Common | +3 reach for each Letterbox run already played, up to +9. |
| 2 | **Volunteers** | Local | 2 | 10 | Common | At the rival’s stop with Community forum, +12 reach. |
| 3 | **Media advisers** | Media | 3 | 9 | Common | Risk −15 points. |
| 4 | **Full mobilisation** | Local | 5 | 22 | Uncommon | Stops rival pressure growing. Always −10 Unity. Tomorrow −2 stamina. |
| 5 | **Stand down** | Rest | 0 | 0 | Common | Tomorrow +2 stamina. With two other Rest cards, +10 Unity. |
| 6 | **Research desk** | Media | 2 | 7 | Common | Risk −8 points, or −25 with Policy launch. |
| 7 | **Phone bank** | Local | 3 | 13 | Common | +1 reach for every 5 points of Support above 50%. |
| 8 | **Press delegation** | Media | 4 | 16 | Uncommon | Risk −15 points. If it works, +10 Power. |
| 9 | **Union organisers** | Local | 4 | 20 | Common | Tomorrow −1 stamina, unless Unity is 67% or more. |
| 10 | **Camera operator** | Media | 2 | 8 | Common | Risk −12 points. Pairs with Photo opportunity, +10 reach, −1 stamina. |
| 11 | **Volunteer drivers** | Local | 1 | 3 | Common | Tomorrow +1 stamina. Interstate travel is free. |
| 12 | **Digital team** | Media | 3 | 14 | Common | Risk −15 points. Tomorrow −1 stamina. |
| 13 | **Branch mentors** | Local | 2 | 9 | Common | At the rival’s stop, +10 Unity. |
| 14 | Fact checkers | Media | 3 | 6 | Rare | If it backfires, nothing is lost. |
| 15 | Fundraisers | Local | 2 | 4 | Common | +15 Power. |
| 16 | Advance team | Local | 2 | 7 | Common | Tomorrow’s Venue costs 1 less stamina. |
| 17 | Field director | Local | 4 | 10 | Rare | Your Venue card’s reach rises by half. |
| 18 | Speechwriter | Media | 3 | 7 | Rare | Your Diary card’s reach rises by a third. |
| 19 | Pollster | Media | 2 | 5 | Common | Cuts today’s risk by a third. |
| 20 | Street team | Local | 1 | 8 | Common | Single use. It leaves your deck once played. |
| 21 | Data team | Media | 3 | 10 | Common | Tomorrow, draw 1 extra Diary card. |
| 22 | Scrutineers | Local | 2 | 5 | Uncommon | On the final turn, +20 reach. |
| 23 | Legal team | Media | 3 | 9 | Uncommon | Ignores the rival’s tactic today. |
| 24 | Crisis team | Media | 3 | 8 | Uncommon | Cancels any Support loss today. |
| 25 | Party elders | Local | 2 | 6 | Uncommon | Cancels any Unity loss today. |
| 26 | Youth wing | Local | 2 | 13 | Common | Always −5 Unity. |
| 27 | Interns | Local | 0 | 4 | Common | Risk +5 points. Tomorrow, your Crew card costs 1 less stamina. |
| 28 | Celebrity guest | Media | 5 | 27 | Uncommon | If it backfires, −10 Support. |
| 29 | Translators | Local | 2 | 8 | Common | Matches any tag for pairs. |
| 30 | Bus crew | Local | 3 | 9 | Rare | Visit a second Venue costing 2 or less for half its reach. |
| 31 | Catering | Local | 1 | 2 | Common | With two other Local cards, tomorrow +2 stamina. |
| 32 | Doorknock captains | Local | 3 | 12 | Common | Pairs with Door knocking, +10 reach, −1 stamina. |
| 33 | Sign crew | Local | 1 | 3 | Uncommon | This Venue type gains +3 reach for the rest of the campaign. |
| 34 | Rival watchers | Local | 2 | 7 | Common | At the rival’s stop, +9 reach. |
| 35 | Spin doctors | Media | 4 | 14 | Common | If it backfires, +15 Power. |
| 36 | Policy unit | Media | 3 | 8 | Uncommon | If Unity is 67% or more, your Diary card has no risk. |
| 37 | Community liaisons | Local | 2 | 8 | Uncommon | A hearing kept or missed today counts twice. |
| 38 | Whip’s office | Local | 3 | 9 | Common | +10 Unity and −10 Power. |
| 39 | Treasurer | Rest | 1 | 0 | Common | +3 Power for each stamina left over. |
| 40 | Recruiters | Local | 3 | 6 | Common | Tomorrow and the day after, +5 Unity. |
| 41 | Night crew | Local | 3 | 14 | Uncommon | Go 1 stamina over budget today and repay it tomorrow. |
| 42 | Old hands | Local | 3 | 10 | Rare | Repeats the effect of yesterday’s Crew card. |
| 43 | Local band | Local | 2 | 9 | Common | With a Venue costing 4 or more, +6 reach. |
| 44 | News monitors | Media | 2 | 6 | Common | Shows tomorrow’s issue. |
| 45 | Canvassers | Local | 3 | 11 | Common | +1 Support for every 10 reach played today. |
| 46 | Safety marshals | Local | 2 | 6 | Common | Halves the risk at Rival and Contest Venues. |
| 47 | Logistics desk | Media | 2 | 7 | Uncommon | Pin one extra card today. |
| 48 | Merch stand | Local | 1 | 3 | Rare | If you score a pair, +10 Power. |
| 49 | Momentum team | Media | 4 | 13 | Legendary | Today’s pair bonus counts again tomorrow at half strength. |
| 50 | Get-out-the-vote team | Local | 6 | 27 | Legendary | In the last four turns, costs 2 less stamina. |
