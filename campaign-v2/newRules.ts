// N1.4: the new card rules for full local campaigns, days 1 to 21. Off unless a save says rules:'new'.
// They grew out of version B+ of the lab. Matching neighbours pay, named plays change the map, and the rival says what they will do.
// Only state the game already keeps is used, plus teams, one story and which areas have been lost.
import {areaOf,areasOf,type Area} from './areas.ts'
import {daily} from './days.ts'
import type {Attributes} from './attributes.ts'
import type {Sites} from './places.ts'
import type {Rule} from './cardRules.ts'
import type {Card,Pick3} from './hand.ts'
import type {Note} from './planNotes.ts'
import {recipes} from './recipes.ts'
import {roll} from './trail.ts'

/** Every number under test. `ease` lowers the reach needed, because links pay less than the old pairs did. */
export const numbers={link:3,story:8,team:12,amplify:4,delegation:5,unity:8,attack:12,booth:8,crowd:8,ease:2,teams:3,
 x2Unity:2,x2Support:1,x3LocalUnity:4,x3LocalSupport:2,x3LocalCalm:4,x3MediaSupport:3,x3MediaUnity:2,x3MediaPP:5,x3MixUnity:3,x3MixSupport:2,
 briefing:4,airwavesReach:4,airwavesSupport:2,boothReach:5,boothUnity:3}
export type NewState={/** C3: Morning Rush orders tomorrow's Diary pile, so it no longer cancels fatigue. */decks?:true,teams:boolean[],planted:boolean[],lostIn:boolean[],story:number,kept:number,intents:Intent['kind'][]}
export const newState=():NewState=>({teams:[],planted:[],lostIn:[],story:0,kept:0,intents:[]})
export type Game=NewState&{seed:number,orders:readonly unknown[],standing?:number[],sites?:Sites,tracks?:Attributes}
export type Options={/** Deep Canvass. */deep?:boolean,cash?:boolean,convert?:boolean}

/** The rival commits before the hand is dealt. Canvassing takes a Standing. Attacking the launch makes Media riskier. */
export type Intent={kind:'canvass'|'attack',target:string,area:number}
export function intentOf(g:Game,target:string):Intent{
 const area=areaOf(g.sites?.seat,target)?.index??-1,i=g.orders.length,last=g.intents.slice(-2)
 let kind:Intent['kind']=roll(g.seed,'intent',i)<.62?'canvass':'attack'
 // Never three of a kind running, and never a threat to take what is not there.
 if(last.length===2&&last[0]===kind&&last[1]===kind)kind=kind==='canvass'?'attack':'canvass'
 if(kind==='canvass'&&!(g.standing?.[area]))kind='attack'
 return {kind,target,area}
}

const part=(row:number,needs:string,...ids:string[])=>({row,needs,is:(c:Card)=>ids.includes(c.id)})
export type BetaPlay={name:string,slots:readonly [boolean,boolean,boolean],parts:readonly {row:number,needs:string,is:(c:Card)=>boolean}[],test:(p:Pick3)=>boolean}
const sig=(name:string,...parts:{row:number,needs:string,is:(c:Card)=>boolean}[]):BetaPlay=>({
 name,parts,slots:[0,1,2].map(k=>parts.some(p=>p.row===k)) as [boolean,boolean,boolean],test:p=>parts.every(q=>q.is(p[q.row]))
})
const boothIds=['sausage','schoolbooth','church','showground']
export const betaPlays:readonly BetaPlay[]=[
 sig('Packed Hall',part(0,'a Town Hall','hall'),part(1,'Community Forum or Listening Session','forum','listen')),
 sig('Taking the Fight to Them',{row:0,needs:'the rival’s stop',is:c=>c.id==='rival'||daily&&!!c.contested},part(1,'Community Forum, Talkback Calls or Doorknocking','forum','callin','doors'),part(2,'Volunteers','volunteers')),
 sig('Morning Rush',part(0,'a Station','platform'),part(1,'Station Greetings','commute')),
 sig('National Audience',part(0,'a TV Studio','tv'),part(1,'TV Debate','night')),
 sig('Inbox Cleared',part(0,'an Office','office'),part(1,'Reply to Residents','letters')),
 sig('Front Page',part(1,'Photo Opportunity','photo'),part(2,'Camera Operator','camera')),
 sig('Highway Blitz',part(0,'a Road Trip','road'),part(2,'Volunteer Drivers','drivers')),
 sig('Briefing Room',part(1,'Policy Launch','policy'),part(2,'Research Desk','research')),
 sig('Airwaves Blitz',part(1,'Talkback Calls','callin'),part(2,'Phone Bank or Digital Team','phones','digital')),
 sig('Booth Captain',part(0,'a Polling Day Booth',...boothIds),part(2,'Volunteers','volunteers'))
]
const play=(name:string,p:Pick3)=>betaPlays.find(r=>r.name===name)?.test(p)??recipes.find(r=>r.name===name)!.test(p)
/** One named play a day. At a Town Hall a hearing is a Packed Hall, whoever else is there. */
export const order=['Packed Hall','Taking the Fight to Them','Morning Rush','National Audience','Inbox Cleared','Front Page','Highway Blitz','Briefing Room','Airwaves Blitz','Booth Captain'] as const
/** The rows a named play needs, whatever its links do. */
export const partsOf=(name:string)=>betaPlays.find(r=>r.name===name)?.slots??recipes.find(r=>r.name===name&&r.parts)?.slots
export const tagOf=(c:Card)=>c.id==='prepollshop'?'local':c.tag
/** Strict realism exclusions between Venue and Diary even when both share a tag. */
export function venueDiaryExcluded(v:Card,d:Card){
 if(v.id==='office'&&(d.id==='rally'||d.id==='doors'||d.id==='walk'))return true
 if(v.id==='home'&&d.id==='rally')return true
 if(v.id==='hall'&&(d.id==='doors'||d.id==='walk'))return true
 if(v.id==='platform'&&(d.id==='doors'||d.id==='rally'))return true
 return false
}
/** A column goes out on its own. */
const joined=(a:Card,b:Card)=>{
 const ta=tagOf(a),tb=tagOf(b)
 return a.id!=='column'&&b.id!=='column'&&b.id!=='merch'&&(ta==='local'&&b.id==='teletown'||ta===tb&&(ta==='local'||ta==='media')||b.also===ta||a.also===tb)
}
const venueDiaryJoined=(v:Card,d:Card)=>!venueDiaryExcluded(v,d)&&(d.id==='photo'&&v.tag!=='rest'&&v.id!=='column'||joined(v,d))
const diaryCrewJoined=(d:Card,c:Card)=>!c.meeting&&(joined(d,c)||d.id==='callin'&&c.id==='phones')
export function pay(p:Pick3){
 const [v,d,c]=p,own=diaryCrewJoined(d,c),links:[boolean,boolean]=[venueDiaryJoined(v,d),own||!!c.endorsed&&!c.meeting&&d.id!=='column'&&c.id!=='merch'&&(d.tag==='local'||d.tag==='media')],lit=Number(links[0])+Number(links[1])
 // A Team Meeting takes the Crew out of every pair but leaves the Venue and Diary alone.
 // A clean-up with no cameras isn't the day for a big set piece.
 const plain=v.id==='storm'&&!p.some(c=>c.tag==='media'),named=(plain?undefined:order.find(n=>(!c.meeting||!partsOf(n)![2])&&play(n,p)))??'',parts=partsOf(named)??[false,false,false]
 const tier:(0|2|3)=lit===2||named==='Taking the Fight to Them'?3:lit===1||!!named?2:0
 const name=named||(tier===3?'Both Links':tier===2?'One Link':'')
 return {name,named:!!named,links,tier,boost:tier===3?2*numbers.link:tier===2?numbers.link:0,discount:Number(links[0]&&own&&d.id!=='bbq'),
  slots:[links[0]||parts[0],lit>0||parts[1],links[1]||parts[2]] as [boolean,boolean,boolean]}
}
export function comboEffects(p:Pick3,paid:ReturnType<typeof pay>){
 const [v,d,c]=p,vt=tagOf(v),dt=tagOf(d),ct=tagOf(c)
 let unity=0,support=0,pp=0,calm=0
 if(paid.tier===2){
  if(dt==='media')support+=numbers.x2Support
  else unity+=numbers.x2Unity
 }else if(paid.tier===3){
  if(vt==='local'&&dt==='local'&&ct==='local'){unity+=numbers.x3LocalUnity;support+=numbers.x3LocalSupport;calm+=numbers.x3LocalCalm}
  else if(vt==='media'&&dt==='media'&&ct==='media'){support+=numbers.x3MediaSupport;unity+=numbers.x3MediaUnity;pp+=numbers.x3MediaPP}
  else{unity+=numbers.x3MixUnity;support+=numbers.x3MixSupport}
 }
 if(paid.name==='Airwaves Blitz')support+=numbers.airwavesSupport
 if(paid.name==='Booth Captain')unity+=numbers.boothUnity
 return {unity,support,pp,calm,cushion:paid.tier===3}
}
export function comboLine(p:Pick3,paid:ReturnType<typeof pay>,national=false){
 if(!paid.tier)return ''
 const fx=comboEffects(p,paid),bits=['x'+paid.tier]
 if(paid.boost)bits.push('+'+paid.boost+' reach')
 if(paid.discount)bits.push('−1 stamina')
 if(fx.unity)bits.push('+'+fx.unity+' Unity')
 if(fx.support)bits.push('+'+fx.support+' '+(national?'Confidence':'Support'))
 if(fx.pp)bits.push('+'+fx.pp+' PP')
 if(fx.calm)bits.push('−'+fx.calm+' rival pressure')
 return bits.join(' · ')
}
export type ComboBadge={key:string,kind:'reach'|'stamina'|'unity'|'support'|'pp'|'calm'|'shield',label:string}
export function comboBadges(p:Pick3,paid:ReturnType<typeof pay>,national=false,success=true):ComboBadge[]{
 if(!paid.tier)return []
 const fx=comboEffects(p,paid),out:ComboBadge[]=[]
 if(paid.boost)out.push({key:'reach',kind:'reach',label:'+'+paid.boost+' Reach'})
 if(paid.discount)out.push({key:'stamina',kind:'stamina',label:'−1 Stamina'})
 if(success){
  if(fx.unity)out.push({key:'unity',kind:'unity',label:'+'+fx.unity+' Unity'})
  if(fx.support)out.push({key:'support',kind:'support',label:'+'+fx.support+' '+(national?'Confidence':'Support')})
  if(fx.pp)out.push({key:'pp',kind:'pp',label:'+'+fx.pp+' PP'})
  if(fx.calm)out.push({key:'calm',kind:'calm',label:'−'+fx.calm+' Rival'})
 }else if(fx.cushion){
  out.push({key:'cushion',kind:'shield',label:'Unity Loss Halved'})
 }
 return out
}

/** The reach, risk, price and energy the new rules add to a plan. */
export function terms(g:Game,p:Pick3,ctx:{covered:boolean,issue:'local'|'media',turn:number,area?:Area,intent:Intent},o:Options={}){
 const [v,d,c]=p,crew=c.meeting?'':c.id,paid=pay(p),notes:Note[]=[],media=d.tag==='media'
 const banked=g.story>=ctx.turn&&g.story>0,shop=v.id==='prepollshop'&&banked&&d.tag==='local'&&ctx.issue==='media',spends=banked&&media||shop
 const cash=!!o.cash&&canCash(g,v),remote=v.id==='road'||v.id==='mobile'
 if(banked&&media)notes.push(['Banked story',numbers.story])
 if(shop)notes.push(['Banked story, on today’s issue',9])
 if(spends&&crew==='digital')notes.push(['Digital Team, on the story',numbers.amplify])
 if(cash)notes.push(['Team turns out the vote',numbers.team])
 if(crew==='press'&&media)notes.push(['Press Delegation, with a Media Diary',numbers.delegation])
 if(crew==='union'&&d.tag!=='local')notes.push(['Union Organisers, without a Local Diary',-6])
 if(v.id==='sausage'&&g.kept>0)notes.push(['A hearing you kept',numbers.booth])
 if(paid.name==='Briefing Room')notes.push(['Briefing Room',numbers.briefing])
 if(paid.name==='Airwaves Blitz')notes.push(['Airwaves Blitz',numbers.airwavesReach])
 if(paid.name==='Booth Captain')notes.push(['Booth Captain',numbers.boothReach])
 const staffed=v.id==='church'&&(g.tracks?.unity??0)>=44
 if(staffed)notes.push(['Branch staffs the booth',numbers.booth])
 const attacked=media&&ctx.intent.kind==='attack'&&!ctx.covered&&d.id!=='callin'
 const quiet=v.id==='queue'&&d.cost<=2&&!!v.contested
 return {paid,notes,extra:notes.reduce((n,x)=>n+x[1],0),spends,cash,staffed,briefing:paid.name==='Briefing Room',
  risk:attacked?numbers.attack:0,shielded:quiet,calm:v.id==='studio',steady:crew==='media'||crew==='camera',
  cost:Math.round((crew==='research'&&media?.5:1)*46)+(v.id==='showground'&&v.contested?numbers.crowd:0),
  travels:!remote&&paid.name!=='Highway Blitz',next:(paid.name==='Morning Rush'&&!g.decks?1:0)+(paid.name==='Highway Blitz'?1:0),clears:d.id==='callin'}
}
export const canCash=(g:Game,v:Card)=>!!v.poll&&!!g.teams[areaOf(g.sites?.seat,v.name)?.index??-1]

export type Receipt={mark:'gain'|'loss'|'held'|'note',source:string,text:string}
/** What the day leaves on the map. The forecast and the result both come from here. */
export function settle(g:Game&{built?:boolean[],lastArea?:number},p:Pick3,ctx:{covered:boolean,turn:number,intent:Intent,spends:boolean,cash:boolean,staffed:boolean},success:boolean,o:Options={}){
 const [v,d,c]=p,crew=c.meeting?'':c.id,seat=g.sites?.seat??'',all=areasOf(seat)?.areas??[],here=areaOf(seat,v.name),name=pay(p).name
 const standing=all.map((_,k)=>g.standing?.[k]??0),teams=all.map((_,k)=>!!g.teams[k]),planted=all.map((_,k)=>!!g.planted[k]),lostIn=all.map((_,k)=>!!g.lostIn[k]),built=all.map((_,k)=>!!g.built?.[k])
 const receipts:Receipt[]=[],say=(mark:Receipt['mark'],source:string,text:string)=>{receipts.push({mark,source,text})}
 let unity=0,lost:string|undefined
 if(ctx.cash&&here){teams[here.index]=false;say('note','Team in '+here.name,'Spent on the polling stop for +'+numbers.team+' reach')}
 const {kind,area:t}=ctx.intent,there=all[t]?.name??''
 if(kind==='canvass'&&t>=0&&standing[t]){
  if(ctx.covered)say('held',there,'You met the rival. No Standing lost')
  else if(crew==='phones')say('held',there,'Phone Bank held the area')
  else if(name==='Inbox Cleared')say('held',there,'Inbox Cleared held the area')
  else if(teams[t]){teams[t]=false;say('held',there,'Your team stopped the loss and is spent')}
  else{standing[t]--;lostIn[t]=true;lost=there;say('loss',there,'Rival unanswered. Standing '+(standing[t]+1)+' → '+standing[t])}
 }
 let gained=0
 if(success&&here){
  const k=here.index,was=standing[k],friendly=v.id==='home'
  const visit=friendly||k===g.lastArea?0:here.size==='small'&&!built[k]?2:1
  // A named play that returns a hearing as Support gives up its extra Standing.
  const plus=(name==='Packed Hall'&&!o.convert||name==='Taking the Fight to Them'?1:0)+(v.id==='swing'&&lostIn[k]?1:0)+Number(!!o.deep)
  standing[k]=Math.min(3,was+visit+plus);gained=standing[k]-was
  if(visit)built[k]=true
  if(gained)say('gain',here.name,'Standing '+was+' → '+standing[k])
  if(plus&&gained<visit+plus)say('note',name==='Packed Hall'||name==='Taking the Fight to Them'?name:'Marginal Area','Standing is full, so nothing extra lands')
  if(friendly){unity=numbers.unity;say('gain','Friendly Crowd','+'+numbers.unity+' Unity, in place of a Standing')}
  if(name==='National Audience'){
   const next=all.map((a,n)=>({n,s:standing[n],share:a.share})).filter(x=>x.n!==k&&x.s<3).sort((x,y)=>x.s-y.s||y.share-x.share)[0]
   if(next){standing[next.n]++;say('gain','National Audience',all[next.n].name+' saw it too. Standing '+next.s+' → '+(next.s+1))}
  }
  if(d.id==='doors'){
   if(planted[k])say('note','Doorknocking',here.name+' has already had its team')
   else if(teams.filter(Boolean).length>=numbers.teams)say('note','Doorknocking','Three teams is the most you can have')
   else{teams[k]=planted[k]=true;say('gain','Doorknocking','Team placed in '+here.name)}
  }
 }else if(!success){
  if(pay(p).named&&name!=='Inbox Cleared'&&name!=='Morning Rush')say('note',name,'No reward on a backfire')
  if(d.id==='doors')say('note','Doorknocking','No team placed on a backfire')
 }
 if(ctx.staffed){unity-=10;say('loss','Church Hall Booth','−10 Unity to staff the booth')}
 let story=g.story
 if(ctx.spends){story=0;say('gain','Banked Story','Used today')}
 else if(story&&story<=ctx.turn){story=0;say('loss','Banked Story','Expired unused')}
 if(success&&name==='Front Page'&&ctx.turn<21){story=ctx.turn+1;say('gain','Front Page','Story banked. Tomorrow’s Media Diary gains '+numbers.story+' reach')}
 return {standing,teams,planted,lostIn,built,story,unity,receipts,used:v.id==='sausage'&&g.kept>0?1:0,
  change:{area:here?.name,gained:Math.max(0,gained),lost,before:all.map((_,k)=>g.standing?.[k]??0),after:standing.slice()},lastArea:here?.index??-1}
}

/** What each redesigned card says, on its face and in the reader. Cards not listed keep their old text. */
export const jobs:Record<string,Rule[]>={
 home:[{kind:'gain',when:'If it works',text:'+8 Unity, not Standing'}],swing:[{kind:'gain',when:'If it works',text:'Wins back lost ground'}],studio:[{kind:'gain',when:'Risk',text:'No low-Support penalty'}],
 platform:[{kind:'gain',when:'With a Local Diary',text:'Shows two Diaries ahead'}],
 road:[{kind:'gain',when:'Travel',text:'Free travel'}],mobile:[{kind:'gain',when:'Travel',text:'Free travel'}],queue:[{kind:'gain',when:'Risk',text:'Short Diary avoids rival'}],
 prepollshop:[{kind:'gain',when:'Today’s Issue',text:'A story fits the issue'}],church:[{kind:'gain',when:'Unity 44% or more',text:'+8 reach for −10 Unity'}],sausage:[{kind:'gain',when:'After a kept hearing',text:'+8 reach once'}],showground:[{kind:'cost',when:'If it backfires',text:'−8 reach if contested'}],
 doors:[{kind:'gain',when:'If it works',text:'Places a team'}],callin:[{kind:'gain',when:'Risk',text:'Ignores rival attacks'}],
 research:[{kind:'gain',when:'If it backfires',text:'Halves a Media backfire'}],phones:[{kind:'gain',when:'Standing',text:'Holds the rival’s target'}],press:[{kind:'gain',when:'With a Media Diary',text:'+5 reach on Media'}],
 union:[{kind:'cost',when:'Without a Local Diary',text:'−6 reach off Local'}],digital:[{kind:'gain',when:'With a banked story',text:'+4 reach on a story'}]
}
export const rewards:Record<string,string>={
 'Packed Hall':'+1 Standing here','Taking the Fight to Them':'+1 Standing here','Morning Rush':'Choose tomorrow’s first Diary',
 'National Audience':'+1 Standing in a second area','Inbox Cleared':'Holds the rival’s target','Front Page':'Story for tomorrow',
 'Highway Blitz':'Free travel, +1 stamina tomorrow','Briefing Room':'+4 reach, halves risk','Airwaves Blitz':'+4 reach, +2 Support','Booth Captain':'+5 reach, +3 Unity'
}
export const intentWords=(i:Intent,area:string)=>i.kind==='canvass'?'Rival canvass. '+area+' loses 1 Standing tonight':'Rival attack. Media Diary +'+numbers.attack+' risk today'
/** The same words cut to fit a small card. */
export const faces:Record<string,string>={'+10 Confidence':'+10 always','Phone Bank or Residents’ mail next':'One back next','Your best used Crew is next':'Best Crew','A cheap Diary is next':'Cheap Diary','Half counts in your next best place':'Half elsewhere','Half its reach, up to +8':'Up to +8','Half that reach, up to +8':'Up to +8','Shuffles every used card back in':'Reshuffles all','The stronger of your next 2 Crew is next':'Best of next 2','A backfire costs no votes':'Safe if pinned','Volunteers join your hand':'+1 Volunteers','+4 reach and 12 points safer':'+4 at a booth','+4 reach and 4 points safer':'+4 last week','+3 reach, up to +12':'+3 per place','−10 Unity':'−10 on backfire','+5 Unity, doubled at 33% or less':'+5, +10 if low','+15 PP':'+15 PP','Wins rural voters if it works':'Rural voters','Wins renters if it works':'Renters','+5 Confidence if it works':'+5 on Local','+5 Unity, +5 Support':'+5 and +5','+5 Unity, +5 Confidence':'+5 and +5','+5 Support and families, not +9 reach':'+5 for issue','+5 Confidence for −5 reach':'+5 for −5 reach','Halves rival pressure':'Halves rival','+10 PP, not +9 reach':'+10 PP issue','+10 PP for −5 reach':'+10 PP Local','Calms rival pressure':'Calms rival','Calms rival pressure twice':'Calms rival ×2','Your stop costs 1 less':'Stop −1 next','Your Crew costs 1 less':'Crew −1 next','No links':'No links','Banks a story':'Banks a story','Free':'Free if 2 cheap','Links to it':'Links any stop','Matches it, up to +10':'Up to +10','+3 reach, up to +9':'+3 per visit','+12 PP, no Crew link':'+12 PP, no link','+10 Support, +5 Unity':'+10 and +5','+10 Confidence, +5 Unity':'+10 and +5','+5 Support, +5 Unity':'+5 +5 hearing','+5 Confidence, +5 Unity':'+5 +5 hearing','18 points less risk on air':'Safer on air','6 points less risk on air':'Safer on air','Tomorrow’s Crew costs 1 less':'Crew −1 next','+2 stamina tomorrow':'+2 if all Local','Wins multicultural voters':'Multicultural','+10 Unity if it works':'+10 all Local','No discount':'No discount','Media Diary 20 points safer':'Safer on air','Media Diary 6 points safer':'Safer on air','Biggest risk cut by a third':'Cuts top risk','No Standing lost tomorrow':'Safe next','−15 PP':'−15 PP','−10 PP':'−10 PP','No Diary risk':'Safe on air','Halves the stop’s risk':'Halves risk','+25 risk':'+25 risk','+8 risk':'+8 risk','+8 Unity, not Standing':'+8 instead','Swapped in to fit your stamina':'Cheaper swap','Wins back lost ground':'Regain','Shows two Diaries ahead':'See 2 ahead','No low-Support penalty':'No scrutiny','Short Diary avoids rival':'2-cost safe','A story fits the issue':'Story fits issue','+8 reach for −10 Unity':'+8 if Unity 44',
 '−8 reach if contested':'−8 if beaten','Places a team':'Places a team','Ignores rival attacks':'Safe on air','Halves a Media backfire':'Half backfire','Halves a Media loss':'Half backfire','25% more lost if met':'Worse if lost','Holds the rival’s target':'Holds target','+5 reach on Media':'+5 on Media','−6 reach off Local':'−6 off Local','+4 reach on a story':'+4 on a story','+8 reach once':'+8 if kept'}
const betaPartners:Record<string,[string,string[]]>={
 rival:['Community Forum, Talkback or Doorknocking and Volunteers',['forum','callin','doors','volunteers']],
 road:['Volunteer Drivers',['drivers']],drivers:['Road Trip',['road']],policy:['Research Desk',['research']],research:['Policy Launch',['policy']],
 callin:['Phone Bank or Digital Team',['phones','digital']],phones:['Talkback Calls',['callin']],digital:['Talkback Calls',['callin']],
 sausage:['Volunteers',['volunteers']],schoolbooth:['Volunteers',['volunteers']],church:['Volunteers',['volunteers']],showground:['Volunteers',['volunteers']]
}
/** The pair line in the reader. */
export function pairRule(c:Card,row:number,names:Record<string,[string,string[]]>,pays=rewards):Rule|undefined{
 const play=order.find(n=>(betaPlays.find(r=>r.name===n)??recipes.find(r=>r.name===n))!.parts!.some(p=>p.row===row&&p.is(c))),who=betaPartners[c.id]??names[c.id]
 if(play&&who)return {kind:'pair',when:'Pairs with',text:who[0]+'. '+(pays[play]??rewards[play])}
 return tagOf(c)==='local'||tagOf(c)==='media'?{kind:'pair',when:'Pairs with',text:'a matching neighbour, +'+numbers.link+' reach (x2) or +'+2*numbers.link+' (x3)'}:undefined
}
