// N4: cards that bend one rule each. The target is always chosen for you and named on the card, so there is nothing extra to aim.
// Every bend has a limit: one place, one card, one day, or a number with a cap. None of them touch votes already counted.
import type {Card,Pick3} from './hand.ts'
import type {Rule} from './cardRules.ts'
import type {Everyday,State} from './everyday.ts'

const card=(id:string,name:string,cost:number,text:string,tag:string,reach:number,next=0):Card=>({id,name,cost,next,text,tag,reach})
const gain=(when:string,text:string):Rule=>({kind:'gain',when,text}),loss=(when:string,text:string):Rule=>({kind:'cost',when,text})
const both=(rules:Rule[])=>({rules,national:rules.map(r=>({...r,when:r.when.replace('Support','Confidence'),text:r.text.replace('Support','Confidence')}))})
const local=(c:Card)=>!c.meeting&&c.tag==='local'
const log=(s:State)=>s.log??[],last=(s:State)=>log(s).at(-1),turn=(s:State)=>s.turn??1
const total=(cards:Pick3)=>cards.reduce((n,c)=>n+c.cost,0),pins=(cards:Pick3)=>cards.filter(c=>c.carried).length
const burned=(s:State)=>!!last(s)&&!last(s)!.ok,struck=(s:State)=>!!last(s)?.struck
const lately=(s:State)=>log(s).filter(p=>p.turn>=turn(s)-3)
/** The days that decide it: a polling place for a candidate, the last week for a leader. */
const voting=([v]:Pick3,s:State)=>s.leader?turn(s)>14:!!v.poll
const been=(s:State)=>new Set(log(s).flatMap(p=>p.place?[p.place]:[])).size
const fits=([,d]:Pick3,s:State)=>d.tag===(s.issue??'local')
export const CAP=8
/** Street Stall: the best cheap Diary left in your hand. */
export const spare=([,d]:Pick3,s:State)=>(s.spare??[]).filter(c=>c.id!==d.id&&c.cost<=2&&c.tag!=='rest').sort((a,b)=>b.reach-a.reach)[0]
const half=(n:number|undefined)=>Math.min(CAP,Math.floor((n??0)/2))
export const bends:Everyday[]=[
 {batch:11,row:0,card:card('village','',2,'Retirement Village · they write, and they ring','local',8),deck:'post',line:'Scones at ten, questions at five past.',...both([gain('Tonight','Phone Bank or Residents’ mail next')])},
 {batch:11,row:0,card:card('factory','',3,'Factory Floor · brings good people back','local',11),deck:'crew',line:'Ear plugs in, sleeves up.',...both([gain('Tonight','Your best used Crew is next')])},
 {batch:11,row:0,card:card('library','',1,'Library · plan a quieter tomorrow','local',5),deck:'cheap',line:'Whisper your three-point plan.',...both([gain('Tonight','A cheap Diary is next')])},
 {batch:11,row:0,card:card('airport','',3,'Airport · gone by morning','media',12),gift:()=>({fly:true}),line:'Gate closes in four minutes.',...both([gain('Tomorrow','Free travel')])},
 {batch:11,row:0,card:card('parade','',3,'Main Street Parade · planned for weeks','local',11),adds:c=>pins(c)*5,line:'Three tractors and a pipe band.',...both([gain('Each pinned card you play','+5 reach')])},
 {batch:12,row:0,card:card('van','',3,'Outside Broadcast Van · a studio on the street','media',10),also:'local',line:'Mind the cables, folks.',...both([gain('With a Local Diary','Links to it')])},
 {batch:12,row:0,card:card('courthouse','',3,'Courthouse Steps · answer back in public','local',10),adds:(_,s)=>struck(s)?7:0,calms:1,line:'No comment, said nobody today.',
  rules:[gain('After losing Standing','+7 reach'),gain('If it works','Calms rival pressure')],national:[gain('After losing Standing','+7 reach'),gain('If it works','+0.5 pitch')]},
 {batch:12,row:0,card:card('heartland','',4,'Rival Heartland · win here and they stay home','contest',18),calms:2,gift:()=>({guards:true}),fails:{unity:-10},line:'Wrong colour shirt, right attitude.',
  rules:[gain('If it works','Calms rival pressure twice'),gain('If it works','No Standing lost tomorrow'),loss('If it backfires','−10 Unity')],national:[gain('If it works','+1 pitch'),gain('If it works','No Standing lost tomorrow'),loss('If it backfires','−10 Unity')]},
 {batch:12,row:1,card:card('twotown','Two-Town Tour',4,'Speak here. Be heard there too.','local',12),tours:true,line:'Lunch in one, pies in the other.',...both([gain('If it works','Half counts in your next best place')])},
 {batch:12,row:1,card:card('stall','Street Stall',2,'Room on the table for one more thing.','local',7),adds:(c,s)=>half(spare(c,s)?.reach),proof:s=>{const n=(s.spare??[]).some(c=>c.id!=='stall'&&c.cost<=2&&c.tag!=='rest');return [n,n?'A cheap Diary to spare':'No cheap Diary to spare']},line:'Card table, corflute, two chairs.',...both([gain('With a spare cheap Diary','Half its reach, up to +8')])},
 {batch:12,row:1,card:card('presser','Press Conference',4,'Decide what today is about.','media',12),adds:(c,s)=>fits(c,s)?0:s.leader?5:9,line:'I’ll take that as a comment.',rules:[gain('Off today’s issue','+9 reach')],national:[gain('Always','+5 reach')]},
 {batch:13,row:1,card:card('nightshift','Night Shift Visit',2,'Borrow a little from tomorrow.','local',14),gift:()=>({next:-2}),line:'Vending machine coffee, 3 am.',...both([loss('Tomorrow','−2 stamina')])},
 {batch:13,row:1,card:card('sunday','Sunday at Home',0,'Phones off. Everyone breathes.','rest',0),always:{unity:10},line:'The lawn finally gets mown.',...both([gain('Always','+10 Unity')])},
 {batch:13,row:1,card:card('retreat','Strategy Retreat',2,'A quiet day for a loud tomorrow.','rest',0),coupon:2,gift:()=>({next:2}),line:'Butcher’s paper and four marker pens.',...both([gain('Tomorrow','Your Crew costs 1 less'),gain('Tomorrow','+2 stamina')])},
 {batch:13,row:1,card:card('review','Campaign Review',1,'Bring your best back into play.','local',5),deck:'shuffle',line:'What worked? Do that again.',...both([gain('Tonight','Shuffles every used card back in')])},
 {batch:13,row:1,card:card('signing','Pledge Signing',2,'A promise in ink steadies doubters.','local',8),gives:(_,s,ok)=>!ok?{}:s.support<=50?{support:10}:{unity:5},proof:s=>[s.support<=50,(s.leader?'Confidence is ':'Support is ')+s.support+'%'],line:'Big cheque, bigger pen.',...both([gain('Support 50% or less','+10 Support if it works'),gain('Otherwise','+5 Unity if it works')])},
 {batch:13,row:1,card:card('exclusive_story','Exclusive Story',2,'Give it away today. Own tomorrow.','media',9),story:true,sure:true,line:'You didn’t hear it from me.',...both([gain('Always','Banks a story')])},
 {batch:13,row:1,card:card('evpush','Early Voting Push',3,'Made for the queue.','local',9),adds:(c,s)=>voting(c,s)?8:0,line:'Beat the Saturday sausage rush.',rules:[gain('At a polling place','+8 reach')],national:[gain('Last week','+8 reach')]},
 {batch:14,row:1,card:card('finalpitch','Final Pitch',4,'Everything you’ve built, in one speech.','media',12),adds:(_,s)=>lately(s).filter(p=>p.ok).length*4,proof:s=>{const n=lately(s).filter(p=>p.ok).length;return [n>0,n+' of 3 good days']},line:'One lectern. No notes.',...both([gain('Each good day in the last 3','+4 reach')])},
 {batch:14,row:2,card:card('director','Field Director',3,'Holds the ground you leave.','local',9),gift:()=>({guards:true}),line:'Whiteboard, whistle, wall map.',...both([gain('If it works','No Standing lost tomorrow')])},
 {batch:14,row:2,card:card('speech','Speechwriter',2,'Turns a small line into a big one.','media',7),adds:([,d])=>d.reach<=8&&d.tag!=='rest'?7:0,line:'Rule of three, three times over.',...both([gain('With a Diary of 8 reach or less','+7 reach')])},
 {batch:14,row:2,card:card('streetteam','Street Team',3,'Best a long way from home.','local',9),adds:(_,s)=>s.far?8:0,line:'Nine to a minivan.',...both([gain('Travel','+8 reach')])},
 {batch:14,row:2,card:card('datateam','Data Team',2,'Puts the right crew on tomorrow.','media',8),deck:'order',line:'The spreadsheet says Tuesday.',...both([gain('Tonight','The stronger of your next 2 Crew is next')])},
 {batch:14,row:2,card:card('scrutineers','Scrutineers',2,'Watch every ballot. Challenge the odd one.','local',7),adds:(c,s)=>voting(c,s)?4:0,risk:(c,s)=>voting(c,s)?s.leader?-4:-12:0,line:'That’s a seven. It’s a one. It’s a seven.',rules:[gain('At a polling place','+4 reach and 12 points safer')],national:[gain('Last week','+4 reach and 4 points safer')]},
 {batch:14,row:2,card:card('crisisteam','Crisis Team',2,'Pin them early. Need them once.','local',6),shields:([,,c])=>!!c.carried,line:'Phones charged, statement drafted.',...both([gain('Pinned','A backfire costs no votes')])},
 {batch:15,row:2,card:card('elders','Party Elders',2,'Steadiest when things are shaky.','local',5),gives:(_,s)=>({unity:s.unity<=50?10:3}),proof:s=>[s.unity<=50,'Unity is '+s.unity+'%'],line:'In my day we used a stencil.',...both([gain('Unity 50% or less','+10 Unity'),gain('Otherwise','+3 Unity')])},
 {batch:15,row:2,card:card('translators','Translators',2,'More people in the room can follow.','local',8),courts:['multicultural',([,d])=>d.id==='forum'||d.id==='listen'],line:'Six languages, one microphone.',rules:[gain('With a hearing Diary','Wins multicultural voters')],national:[gain('With a hearing Diary','+5 Confidence if it works')]},
 {batch:15,row:2,card:card('buscrew','Bus Crew',3,'The bus leaves early. So do you.','local',9),coupon:0,gift:()=>({next:1}),line:'Your face, two metres tall.',...both([gain('Tomorrow','Your stop costs 1 less'),gain('Tomorrow','+1 stamina')])},
 {batch:15,row:2,card:card('damage','Damage Control',3,'Yesterday was bad. Today is louder.','media',10),adds:(_,s)=>burned(s)?9:0,proof:s=>burned(s)?[true,'Yesterday backfired']:[false,'Yesterday went well'],line:'Let me be very clear about that.',...both([gain('After a backfire','+9 reach')])},
 {batch:15,row:2,card:card('recruiters','Recruiters',2,'Tomorrow you’ll have more hands.','local',7),gift:()=>({reserve:true}),line:'Free badge with every sign-up.',...both([gain('Tomorrow','Volunteers join your hand')])},
 {batch:15,row:2,card:card('nightcrew','Night Crew',2,'Big days need late nights.','local',7),saves:c=>total(c)>=10?2:0,line:'Pizza boxes to the ceiling.',...both([gain('With cards costing 10 or more in all','−2 stamina')])},
 {batch:15,row:2,card:card('oldhands','Old Hands',2,'They do it the way yesterday’s crew did.','local',6),adds:(_,s)=>half(last(s)?.crew),proof:s=>{const n=half(last(s)?.crew);return [n>0,n?'+'+n+' reach from yesterday':'No Crew yesterday']},line:'Seen nine elections. Won four.',...both([gain('The day after a Crew','Half its reach, up to +8')])},
 {batch:15,row:2,card:card('logistics','Logistics Desk',2,'A balanced day runs itself.','local',7),adds:c=>new Set(c.map(z=>z.cost)).size===3?6:0,line:'Keys, sign-in sheet, spare keys.',...both([gain('With 3 different stamina costs','+6 reach')])},
 {batch:15,row:2,card:card('momentum','Momentum Team',3,'Yesterday’s links still count for something.','media',10),adds:(_,s)=>half(last(s)?.links),proof:s=>{const n=half(last(s)?.links);return [n>0,n?'+'+n+' reach from yesterday':'No links yesterday']},line:'Don’t stop now, the bus is running.',...both([gain('After a day with links','Half that reach, up to +8')])},
 {batch:15,row:2,card:card('gotv','Get-Out-the-Vote Team',4,'Every place you’ve been answers at once.','local',12),adds:(_,s)=>turn(s)>14?Math.min(12,been(s)*3):0,proof:s=>turn(s)>14?[been(s)>0,been(s)+(been(s)===1?' place':' places')+' visited']:[false,'Starts in the last week'],line:'Have you voted? Has your nan?',...both([gain('Last week, each place visited','+3 reach, up to +12')])}
]
