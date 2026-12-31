// Keep original PP amounts as inputs so the same reduction applies to every offer.
export const shopPrice=(original:number)=>5*Math.floor(original/10)
import type {Modifier} from './Mod.tsx'
export type Kind='perk'|'booking'|'advantage'
export type Tier='common'|'uncommon'|'rare'|'legendary'
export type Category='field'|'media'|'machine'|'warChest'|'morale'
export const categoryName:Record<Category,string>={field:'Field',media:'Media',machine:'Machine',warChest:'War Chest',morale:'Morale'}
export const upgradePrice=(x:Item,level:number)=>Math.max(5,5*Math.ceil((x.price*(level===1?.5:.75))/5))
export type Item={id:string,kind:Kind,name:string,price:number,rule:string,pass:string,icon:Modifier,tier?:Tier,category?:Category,/** Row of the daily card a Booking delivers. */row?:number,/** Last evening it is worth offering. */until?:number,/** The words a national leader sees, where the job differs. */national?:string}
const perk=(id:string,name:string,tier:Tier,category:Category,price:number,icon:Modifier,rule:string,pass:string,until?:number):Item=>({id,kind:'perk',name,tier,category,price:shopPrice(price),icon,rule,pass,...(until?{until}:{})})
const one=(id:string,name:string,price:number,icon:Modifier,rule:string,pass:string):Item=>({id,kind:'advantage',name,price:shopPrice(price),icon,rule,pass})
export const perks:Item[]=[
 perk('localHero','Local Hero','common','field',30,'support','Your first new area each day gives 5 Support if the visit works.','You keep going back to areas you already hold.'),
 perk('friendlyPress','Friendly Press','common','media',30,'risk','Your first Media Diary each day is 5 points less likely to backfire.','You are already safe on air.'),
 perk('earlyRiser','Early Riser','common','machine',25,'stamina','Gain 2 stamina every third morning.','Fewer than three mornings are left.',17),
 perk('volunteerNetwork','Volunteer Network','common','machine',35,'unity','Your first Crew costing 1 or 2 each campaign week is free.','You rely on expensive specialists.'),
 perk('walkingShoes','Walking Shoes','common','field',25,'travel','Doorknocking costs 1 less stamina.','Your areas already have their teams.'),
 perk('regulars','The Regulars','common','field',35,'votes','Visits to an area where you hold 2 or more Standing gain 3 reach.','You keep moving to new areas.'),
 perk('steadyHands','Steady Hands','common','morale',25,'confidence','The day after a backfire, you are 10 points less likely to backfire again.','You rarely take a risk.'),
 perk('phoneTree','Phone Tree','common','machine',30,'reach','Phone Bank and Letterbox Run gain 3 reach.','You play bigger Crew cards.'),
 perk('dayOff','Day Off','common','morale',25,'unity','A day with any Rest card gives 4 Unity.','You never slow down.'),
 perk('localPaper','Local Paper','common','media',25,'reach','Photo Opportunity and Reply to Residents gain 5 reach.','You save your Diary for bigger days.'),
 perk('frontFoot','Front Foot','common','field',30,'pressure','Meeting your rival at their stop gains 3 reach.','You prefer to stay out of their way.'),
 perk('longRoad','The Long Road','common','field',30,'travel','A far-off stop, one that normally costs a stamina to reach, gains 3 reach.','You campaign close to the office.'),
 perk('weekend','Weekend Crowd','common','field',25,'votes','Saturdays and Sundays gain 5 reach.','No weekends are left.',13),
 perk('penny','Penny Pincher','common','warChest',30,'power','A plan that costs 5 stamina or less earns 3 PP.','You spend everything you have.'),
 perk('prepared','Well Prepared','common','machine',30,'pair','Each card you pinned yesterday gains 3 reach when you play it.','You seldom pin a card.'),
 perk('prePoll','Pre-Poll Crew','common','field',35,'votes','Polling places gain 3 reach.','Early voting is still a long way off.'),
 perk('newFaces','New Faces','common','field',25,'travel','Your first visit to an area gains 5 reach.','You have been nearly everywhere.'),
 perk('changeOfTune','Change of Tune','common','media',30,'reach','Swapping between a Local and a Media Diary from one day to the next gains 3 reach.','You stick to one kind of day.'),
 perk('packedLunch','Packed Lunch','common','machine',25,'stamina','Volunteers and Volunteer Drivers give 1 more stamina tomorrow.','You play bigger Crew cards.'),
 perk('regularCustomer','Regular Customer','common','warChest',25,'power','Bookings cost 5 PP less, from your next visit.','You seldom book.',15),
 perk('nightOwl','Night Owl','common','media',30,'stamina','TV Debate and Talkback Calls cost 1 less stamina.','You stay off the air.'),
 perk('finalStretch','Final Stretch','common','morale',30,'votes','From day 15, gain 3 reach.','You need help sooner.'),
 perk('thickSkin','Thick Skin','common','morale',25,'support','A backfire gives 4 Support.','You rarely take a risk.'),
 perk('cornerStore','Corner Store','common','warChest',25,'votes','Venues that cost 1 stamina or less gain 4 reach.','You go for the big rooms.'),
 perk('favours','Favours Owed','uncommon','warChest',35,'power','Keeping a hearing promise earns 10 PP.','You don’t make promises.'),
 perk('counterpunch','Counterpunch','uncommon','field',35,'pressure','The day after your rival takes a Standing, gain 6 reach.','You always answer your rival.'),
 perk('fortress','Fortress','uncommon','field',40,'confidence','Where you hold 3 Standing, you are 10 points less likely to backfire.','You spread yourself around.'),
 perk('storyFactory','Story Factory','uncommon','media',45,'pitch','Every third good Media Diary banks a story for tomorrow.','You are a Local campaigner.'),
 perk('deepPockets','Deep Pockets','uncommon','warChest',45,'power','On days you start with 40 PP or more, gain 3 reach.','You would rather spend it.'),
 perk('onARoll','On a Roll','uncommon','morale',45,'reach','After two good days in a row, gain 3 reach until a day backfires.','Your plans are often risky.'),
 perk('broadChurch','Broad Church','uncommon','morale',40,'support','When your Diary and Crew are one Local and one Media, a good day gives 3 Support.','You build around links.'),
 perk('happyTeam','Happy Team','uncommon','morale',45,'unity','While Unity is 67% or more, gain 4 reach.','Your Unity is low and staying there.'),
 perk('openDoor','Open Door','uncommon','morale',35,'support','Community Forum and Listening Session give 3 Support when they work.','Your Support is already high.'),
 perk('partyMachine','Party Machine','uncommon','machine',40,'stamina','Crew cards that cost 4 or more cost 1 less stamina.','You play cheap Crew cards.'),
 perk('discipline','Message Discipline','uncommon','media',40,'pair','When both links light and the day works, gain 2 Unity.','Your Unity is already high.'),
 perk('grassroots','Grassroots Movement','uncommon','morale',40,'unity','Every third successful Local Diary reserves Volunteers for tomorrow. With no free slot, gain 2 Unity.','You already carry a Crew card most days.'),
 perk('personalBrand','Personal Brand','uncommon','warChest',35,'support','Keeping a hearing promise gives 5 Support and costs 2 Unity.','Losing 2 Unity would shrink your Crew row.'),
 perk('underdog','The Underdog','uncommon','morale',40,'pressure','If you start the day behind, a good visit to your rival’s stop restores 6 Unity.','You are defending a comfortable lead.'),
 perk('warChest','War Chest','rare','warChest',55,'power','Each evening, spare stamina becomes 2 PP each, up to 6 PP.','You spend your full stamina most days.'),
 perk('campaignManager','Campaign Manager','rare','machine',60,'pair','Your first refresh each visit costs 5 less, from the next visit. Once a week, see your next three Diary cards.','Few office visits are left.',17),
 perk('masterDebater','Master Debater','rare','media',50,'pitch','One successful TV debate banks a headline and restores 8 Unity. Then this effect ends.','No TV debate is left to play.'),
 perk('spinDoctor','Spin Doctor','rare','morale',55,'risk','The first backfire each campaign week costs no votes.','You play it safe.'),
 perk('advanceTeam','Advance Team','rare','machine',50,'stamina','A booked card costs 2 less stamina to play.','You seldom book.',17),
 perk('grandTour','Grand Tour','rare','field',60,'travel','Once you have been to four different areas, gain 4 reach for the rest of the campaign.','You work one or two areas hard.',15),
 perk('fixer','The Fixer','rare','warChest',60,'power','The first Advantage you play each campaign week stays in reserve.','You have no Advantages, or no Power to buy one.',17),
 perk('survivor','Political Survivor','rare','morale',55,'confidence','The first time a day would leave Unity or Support at 33% or less, it stops at 34%. Then this effect ends.','Both are comfortably high.'),
 perk('messiah','The Messiah','legendary','field',90,'votes','Once, when you start a day behind and gain votes, half that gain is echoed by each of up to three other areas you hold. You need two to set it off.','You are ahead, or hold few areas.',17),
 perk('dynasty','Political Dynasty','legendary','morale',85,'power','Doubles the bonus on the first of your other perks that adds reach, Unity, Support or safety.','Your other perks save stamina or Power.'),
 perk('whateverItTakes','Whatever It Takes','legendary','machine',80,'stamina','Once a day, borrow up to 3 stamina. Each costs 5 Unity and comes off tomorrow’s stamina.','Your team is fragile, or tomorrow is expensive.'),
 perk('mediaEmpire','Media Empire','legendary','media',85,'reach','Media Diaries also link as Local. A backfire costs 10 more Support.','Your odds on air are poor.')
]
export const advantages:Item[]=[
 one('emergencyTeam','Emergency Team',15,'stamina','Add 2 stamina today.','Your plan already fits.'),
 one('lateChange','Late Schedule Change',15,'pair','Replace one Diary or Crew card with the next one in that row. Not a pin, a booking or a hearing you owe.','You like your hand.'),
 one('internalPolling','Internal Polling',20,'votes','See the next three Diary and Crew cards for tomorrow.','You already know what you need.'),
 one('intervention','Party Intervention',25,'unity','After today, trade 10 Support for 20 Unity.','Your Support is already low.'),
 one('bus','Campaign Bus',20,'travel','Travel to one stop is free today.','Your best stop is close by.'),
 one('endorsement','Last-Minute Endorsement',25,'pair','Your Crew card links with today’s Diary, whatever its type. It doesn’t save stamina.','Your cards already link.'),
 one('crisis','Crisis Management',30,'confidence','If today backfires, you lose no votes.','Today is low risk.'),
 one('rallyCry','Rally Cry',20,'reach','Gain 8 reach today.','Today’s plan is weak anyway.'),
 one('openHouse','Open House',20,'support','After today, gain 10 Support.','Another 10 Support would not add a Diary place.'),
 one('rehearsal','Dress Rehearsal',20,'risk','You are 15 points less likely to backfire today.','Today is already safe.'),
 one('encore','Encore',20,'pair','Today’s Crew card goes back on top of its pile, so it can come again tomorrow.','You won’t want that card tomorrow.'),
 one('deepCanvass','Deep Canvass',25,'votes','If today works, gain 1 more Standing where you are.','Standing there is already full.'),
 one('overtime','Overtime',15,'stamina','Add 3 stamina today. Start tomorrow with 2 less.','Tomorrow matters more.'),
 one('apology','Apology Tour',15,'support','If today backfires, gain 10 Support.','Today is safe.'),
 one('donorDinner','Donor Dinner',15,'power','After today, lose 10 Support and earn 30 PP.','Your Support is already low.'),
 one('freshPack','Fresh Pack',15,'pair','Tonight, shuffle your discards back into all three piles.','You like what is coming.'),
 one('perfectMatch','Perfect Match',20,'pair','Each lit link gains 3 more reach today.','Your cards don’t link.'),
 one('postalPush','Postal Push',25,'votes','Today’s stop counts in full, despite early voting.','You are at a polling place, which already does.'),
 one('holdTheLine','Hold the Line',30,'confidence','Your rival can’t take a Standing from you today or for two days after.','You hold nothing they want.'),
 one('viral','Viral Moment',35,'reach','If today works, gain half as many votes again.','Today’s gain is small.'),
 one('exclusive','Press Exclusive',15,'pitch','Bank a story. A Media Diary tomorrow gains 8 reach.','No Media Diary is coming tomorrow.'),
 one('freshLegs','Fresh Legs',20,'stamina','Start tomorrow with 3 more stamina, up to 15.','Tomorrow is already well rested.'),
 one('barbecue','Team Barbecue',20,'unity','After today, gain 10 Unity.','Another 10 Unity would not add a Crew place.'),
 one('spoiler','Spoiler Campaign',25,'pressure','Your rival’s announced move does nothing today.','You can meet the rival yourself.'),
 one('extraShift','Extra Shift',35,'unity','Add one more Crew option today. You still play one.','Your Crew row is already full.')
]
const book=(id:string,name:string,price:number,row:number):Item=>({id,kind:'booking',name,price:shopPrice(price),row,icon:'reach',rule:'Guaranteed in tomorrow’s '+['Venue','Diary','Crew'][row]+' row. You still pay stamina to play it.',pass:'Tomorrow’s plan works without it.'})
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
 newFaces:'Your first visit to a state gains 5 reach.',
 thickSkin:'A backfire gives 4 Confidence.',
 grandTour:'Once you have been to four different states, gain 4 reach for the rest of the campaign.',
 apology:'If today backfires, gain 10 Confidence.',
 donorDinner:'After today, lose 10 Confidence and earn 30 PP.',
 frontFoot:'Meeting your rival at their stop gains 3 reach.',
 longRoad:'A stop in another state gains 3 reach.',
 broadChurch:'When your Diary and Crew are one Local and one Media, a good day gives 3 Confidence.',
 openDoor:'Community Forum and Listening Session give 3 Confidence when they work.',
 openHouse:'After today, gain 10 Confidence.',
 deepCanvass:'If today works, gain 1 more Standing in this state.',
 survivor:'The first time a day would leave Unity or Confidence at 33% or less, it stops at 34%. Then this effect ends.',
 messiah:'Once, when you start a day behind and it works, half the visit’s gain is echoed in a close seat in each of up to three other states you hold. You need two to set it off.',
 dynasty:'Doubles the bonus on the first of your other perks that adds reach, Unity, Confidence or safety.',
 bus:'Travel to another state is free today.',
 crisis:'If today backfires, you lose no votes and no Confidence.',
 intervention:'After today, trade 10 Confidence for 20 Unity.'
}
for(const x of [...perks,...advantages])if(national[x.id])x.national=national[x.id]
export const catalogue=new Map([...perks,...advantages,...bookings].map(x=>[x.id,x]))
const passes:Record<string,string>={localHero:'You have already been to most states.',grandTour:'You work one or two states hard.',donorDinner:'Your Confidence is already low.',longRoad:'You stay in one state at a time.',openDoor:'Your Confidence is already high.',openHouse:'Another 10 Confidence would not add a Diary place.',walkingShoes:'Your states already have their teams.',regulars:'You keep moving to new states.',messiah:'You are ahead, or hold few states.',bus:'You are staying in this state.',intervention:'Your Confidence is already low.'}
export const ruleOf=(x:Item,leader:boolean)=>leader&&x.national||x.rule
export const passOf=(x:Item,leader:boolean)=>leader&&passes[x.id]||x.pass
export const kindName:Record<Kind,string>={perk:'Perk',booking:'Booking',advantage:'Advantage'}
