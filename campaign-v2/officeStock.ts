// What the campaign office can offer. Copy and prices are the brief's first trial set (§19). HQ1 only trades these. HQ2 makes them work.
import type {Modifier} from './Mod.tsx'
export type Kind='perk'|'booking'|'advantage'
export type Tier='common'|'uncommon'|'rare'|'legendary'
export type Item={id:string,kind:Kind,name:string,price:number,rule:string,pass:string,icon:Modifier,tier?:Tier,/** Row of the daily card a Booking delivers. */row?:number,/** Last evening it is worth offering. */until?:number,/** The words a national leader sees, where the job differs. */national?:string}
const perk=(id:string,name:string,tier:Tier,price:number,icon:Modifier,rule:string,pass:string,until?:number):Item=>({id,kind:'perk',name,tier,price,icon,rule,pass,...(until?{until}:{})})
const one=(id:string,name:string,price:number,icon:Modifier,rule:string,pass:string):Item=>({id,kind:'advantage',name,price,icon,rule,pass})
export const perks:Item[]=[
 perk('localHero','Local Hero','common',30,'support','Your first new area each day gives 5 Support if the visit works.','You keep going back to areas you already hold.'),
 perk('friendlyPress','Friendly Press','common',30,'risk','Your first Media Diary each day is 5 points less likely to backfire.','You are already safe on air.'),
 perk('earlyRiser','Early Riser','common',25,'stamina','Gain 2 stamina every third morning.','Fewer than three mornings are left.',17),
 perk('volunteerNetwork','Volunteer Network','common',35,'unity','Your first Crew costing 1 or 2 each campaign week is free.','You rely on expensive specialists.'),
 perk('walkingShoes','Walking Shoes','common',25,'travel','Doorknocking costs 1 less stamina.','Your areas already have their teams.'),
 perk('regulars','The Regulars','common',35,'votes','Visits to an area where you hold 2 or more Standing gain 3 reach.','You keep moving to new areas.'),
 perk('steadyHands','Steady Hands','common',25,'confidence','The day after a backfire, you are 10 points less likely to backfire again.','You rarely take a risk.'),
 perk('phoneTree','Phone Tree','common',30,'reach','Phone Bank and Letterbox Run gain 3 reach.','You play bigger Crew cards.'),
 perk('partyMachine','Party Machine','uncommon',40,'stamina','Crew cards that cost 4 or more cost 1 less stamina.','You play cheap Crew cards.'),
 perk('discipline','Message Discipline','uncommon',40,'pair','When both links light and the day works, gain 2 Unity.','Your Unity is already high.'),
 perk('grassroots','Grassroots Movement','uncommon',40,'unity','Every third successful Local Diary reserves Volunteers for tomorrow. With no free slot, gain 2 Unity.','You already carry a Crew card most days.'),
 perk('personalBrand','Personal Brand','uncommon',35,'support','Keeping a hearing promise gives 5 Support and costs 2 Unity.','Losing 2 Unity would shrink your Crew row.'),
 perk('underdog','The Underdog','uncommon',40,'pressure','If you start the day behind, a good visit to your rival’s stop restores 6 Unity.','You are defending a comfortable lead.'),
 perk('warChest','War Chest','rare',55,'power','Each evening, spare stamina becomes 2 PP each, up to 6 PP.','You spend your full stamina most days.'),
 perk('campaignManager','Campaign Manager','rare',60,'pair','Your first refresh each visit costs 5 less, from the next visit. Once a week, see your next three Diary cards.','Few office visits are left.',17),
 perk('masterDebater','Master Debater','rare',50,'pitch','One successful TV debate banks a headline and restores 8 Unity. Then this effect ends.','No TV debate is left to play.'),
 perk('survivor','Political Survivor','rare',55,'confidence','The first time a day would leave Unity or Support at 33% or less, it stops at 34%. Then this effect ends.','Both are comfortably high.'),
 perk('messiah','The Messiah','legendary',90,'votes','Once, when you start a day behind and gain votes, half that gain is echoed by each of up to three other areas you hold. You need two to set it off.','You are ahead, or hold few areas.',17),
 perk('dynasty','Political Dynasty','legendary',85,'power','Doubles the bonus on the first of your other perks that adds reach, Unity, Support or safety.','Your other perks save stamina or Power.'),
 perk('whateverItTakes','Whatever It Takes','legendary',80,'stamina','Once a day, borrow up to 3 stamina. Each costs 5 Unity and comes off tomorrow’s stamina.','Your team is fragile, or tomorrow is expensive.'),
 perk('mediaEmpire','Media Empire','legendary',85,'reach','Media Diaries also link as Local. A backfire costs 10 more Support.','Your odds on air are poor.')
]
export const advantages:Item[]=[
 one('emergencyTeam','Emergency Team',15,'stamina','Add 2 stamina today.','Your plan already fits.'),
 one('lateChange','Late Schedule Change',15,'pair','Replace one Diary or Crew card with the next one in that row. Not a pin, a booking or a hearing you owe.','You like your hand.'),
 one('internalPolling','Internal Polling',20,'votes','See the next three Diary and Crew cards for tomorrow.','You already know what you need.'),
 one('intervention','Party Intervention',25,'unity','After today, trade 10 Support for 20 Unity.','Your Support is already low.'),
 one('bus','Campaign Bus',20,'travel','Travel to one stop is free today.','Your best stop is close by.'),
 one('endorsement','Last-Minute Endorsement',25,'pair','Your Crew card links with today’s Diary, whatever its type. It doesn’t save stamina.','Your cards already link.'),
 one('crisis','Crisis Management',30,'confidence','If today backfires, you lose no votes.','Today is low risk.'),
 one('exclusive','Press Exclusive',15,'pitch','Bank a story. A Media Diary tomorrow gains 8 reach.','No Media Diary is coming tomorrow.'),
 one('freshLegs','Fresh Legs',20,'stamina','Start tomorrow with 3 more stamina, up to 15.','Tomorrow is already well rested.'),
 one('barbecue','Team Barbecue',20,'unity','After today, gain 10 Unity.','Another 10 Unity would not add a Crew place.'),
 one('spoiler','Spoiler Campaign',25,'pressure','Your rival’s announced move does nothing today.','You can meet the rival yourself.'),
 one('extraShift','Extra Shift',35,'unity','Add one more Crew option today. You still play one.','Your Crew row is already full.')
]
const book=(id:string,name:string,price:number,row:number):Item=>({id,kind:'booking',name,price,row,icon:'reach',rule:'Guaranteed in tomorrow’s '+['Venue','Diary','Crew'][row]+' row. You still pay stamina to play it.',pass:'Tomorrow’s plan works without it.'})
export const bookings:Item[]=[
 book('forum','Community Forum',10,1),book('listen','Listening Session',10,1),book('photo','Photo Opportunity',10,1),book('radio','Morning Radio',10,1),book('policy','Policy Launch',15,1),book('rally','Marathon Rally',20,1),book('night','TV Debate',20,1),
 book('volunteers','Volunteers',10,2),book('media','Media Advisers',10,2),book('phones','Phone Bank',15,2),book('press','Press Delegation',15,2),book('union','Union Organisers',15,2),book('blitz','Full Mobilisation',20,2)
]
const national:Record<string,string>={
 localHero:'Your first visit to each state gives 5 Confidence if it works.',
 underdog:'If you start the day with fewer seats than your rival, a good visit to their stop restores 6 Unity.',
 personalBrand:'Keeping a hearing promise gives 5 Confidence and costs 2 Unity.',
 mediaEmpire:'Media Diaries also link as Local. A backfire costs 10 more Confidence.',
 regulars:'Visits to a state where you hold 2 or more Standing gain 3 reach.',
 survivor:'The first time a day would leave Unity or Confidence at 33% or less, it stops at 34%. Then this effect ends.',
 messiah:'Once, when you start a day behind and it works, half the visit’s gain is echoed in a close seat in each of up to three other states you hold. You need two to set it off.',
 dynasty:'Doubles the bonus on the first of your other perks that adds reach, Unity, Confidence or safety.',
 bus:'Travel to another state is free today.',
 crisis:'If today backfires, you lose no votes and no Confidence.',
 intervention:'After today, trade 10 Confidence for 20 Unity.'
}
for(const x of [...perks,...advantages])if(national[x.id])x.national=national[x.id]
export const catalogue=new Map([...perks,...advantages,...bookings].map(x=>[x.id,x]))
const passes:Record<string,string>={localHero:'You have already been to most states.',walkingShoes:'Your states already have their teams.',regulars:'You keep moving to new states.',messiah:'You are ahead, or hold few states.',bus:'You are staying in this state.',intervention:'Your Confidence is already low.'}
export const ruleOf=(x:Item,leader:boolean)=>leader&&x.national||x.rule
export const passOf=(x:Item,leader:boolean)=>leader&&passes[x.id]||x.pass
export const kindName:Record<Kind,string>={perk:'Perk',booking:'Booking',advantage:'Advantage'}
