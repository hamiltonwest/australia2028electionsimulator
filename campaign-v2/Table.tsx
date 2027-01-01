import {coverageOf} from './wikiCoverage'
import {rarityOf} from './rarity'
import {countdown,daily,dayName,DAYS,earlyVoting,when} from './days'
import {Menu,Gallery,TopBar} from './DeskBar'
import {News,diaryNews,type Alert,type Story} from './News'
import {Chip,DeskHand,RowLimit,type Spot} from './DeskHand'
import {withIcons} from './Mod'
import {cardRules,site,tagName,type Rule} from './cardRules'
import type {Wall} from './OfficeWall'
import {OfficeDesk,OfficeOver,type Doing} from './OfficeDesk'
import {OfficeTray} from './OfficeTray'
import {act as officeAct,item,visitOf} from './office'
import {aheadLine,deckAhead,guarded,spoiled,instant,loanLimit,lookAhead,stateOf,useBlock,type Use} from './officeEffects'
import {depleted} from './attributes'
import {localHand,localChoices,type Action} from './localDecisions'
import {applySwap,hearingSwap,combinations} from './hand'
import {previewEffects,hearing} from './campaignEffects'
import {Summary} from './EffectSummary'
import {trial} from './beta'
import {voteDay} from './voting'
import {redrawPrice} from './politicalPower'
import {Compare} from './Compare'
import {linkPlans,pairGaps,pairHints,pairPlans,compare,comboHints,nextHand,outlook} from './compare'
import {costNotes,reachNotes,signedNote} from './planNotes'
import {overlap} from './recipes'
import {canCash,comboBadges,comboLine,intentOf,intentWords,partsOf,pay as payNew} from './newRules'
import {inBrief,Receipts} from './Receipts'
import {BoardViews} from './BoardViews'
import {playCue,soundPref} from './sound'
import {Resolution,PressResult} from './Resolution'
import {Outcome,Shares} from './Outcome'
import {Night} from './Night'
import {classifyTurn,turnTotal,comboSlots} from './verdict'
import {turnStory} from './headlines'
import {house,inFinal,shareOf,onlySeat,shareTable,houseLine,houseSlices,scenarios,type Scenario,type Round} from './house'
import {nationalTrail} from './national'
import {campaign as stakeDay,momentumOf,STAKES,type Lean} from './stakes'
import {DEAL_DAY,dealOf,followFrom,honour,overrides,partners,rivalNewsOf,rivalReply,type Who,type Htv,type Overrides,type RivalDeal} from './preferences'
import {HtvEvent} from './HtvEvent'
import {marginGoal} from './night'
import {htvFront} from './htvFront'
import {courted,everyday} from './everyday'
import type {GroupId} from './groups'
import {cardGroups,dealGroups,groups,groupIndex,leanCards,presence,stepOf,describe as groupText} from './groups'
import {HouseBoard,HouseDetails} from './HouseBoard'
import {useHandMotion} from './motion'
import {playAgain} from './playAgain'
import {Fragment,useCallback,useMemo,useRef,type CSSProperties,type ReactNode} from 'react'
import {eligible,homes,seatNames,progress,recordSeat,type SeatName} from './progress'
import {leaderId} from './collection/access'
import {localTraits,nominees,type Nominee} from './nominees'
import {tactic} from './rival'
import {foeOf,groupOf,sideOf,speak,wordsOf} from './sides'
import {useState,useEffect} from 'react'
import {DatePlate,DayTrack} from './DatePlate'
import {leaders,calendar,type Leader} from './calendar'
import {Leaders,slot} from './Leaders'
import {officeDecision} from './dilemmas'
import {purchases,organiserSites,planFlags,rivalForecast,effects,leaderWords,candidatePair,leaderPair,assess,leaves,begin as start,commit,play,reply,type CardSave} from './cardRun'
import {type Pick3,type Card,type Keep,isForum,atRival,holdBlock,combo,cost,dealtId} from './hand'
import {Dispatch} from './Campaign'
import {EventQuestion,EventResult,warmPaper} from './EventPaper'
import {d,parties,venues} from './Local'
import {primary} from './game'
import {briefing,pts} from './trail'
import {imageOf,portraitOf,results,seats} from './data'
import {Face} from './Face'
import {partyNames,solid,seatParty} from './partyColours'
import {topSlices,type Poll} from './VotePie'
import {localSites,sharedWith,spotsOf,type Sites} from './places'
import Atlas from './Atlas'
import {areaOf,areasOf} from './areas'
import './table.css'


function begin(seed:number,leader?:Leader,nominee?:Nominee):CardSave{
 const save=start(seed,leader,nominee)
 return trial&&leader?{...save,experiment:true,rules:'new',office:[],deck:true}:save
}
const random=()=>crypto.getRandomValues(new Uint32Array(1))[0]
const locations=(seat:SeatName)=>daily?localSites(seat):seat==='Dickson'?venues.filter(n=>!n.includes('Brisbane City')):results(seat).b.filter(b=>b[4]===1&&b[0]!=null&&b[1]!=null).map(b=>b[5]).sort()
// Reload must replay with the same stakes, preference deal and voter groups as the desk.
function conditions(save:CardSave,seat:SeatName,scenario:Scenario){
 const side=sideOf(seat),mine=wordsOf(seat),me=groupOf(side)
 const who:Who|undefined=side==='ALP'?undefined:{me,foe:foeOf(house(onlySeat(d,seat),window.ENGINE.count,seat,0,undefined,scenario).local,side)}
 const htvDefaults=trial?window.ENGINE.htvDefault(d):undefined
 const rivalDeal:RivalDeal=save.htv?rivalReply(save.seed,save.htv.deal,save.htv.who):null
 const homeHtv=save.htv&&htvDefaults?overrides(save.htv,htvDefaults,rivalDeal):undefined
 const leanOf=(cards?:Overrides):Lean=>{
  const sw=nationalTrail(save.seed,DAYS,d,window.ENGINE.count,scenario).swing,lo=-30
  const shares=shareTable(Array.from({length:61},(_,k)=>house(onlySeat(d,seat),window.ENGINE.count,seat,lo+k,sw,scenario,cards,undefined,side).local),side)
  return {c:shares[-lo],lo,shares}
 }
 // B2 stakes (beta local campaigns): the seat's share with no campaign, for every local primary point from −30 to +30.
 const lean=trial&&save.leader&&save.experiment?leanOf():undefined
 const later=lean&&homeHtv?leanOf(homeHtv):undefined
 // H2: what one step of standing with each voter group is worth here, in share points (counted once per seat).
 const worth=(()=>{
  if(!lean||!htvDefaults)return undefined
  const s=d.seats.find(x=>x.n===seat) as {fz?:number[]}|undefined,dfac=(window.SIM.DATA as unknown as {dfac:{k:string,load:number[]}[]}).dfac
  if(!s?.fz)return undefined
  const sw=nationalTrail(save.seed,DAYS,d,window.ENGINE.count,scenario).swing
  return groups.map(x=>{const st=stepOf(x,s.fz!,dfac,me,who?.foe),l=house(onlySeat(d,seat),window.ENGINE.count,seat,0,sw,scenario,leanCards(st.lean,htvDefaults,me),st.mix,side).local
   return Math.round((shareOf(l,side)-lean.c)*100)/100})
 })()
 return {side,mine,me,who,htvDefaults,rivalDeal,homeHtv,leanOf,lean,later,worth}
}
function load(scenario:Scenario,seat:SeatName,leader?:Leader,nominee?:Nominee):CardSave|null{
 try{
  const raw=localStorage.getItem(slot(leader,nominee,seat,scenario))
  if(!raw)return begin(random(),leader,nominee)
  const save=JSON.parse(raw)
  if(save.leader!==leader||save.nominee!==nominee||trial&&!!leader&&save.rules!=='new')return null
  const {lean,later,worth}=conditions(save,seat,scenario)
  play(save,locations(seat),lean,later,worth)
  return save
 }catch{return null}
}
const marks=['M12 22S4 13 4 9a8 8 0 1116 0c0 4-8 13-8 13ZM15 9a3 3 0 11-6 0 3 3 0 016 0Z','M4 5H20V21H4ZM4 10H20M8 2V7M16 2V7M8 14H16M8 17H13','M14 8a4 4 0 11-8 0 4 4 0 018 0ZM2 21a8 8 0 0116 0M17 4q6 4 0 8M18 14q4 2 4 7']
export function Table({initial,back,start}:{initial:string,back:()=>void,start?:{seat:SeatName,nominee:Nominee,leader:Leader,scenario:Scenario}}){
 const [scenario,setScenario]=useState<Scenario>(start?.scenario??(trial?'blues':'tight'))
 const [seat,setSeat]=useState<SeatName>(start?.seat??seatNames.find(s=>s===initial)??'Dickson')
 const [nominee,setNominee]=useState<Nominee|undefined>(start?.nominee)
 const [id,choose]=useState<Leader|'old'|null>(start?.leader??null)
 // The beta build page chooses everything first, so leaving a campaign goes back to it.
 useEffect(()=>{if(start&&!id)back()},[id])
 if(!id&&start)return null
 if(!id)return <Leaders scenario={scenario} setScenario={setScenario} seat={seat} change={setSeat} open={(id,n)=>{
  if(id==='old')setSeat('Dickson')
  else if(!n||!eligible(progress(localStorage),seat,n,id))return
  setNominee(n);choose(id);window.scrollTo(0,0)
 }} back={back}/>
 return <Session scenario={scenario} seat={seat} key={id} nominee={nominee} leader={id==='old'?undefined:id} back={()=>choose(null)}/>
}
function Session({scenario,seat,leader,nominee,back}:{scenario:Scenario,seat:SeatName,nominee?:Nominee,leader?:Leader,back:()=>void}){
 const [fresh]=useState(()=>{
  try{return !localStorage.getItem(slot(leader,nominee,seat,scenario))}catch{return false}
 })
 const [save,set]=useState(()=>load(scenario,seat,leader,nominee))
 const [error,warn]=useState(false)
 useEffect(()=>{
  if(save)try{localStorage.setItem(slot(leader,nominee,seat,scenario),JSON.stringify(save));warn(false)}catch{warn(true)}
 },[save])
 if(!save)return <section>Could not read this campaign. <button onClick={()=>set(begin(random(),leader,nominee))}>Replace with a new game</button><button onClick={back}>Back</button></section>
 return <Board fresh={fresh} scenario={scenario} seat={seat} save={save} record={set} back={back} error={error}/>
}
const signed=(n:number)=>(n>=0?'+':'−')+Math.abs(n).toFixed(1)
function Board({fresh,scenario,seat,save,record,back,error}:{fresh:boolean,scenario:Scenario,seat:SeatName,save:CardSave,record:(s:CardSave)=>void,back:()=>void,error:boolean}){
 const sites:Sites=useMemo(()=>locations(seat),[seat]),spots=useMemo(()=>spotsOf(seat),[seat]),shared=(name:string)=>{const home=sharedWith(seat,name);return home&&'Shared centre in '+home}
 const [view,setView]=useState(0)
 const gallery=useRef<HTMLDialogElement>(null),act=useRef<(j:number)=>void>(undefined)
 useEffect(()=>{if(trial)warmPaper()},[])
 const [unlockFailed,failUnlock]=useState(false)
 const [pins,pin]=useState<number[]>([-1,-1,-1])
 const [selection,select]=useState<number[]>([-1,-1,-1])
 const [inspected,inspect]=useState(-1)
 const [booth,locate]=useState(-1)
 const [focus,zoom]=useState(0)
 const [archive,setArchive]=useState<{turn:number,kind:'turn'|'press'}|null>(null)
 const [undo,setUndo]=useState<()=>void>()
 function snapshot(){
  if(pp)setUndo(()=>()=>{
   select(selection);pin(pins);locate(booth);setTrade(trade);setCash(cash);setPledge(pledge);setSwap(swap);setUndo(undefined)
  })
 }
 const [peeking,peekAt]=useState(false)
 const [trade,setTrade]=useState(false),[cash,setCash]=useState(false),[flip,setFlip]=useState(false)
 const [pledge,setPledge]=useState(false)
 const [swap,setSwap]=useState(false)
 // Replaying the order log is the expensive step. Hovering or picking a card must not repeat it.
 // B2 stakes (beta local campaigns): the seat's share with no campaign, for every local primary point from −30 to +30.
 // H3: preference deals struck on the evening of day 8 change the home seat's cards from day 9.
 // Whose campaign this is: the sitting member's party. `foe` is the main opponent on the seat's opening polls.
 const {side,mine,me,who,htvDefaults,rivalDeal,homeHtv,leanOf,lean,later,worth}=useMemo(()=>conditions(save,seat,scenario),[save.seed,save.leader,save.experiment,save.htv,seat,scenario])
 const presences=useMemo(()=>{const s=d.seats.find(x=>x.n===seat) as {fz?:number[]}|undefined,dfac=(window.SIM.DATA as unknown as {dfac:{k:string,load:number[]}[]}).dfac
  return groups.map(x=>{const k=dfac.findIndex(f=>f.k===x.fac);return presence(k<0?0:s?.fz?.[k]??0)})},[seat])
 const {g,due,pp,previous,current:dealt,stamina,promise,journal,pending,followUp,history,trend,stake,today:dawn,htvDue,officeDue}=useMemo(()=>play(save,locations(seat),lean,later,worth),[save,seat,lean,later,worth])
 const cardsOn=(turn:number)=>turn>DEAL_DAY?homeHtv:undefined
 // H2: the voter groups a plan's Diary and Crew cards would court on a good day (once per group every three days).
 const courts=(plan:readonly {id:string}[])=>worth?[...new Set([...[plan[1],plan[2]].map(c=>cardGroups[c.id]),...(g.hq?courted(plan as Pick3,stateOf(g.hq)) as GroupId[]:[])].filter(id=>id&&i-g.groupLast[groupIndex[id]]>=3))].map(id=>groups[groupIndex[id!]].name+' +1'):[]
 const eff=(x:number,ok:boolean)=>stake?stakeDay(stake,x,ok,true).shift:x
 const canSwap=!!pp&&!!dealt&&!!hearingSwap(dealt)
 const rawHand=dealt&&canSwap&&swap?applySwap(dealt,true):dealt
 const adjusted=rawHand?localHand(rawHand,g.tracks,g.orders.length+1,save.seed,previous,selection,save.queued):null
 const current=adjusted?.hand
 const selected=current?.map((row,k)=>row[selection[k]])
 const targets=pp&&selected?.every(Boolean)?organiserSites(g,selected as Pick3,current?.[0][pins[0]]?.name):[]
 const choices=pp&&current?[...(g.hq?[]:adjusted?.offers??[]),...localChoices(pp,g.tracks,g.orders.length+1,g.rivalPressure,current[1][selection[1]],current[0][selection[0]]?.name===briefing(g).target,targets.length>0,planFlags(g,selected?.every(Boolean)?selected as Pick3:null,previous,seat))].filter(c=>!g.hq||officeDecision(c.id)):[]
 const queued=choices.find(c=>c.id===save.queued)
 if(queued?.id==='organisers'&&!targets.includes(save.target??''))queued.reason=daily?'Choose a free stop or undo':'Choose a valid booth or undo'
 const queue=(queued?:Action,target?:string)=>{setUndo(undefined);setTrade(false);record({...save,queued,target})}
 // A redraw would throw away cards an Advantage has already shown.
 const canRedraw=!(save.use&&instant(save.use.id))&&save.queued!=='host'&&save.queued!=='relief'&&g.power-(queued?.cost??0)>=(pp?redrawPrice:1)
 const redrawCost=pp?redrawPrice:1
 const dates=calendar(save),leader=save.leader,nominee=save.nominee
 const i=g.orders.length,done=i===dates.length,last=i===dates.length-1
 const [resumed,setResumed]=useState(!!save.review)
 const [dealNumber,dealNext]=useState(fresh&&leader?1:0)
 function reveal(){dealNext(n=>n+1)}
 function closeReview(){
  setResumed(false)
  if(current&&!pending&&!done)reveal()
  record({...save,review:undefined})
 }
 const intent=g.fresh&&current?intentOf({...g,...g.fresh},briefing(g).target):undefined
 const rival=intent?{name:intent.kind==='canvass'?'Canvassing':'Launch Attack',hint:intentWords(intent,areaOf(seat,intent.target)?.name??intent.target)}:leader&&current?tactic(g):null
 const picked=(selected??[]).filter(Boolean) as Card[]
 const all=picked.length===3?picked as Pick3:null
 const canPledge=!!pp&&!due&&i<DAYS-2&&all?.[1].id==='forum'
 const followup=pp&&all?hearing(i+1,due,all[1],canPledge&&pledge):undefined
 const canTrade=!!pp&&!!due&&g.tracks.support<90&&!!all&&(g.fresh?payNew(all):combo(all)).name==='Packed Hall'
 const convert=canTrade&&trade
 const spendable=!!g.fresh&&!!selected?.[0]&&canCash({...g,...g.fresh},selected[0]),cashed=cash&&spendable
 const a=all?assess(g,all,previous,save.queued,convert,cashed):null
 // New rules: both branches of what the plan leaves on the map, and the tracks that follow from them.
 const facts={due,stamina},mapOk=all&&a?leaves(g,all,a,true,convert,facts):undefined,mapBad=all&&a&&a.odds<100?leaves(g,all,a,false,convert,facts):undefined
 const tracksOf=(plan:Pick3,t:ReturnType<typeof assess>,future:ReturnType<typeof hearing>|undefined,converted:boolean)=>{
  const uni=(t.trait.uni??0)+(t.local.uni??0),sup=(t.trait.sup??0)+(t.local.sup??0)
  const extra=uni||sup?{source:'leader-trait',name:leader?leaders[leader].name:'Leader',unity:uni,support:sup}:undefined
  const run=(ok:boolean)=>previewEffects(g.tracks,plan,previous,future,save.queued,false,converted,leaves(g,plan,t,ok,converted)?.unity,purchases(g,plan,t,future?.support===10),extra)
  return {success:run(true).success,backfire:run(false).backfire}
 }
 const {plans,pace}=useHandMotion(pp?0:dealNumber,!pp&&leader&&a?.pair.name?all:null)
 const keep:Keep=pins.map((slot,k)=>{
  const c=current?.[k][slot]
  return c?{slot,id:c.id,name:c.name}:null
 })
 const projection=pp&&all&&a?tracksOf(all,a,followup,convert):null
 const tomorrow=nextHand(pp?g.tracks:undefined,projection,!!a&&a.odds<100,keep.map(Boolean)),held=tomorrow.held
 const canFlip=!!g.hq?.deck&&a?.pair.name==='Morning Rush'&&!last,flipped=canFlip&&flip
 const deckView=g.hq&&current?deckAhead(g.hq,{turn:i+1,tracks:projection?[projection.success.after,projection.backfire.after]:[g.tracks],keep,cards:all,due:due===i+2&&!(all&&isForum(all[1])),polls:voteDay(save.seed,i+2,sites)?.polls??0,flip:flipped}):undefined
 const replaceable=(c:Card)=>!c.carried&&(daily||!atRival(c))
 const redrawCount=current?.flat().filter(replaceable).length??0
 const suggestions=leader&&current&&!g.fresh?pp?pairHints(current,selection,p=>assess(g,p,previous,save.queued).cost<=stamina):comboHints(current,selection,p=>cost(p)-Number(leader==='anthony_albanese'&&!save.experiment&&!p[2].meeting&&p[2].id==='volunteers')<=stamina):new Map<Card,ReturnType<typeof combo>>()
 const price=(c:Card)=>c.cost-Number(leader==='anthony_albanese'&&!save.experiment&&!c.meeting&&c.id==='volunteers')
 const spent=a?.cost??picked.reduce((s,c)=>s+price(c),0)
 const over=spent>stamina
 const swaps=leader&&current&&all?compare(current,all,stamina,last,plan=>{
  const isBase=plan===all
  const converted=isBase&&convert
  const t=assess(g,plan,previous,save.queued,converted,cash&&!!g.fresh&&canCash({...g,...g.fresh},plan[0]))
  const future=hearing(i+1,due,plan[1],canPledge&&pledge&&plan[1]===all[1])
  const blocked=all.some((c,k)=>c.original&&plan[k]!==c)||
   save.queued==='radio'&&(t.covered||plan[1].tag!=='media')||
   save.queued==='organisers'&&!organiserSites(g,plan,keep[0]?.name).includes(save.target??'')
  const details=pp?[t.local.note,t.trait.note,t.pair.name,queued?.name,future.note,
   convert&&!isBase&&'Resets conversion',outlook(tracksOf(plan,t,future,converted),100-t.odds,last)].filter(Boolean):[]
  const up=stake?stakeDay(stake,t.swing(true),true,true):undefined
  return {spent:t.cost,risk:100-t.odds,next:t.next,combo:t.pair.name,gain:eff(t.swing(true),true),loss:eff(t.swing(false),false),reach:t.power,
   block:blocked?'Undo decision first':'',
   context:[t.covered?'Contested':'Unopposed',promise&&(isForum(plan[1])?'Hearing kept':'Promise broken'),...details,
    up&&up.momentum>.005&&'Momentum +'+up.momentum.toFixed(1),...courts(plan).map(x=>x+' if it goes well'),up&&up.resisted<-.005&&'Hard ground '+up.resisted.toFixed(1).replace('-','−'),'Before events'].filter(Boolean).join(' · ')}
 },pp?pins:undefined):null
 const pairPreview=(plan:Pick3)=>{
  const t=assess(g,plan,previous,save.queued)
  return {spent:t.cost,reach:t.power,block:save.queued==='radio'&&(t.covered||plan[1].tag!=='media')||save.queued==='organisers'&&!organiserSites(g,plan,keep[0]?.name).includes(save.target??'')}
 }
 const linked=g.fresh&&current?linkPlans(current,selection,p=>{const x=payNew(p);return {...x,parts:partsOf(x.name)??x.slots,label:x.named?x.name:x.name+' +'+x.boost}},p=>{const t=pairPreview(p);return {...t,block:t.block||t.spent>stamina}}):undefined
 const pairs=linked?linked.pairs:pp&&current?pairPlans(current,stamina,pairPreview):[],gaps=pp&&current?pairGaps(current,stamina,pairPreview,g.fresh?p=>payNew(p).name:undefined):[]
 const federal=useMemo(()=>{
  if(!leader)return null
  const {reports,swing,upcoming}=nationalTrail(save.seed,i,d,window.ENGINE.count,scenario)
  return {reports,upcoming,swing,result:house(d,window.ENGINE.count,seat,g.shift/100,swing,scenario,cardsOn(i+1),undefined,side)}
 },[scenario,leader,seat,g.shift,save.seed,i,homeHtv])
 const result=federal?.result
 const archivedResult=useMemo(()=>{
  if(!leader||!archive||archive.kind!=='turn'||!history[archive.turn-1])return null
  const entry=history[archive.turn-1]
  return house(d,window.ENGINE.count,seat,entry.finish/100,nationalTrail(save.seed,archive.turn,d,window.ENGINE.count,scenario).swing,scenario,cardsOn(archive.turn),undefined,side)
 },[archive,history,leader,save.seed,scenario,seat,homeHtv])
 const local=result?.local
 const nation=useMemo(()=>result?.rows.map(r=>({name:r.name,winner:r.winner,state:r.state})),[result])
 const [counting,setCounting]=useState<{tpp:number,pct:number,house?:{a:number,c:number,n:number,cross:string[]}|null}|null>(null)
 const trace:Round[]=local?.trace??[]
 const classic=local?null:window.ENGINE.count(primary(g),1,1,d,{coaON:d.coaON,dLG:0,dCoa:0},false,8,trace)
 const alp=local?inFinal(local,side)?side==='ALP'?local.trace.at(-1)!.t[0]:shareOf(local,side):shareOf(local,side):classic!.t[0]
 const won=local?local.winner===side:alp>classic!.t[1]
 const pair=local&&result?[local.winner,local.runner].map((id,k)=>result.names[id]+' '+(50+(k?-1:1)*local.margin).toFixed(2)+'%').join(' · '):'Labor '+alp.toFixed(2)+'% · Coalition '+classic!.t[1].toFixed(2)+'%'
 const earned=!trial&&done&&won&&nominee===homes[seat]
 useEffect(()=>{
  if(earned&&nominee)try{recordSeat(localStorage,seat,nominee,true)}catch{failUnlock(true)}
 },[earned,seat,nominee])
 function choose(k:number,j:number){
  snapshot()
  setTrade(false)
  if(k===1)setPledge(false)
  if(k===0){inspect(-1);setCash(false)}
  if(!current)return
  if(leader&&selection[k]!==j)playCue(suggestions.has(current[k][j])?'combo':(['card-0','card-1','card-2'] as const)[k],soundPref())
  pin(prior=>prior.map((x,row)=>row===k&&x===j?-1:x))
  select(prior=>prior.map((x,row)=>row===k?j:x))
  if(k===0)locate(daily?j:results(seat).b.findIndex(b=>b[5]===current[0][j].name))
 }
 /** Take a card back out of the plan. */
 function unplay(k:number){
  snapshot()
  setTrade(false)
  if(k===1)setPledge(false)
  if(k===0){locate(-1);setCash(false)}
  playCue('release',soundPref())
  select(prior=>prior.map((x,row)=>row===k?-1:x))
 }
 function redraw(){
  setUndo(undefined)
  setTrade(false)
  inspect(-1)
  if(!current||save.redraw||!canRedraw)return
  if(!leader){reset({...save,redraw:true});return}
  const retained=selection.map((j,k)=>j>=0&&!replaceable(current[k][j])?j:-1)
  if(retained[0]<0)locate(-1)
  reveal()
  setPledge(false)
  select(retained)
  pin([-1,-1,-1])
  record({...save,redraw:true})
 }
 /** Add one action to tonight's office visit. Built from the screen's own state, so a second tap changes nothing. */
 const visit=(s:CardSave,o:NonNullable<typeof officeDue>,m:Doing):CardSave=>{const k=visitOf(o.day)-1,visits=(s.office??[]).slice();visits[k]=[...(visits[k]??[]),officeAct(o,m)];return {...s,office:visits}}
 // TEMPORARY dev tool (beta only): auto-plays the cheapest legal plan each turn up to the chosen day.
 // Press questions take the first answer and the day-8 deal sheet prints an open ticket, unless the chosen day is day 9.
 function devSkip(target:number){
  let s:CardSave={...save,practice:true,review:undefined,queued:undefined}
  for(let guard=0;guard<80;guard++){
   const lat=s.htv&&htvDefaults&&lean?leanOf(overrides(s.htv,htvDefaults,rivalReply(s.seed,s.htv.deal,s.htv.who))):undefined
   const st=play(s,sites,lean,lat,worth)
   if(st.pending){s=reply(s,sites,1,lean,lat,worth);continue}
   if(st.officeDue){s=visit(s,st.officeDue,{type:'next'});continue}
   const done=st.history.length
   if(done>=target-1||done>=DAYS)break
   if(st.htvDue&&htvDefaults){s={...s,htv:{...(who?{who}:{}),deal:'open',o:honour('open',htvDefaults[me],who),follow:followFrom(st.g.standing??[],areasOf(seat)?.areas.length??0)}};continue}
   if(!st.current)break
   const plan=combinations(st.current).find(p=>{try{return assess(st.g,p,st.previous,undefined).cost<=st.stamina}catch{return false}})
   if(!plan)break
   s=commit({...s,queued:undefined},plan)
  }
  reset({...s,review:undefined})
 }
 function reset(s:CardSave){
  setTrade(false);setCash(false);setFlip(false)
  setUndo(undefined)
  setPledge(false)
  setSwap(false)
  inspect(-1)
  if(s.leader&&!s.orders.length)reveal()
  pin([-1,-1,-1])
  setView(0)
  setArchive(null);select([-1,-1,-1]);locate(-1);zoom(f=>f+1);record(s)
 }
 const summary=!a?'Choose one card from each row':over?'Over budget by '+(spent-stamina):[
  save.queued==='radio'?'Radio · +8 risk':'',a.scrutiny?'Low support · +8 risk':'',a.local.note,a.reaction,a.trait.note,convert?'Packed Hall · +10 Support':a.pair.name?(a.now&&all?a.pair.name+' · '+comboLine(all,a.now.paid):a.pair.name+' +'+a.pair.boost+' reach'):'Mixed Plan',!a.now&&a.pair.discount?'−1 cost':'',a.matched?'Issue bonus':'',a.repeat?'Repeat penalty':'',
  a.covered?'Rival contested':'Rival unopposed',leader&&!last&&save.queued!=='radio'?'Next rival penalty '+(a.nextPressure?'−'+a.nextPressure:'0'):''
 ].filter(Boolean).join(' · ')
 const likely=(p:Pick3)=>{if(deckView)return aheadLine(deckView);const n=save.use?.id==='internalPolling'?3:1,x=lookAhead(save.seed,i+1,p,keep,n);return 'Diary: '+x.diary.join(', ')+(n>1?'. Crew: '+x.crew.join(', '):'')+'. Pins, hearings and bookings can change this'}
 const Question=trial?EventQuestion:Dispatch,Answered=trial?EventResult:PressResult
 const dealPreview=useCallback((h:Htv)=>{
  if(!federal||!htvDefaults)return {share:0,flows:{}}
  // The deal's own primary cost (the Greens Swap) counts in the preview too.
  const l=house(d,window.ENGINE.count,seat,g.shift/100+(dealOf(h.deal,h.who)?.primary??0),federal.swing,scenario,overrides(h,htvDefaults,null),undefined,side).local
  const mineAt=l.codes.indexOf(side)
  // S2: how much of each excluded party's pile reaches Labor in tonight's count.
  const flows:Record<string,number>={}
  l.trace.slice(1).forEach((t,k)=>{const out=l.trace[k].t[t.ex];if(out>.05)flows[result?.names[l.codes[t.ex]]??'Others']=Math.max(0,Math.min(1,(t.t[mineAt]-l.trace[k].t[mineAt])/out))})
  return {share:shareOf(l,side),flows}
 },[federal,htvDefaults,seat,g.shift,scenario,side])
 const reports=htvDue&&!save.review&&htvDefaults&&nominee&&pp?<HtvEvent who={who} colours={who&&local?[solid(seatParty(side,local,seats)),solid(seatParty(local.winner===side?local.runner:local.winner,local,seats))]:undefined} seat={seat} defaults={htvDefaults} power={pp.balance} unity={g.tracks.unity} preview={dealPreview} follow={followFrom(g.standing??[],areasOf(seat)?.areas.length??0)}
  front={htvFront(nominees[nominee].name,seat)} commit={h=>reset({...save,htv:h})}/>:
 save.review==='press'&&history[i-1]?.response?<Answered seat={seat} entry={history[i-1]} close={closeReview}/>:
 save.review==='turn'&&result&&history.length>0?<Resolution resumed={resumed} nominee={nominee} leader={leader} turn={i} scenario={scenario} seed={save.seed} result={result} cards={cardsOn(i)} entry={history[i-1]} next={pending?'Answer the press':done?'Election Night':officeDue?'Open the Office':'Next Turn'} close={closeReview}/>:
 pending?<Question seat={seat} card={pending} date={dates[i-1]} groupsOn={!!worth} ppBalance={pending.availablePower} followUp={followUp} respond={n=>reset({...reply(save,sites,n,lean,later,worth),review:leader?'press':undefined})}/>:
 archive?.kind==='press'&&history[archive.turn-1]?.response?<Answered archived seat={seat} entry={history[archive.turn-1]} close={()=>setArchive(null)}/>:
 archive?.kind==='turn'&&archivedResult&&history[archive.turn-1]?<Resolution archived nominee={nominee} leader={leader} turn={archive.turn} scenario={scenario} seed={save.seed} result={archivedResult} cards={cardsOn(archive.turn)} entry={history[archive.turn-1]} next="Close dispatch" close={()=>setArchive(null)}/>:null
 const points=(n:number)=>pts(n).replace('-','−')
 // H1: with the B2 stakes on, a day's result is told as primary vote first, then after preferences.
 const day1=(x:number,ok:boolean)=>stake?stakeDay(stake,x,ok,true):undefined
 const full=(x:number,ok:boolean)=>{const d=day1(x,ok);return d?points(d.shift)+' primary ('+signed(d.landed)+' after preferences)':points(x)+' pts'}
 const brief=(x:number,ok:boolean)=>{const d=day1(x,ok);return d?signed(d.landed)+' pts':points(x)}
 if(pp&&leader&&nominee&&result&&local){
  const ahead=local.winner===side,at=local.codes.indexOf(side)
  const third=!inFinal(local,side),behindText=third?'Out of the Final Two':(ahead?'Ahead by ':'Behind by ')+(ahead?local.margin:Math.max(.01,50-alp)).toFixed(2)
  const leaderCard=leaders[leader],person=nominees[nominee],photo=portraitOf(person.name)
  // The last two standing after preferences, with Labor first when it is one of them.
  const room=seatParty('COA',local,seats),named=(p:string)=>p==='COA'?room:p,pairOf=[local.winner,local.runner]
  const wall=():Wall|undefined=>{
   if(!trend.length)return
   const foe=pairOf.find(p=>p!==side)??local.winner,call=(p:string)=>p==='COA'?partyNames[room]??room:partyNames[p]??result.names[p]??p
   return {unit:'%',you:{name:call(side),party:named(side)},foe:{name:call(foe),party:named(foe)},yours:trend,theirs:trend.map(n=>100-n),target:50,stops:history.map(h=>h.cards[0].name),lost:g.standingLog.filter(x=>x.lost).at(-1)?.lost,map:{kind:'local',seat,standing:g.standing}}
  }
  const shown=counting?.tpp??alp
  const finals=pairOf.includes(side)?[{party:named(side),value:shown},{party:named(pairOf.find(p=>p!==side)!),value:100-shown}]:pairOf.map((p,k)=>({party:named(p),value:50+(k?-1:1)*local.margin}))
  const polls:Poll[]=[{id:'final',label:finals.every(f=>f.party==='ALP'||f.party===room)?'Two-party':'Final Two',digits:2,unit:'%',slices:finals},...(counting?[]:[{id:'primary',label:'Primary',digits:1,unit:'%',slices:topSlices(local.primary,room,[named(side),named(pairOf.find(p=>p!==side)??'ALP')])}])]
  const day={turn:save.review||pending?i:i+1,over:done&&!save.review,due:due?[{turn:due,name:'Return hearing due'}]:promise?[{turn:i+1,name:'Promised forum due'}]:[]}
  const hearingNow=!!promise||due===i+1
  const go=(row:number)=>{setView(row);document.querySelector('.s'+row)?.scrollIntoView({block:'nearest',behavior:'smooth'})}
  const alerts:Alert[]=current?[
   ...(intent?[{text:spoiled(g.hq)?'Your rival’s move does nothing today':intent.kind==='canvass'&&guarded(g.hq,i+1)?(areaOf(seat,intent.target)?.name??intent.target)+' is safe from your rival tonight':intentWords(intent,areaOf(seat,intent.target)?.name??intent.target),act:()=>go(intent.kind==='canvass'?0:1)}]:[]),
   ...(hearingNow?[{text:all&&isForum(all[1])?'Hearing kept this turn':'Hearing due this turn',act:()=>go(1)}]:[]),
   ...(current[1].length===1?[{text:'Down to one Diary card',act:()=>go(1)}]:[]),
   ...(current[2].length===1?[{text:'Down to one Crew card',act:()=>go(2)}]:[]),
   ...(choices.some(c=>'prompt' in c)&&!queued?[{text:'Decision available today',act:()=>document.querySelector<HTMLElement>('.decisionToggle')?.click()}]:[]),
   ...(current.flat().some(c=>c.booked)?[{text:current.flat().filter(c=>c.booked).map(c=>c.name).join(' and ')+' arrived as promised',act:()=>go(current[1].some(c=>c.booked)?1:2)}]:[]),
   ...(due>i+1?[{text:'Hearing due by '+when(due),act:()=>go(1)}]:[])
  ]:[]
  // Small tags on whatever needs the player: the Diary group, the rival's stop and the gauges a decision can raise.
  const ignored=rival?.hint.match(/leave it open for ([−-]\d+)/)?.[1]?.replace('-','−'),open=choices.filter(c=>!c.reason&&!('prompt' in c)).map(c=>c.id as string)
  const marks=current&&!done?{
   diary:hearingNow?'Hearing today':due>i+1&&due<=i+3?'Hearing '+when(due).split(' ')[0]:'',
   rival:intent?.kind==='canvass'?'−1 Standing':ignored?ignored+' if ignored':'',
   unity:!queued&&open.some(id=>['meeting','mediation','relief'].includes(id)),support:!queued&&open.includes('host')}:undefined
  const news=current?briefing(g):undefined,wanted=news?.issue?'media':'local',wantedName=news?.issue?'Media':'Local',today:Rule={kind:'gain',when:'Today’s Issue',text:'+9 reach'}
  const house=result.tally
  const rivalArea=pp&&news?areaOf(seat,news.target):undefined
  const goal=stake?marginGoal(seat,scenario):undefined
  const stories:Story[]=news&&rival?[
   {tag:'Today',hot:true,line:news.headline+'. '+wantedName+' Diary cards gain +9 reach',title:news.headline,effects:[wantedName+' Diary cards +9 reach']},
   {tag:'Rival',hot:true,line:rival.name+' at '+news.target+'. '+rival.hint.replace(/−(?=\d)|-(?=\d)/g,'−').replace(/\.$/,''),title:rival.name+' at '+news.target,text:rival.hint.replace(/-(?=\d)/g,'−'),effects:[...(g.rivalPressure?['Rival pressure −'+g.rivalPressure+' today']:[]),...(rivalArea&&!intent&&g.standing[rivalArea.index]?['Unanswered, −1 standing in '+rivalArea.name]:[])]},
   {tag:seat,line:person.name.split(' ').at(-1)+' '+(third?'out of the final two':(ahead?'ahead':'behind')+' by '+(ahead?local.margin:Math.max(.01,50-alp)).toFixed(2)+' points'),text:'An estimate after preferences. You need more than 50% to hold '+seat+'.'},
   ...(stake?[(()=>{
    // The count, round by round: which parties' preferences carry Labor, and who the final two are.
    const first=trace[0]?.t[at]??0,steps=trace.slice(1).map((t,k)=>({name:result.names[local.codes[t.ex]]??'Others',gain:t.t[at]-(trace[k]?.t[at]??0),out:trace[0].t[t.ex]})).filter(x=>x.out>0)
    const best=steps.slice().sort((x,y)=>y.gain-x.gain).slice(0,2).filter(x=>x.gain>=.05)
    return {tag:'Count',line:mine.name+' '+(local.primary[side]??0).toFixed(1)+'% primary → '+(third?'out of the final two':alp.toFixed(1)+'% after preferences')+(goal?' · Goal '+goal+'%':''),
     text:'Final two: '+pairOf.map(p=>p==='ALP'?'Labor':p==='COA'?partyNames[room]??room:result.names[p]??p).join(' v ')+'. '+(best.length?'Preferences from '+best.map(x=>x.name+' (+'+x.gain.toFixed(1)+')').join(' and ')+' do the most for '+mine.the+'.':'You lead on first preferences alone.')+(first<alp-.05?'':'')}
   })()]:[]),
   ...(worth&&history.at(-1)?.groups?.length?[{tag:'Voters',hot:true,line:history.at(-1)!.groups!.map(x=>(x.why==='rival'?'Rival courting ':'')+groups[groupIndex[x.id]].name+' '+(x.change>0?'▲':'▼')+Math.abs(x.change)).join(' · '),
     text:'Voter groups that warmed or cooled after yesterday. Each step changes their first preferences and how their minor-party voters preference you.'}]:[]),
   ...(save.htv&&i>=DEAL_DAY?[{tag:'Preferences',hot:i===DEAL_DAY,line:dealOf(save.htv.deal,save.htv.who)!.name+(rivalDeal?' · '+rivalNewsOf(rivalDeal,save.htv.who).line:''),
     text:(save.htv.deal==='open'?'Your card runs an open ticket. ':'Your '+dealOf(save.htv.deal,save.htv.who)!.name.toLowerCase()+' is printed and at every booth. ')+(rivalDeal?rivalNewsOf(rivalDeal,save.htv.who).text:'Your rival struck no new deal.')}]:[]),
   ...(dawn&&stake?[{tag:'Overnight',hot:Math.abs(dawn.news+dawn.slip)>=1,line:'Headlines '+signed(dawn.news)+(dawn.slip<-.005?', lead slipped '+signed(dawn.slip)+' toward '+stake.floor.toFixed(1)+'%':''),
     text:'Each morning the news moves '+seat+' a little either way. '+(stake.c>50.5?'A safe lead also slips back toward its floor of '+stake.floor.toFixed(1)+'% unless you keep campaigning.':'A true marginal has no cushion to lose.'),
     effects:[...(Math.abs(dawn.news)>=.005?['News '+signed(dawn.news)+' pts']:[]),...(dawn.slip<-.005?['Lead slipped '+signed(dawn.slip)+' pts']:[])]}]:[]),
   ...(stake&&momentumOf(stake).days>0?[{tag:'Momentum',hot:true,line:momentumOf(stake).days+' good '+(momentumOf(stake).days===1?'day':'days')+' running · next gain +'+Math.round(momentumOf(stake).next*100)+'%',
     text:'Each good day in a row adds '+Math.round(STAKES.streak*100)+'% to the next gain, up to +'+Math.round(STAKES.streak*STAKES.streakCap*100)+'%. A backfire resets it.'}]:[]),
   {tag:'House',line:houseLine(house,result.rows.length),text:'76 of 150 seats make a majority.'},
   ...diaryNews(i+1)]:[]
  // M3: a stop's area sets its size bonus, and far areas cost 1 stamina unless Volunteer Drivers come along.
  const crew=current?.[2][selection[2]],driven=crew?.id==='drivers'&&!crew.meeting
  const placeRules=(c:Card,k:number)=>{
   if(k===2)return {area:areasOf(seat)?{name:'',size:''}:undefined}
   const at=k===0?areaOf(seat,c.name):undefined
   return at?{area:{name:at.name,size:at.size,held:g.standing[at.index]??0},travel:!at.near&&!driven}:{}
  }
  const hand:Spot[][]=(current??[]).map((row,k)=>row.map((c,j)=>{
   const hint=suggestions.get(c),on=selection[k]===j
   // The venue leads and the place follows it, so a card reads "Fire Station" over "Highton".
   const place=k===0?c.name.replace(' ('+seat+')',''):'',area=k===0&&pp?areaOf(seat,c.name)?.name:undefined
   return {id:c.id,name:(k===0?(j+1)+' · '+site(c.id):c.name),cost:price(c),reach:c.reach,tier:rarityOf(c.id),tag:tagName(c),rival:k===0&&atRival(c),site:k===0?place+(shared(c.name)?' · '+shared(c.name):area&&area!==place?' · '+area:''):undefined,
    rules:[...(k===1&&c.tag===wanted?[today]:[]),...(c.kept?[{kind:'gain' as const,when:'In Your Hand',text:c.kept}]:[]),...(c.also&&!everyday.get(c.id)?.also?[{kind:'gain' as const,when:'Media Empire',text:'Also links as Local'}]:[]),...(c.endorsed&&!c.meeting?[{kind:'gain' as const,when:'Endorsement',text:'Links with any Diary'}]:[]),...cardRules({so:g.hq&&stateOf(g.hq,{turn:i+1,place:k===0?areaOf(seat,c.name)?.name:undefined}),fresh:!!g.fresh,card:c,row:k,national:false,price:price(c),last,previous,turn:i+1,...(pp?placeRules(c,k):{})}).filter(r=>r.when!=='Early votes'||g.hq?.use?.id!=='postalPush')],
    hint:linked?on===!!all?linked.hints.get(c):undefined:hint&&on===!!all?hint.name+' +'+hint.boost:undefined,
    hintTier:linked&&on===!!all?linked.tiers.get(c):undefined,
    fresh:!c.carried&&(!save.redraw||replaceable(c)),carried:!!c.carried,blocked:c.swap?'Swapped in':c.carried?'Kept · use today':holdBlock(c,i),
    swap:swaps?.options.find(o=>o.k===k&&o.j===j)?.changes,delta:swaps?.options.find(o=>o.k===k&&o.j===j)?.delta}
  }))
  const blankCard={id:'',name:'',cost:0,next:0,text:'',tag:'rest',reach:0} as Card
  const p0=current?.[0][selection[0]],p1=current?.[1][selection[1]],p2=current?.[2][selection[2]]
  const partialTrio:Pick3|undefined=!all&&g.fresh&&picked.length===2?(p0&&p1?[p0,p1,blankCard]:p1&&p2?[blankCard,p1,p2]:p0&&p2?[p0,blankCard,p2]:undefined):undefined
  const partialPaid=partialTrio?payNew(partialTrio):undefined
  const mask=a?.now?[...a.now.paid.slots]:partialPaid?.tier?[...partialPaid.slots]:all&&a?.pair.name?comboSlots(all):[false,false,false]
  const party=leader==='campaign_manager'?'':side==='IND'?', campaign adviser':', party leader',extra=Number(save.queued==='extra')
  const lines:[string,string][]|undefined=a&&all?[...reachNotes(a,all,{candidate:person.name,leader:leaderCard.name+party}).map(signedNote),
   ['Total reach',String(a.power)],['Reach needed to gain ground',String(a.pressure)]]:undefined
  const n=picked.length
  return <div className={'cdesk'+(peeking&&officeDue?' peeking':'')+(current?'':' noHand')+(save.review||pending?' reviewing':'')} data-view={view} data-mark={marks?[marks.diary&&'diary',marks.rival&&'rival',marks.unity&&'unity',marks.support&&'support'].filter(Boolean).join(' ')||undefined:undefined}
   style={{'--mine':side==='ALP'?undefined:solid(named(side)),...(marks?{'--markDiary':JSON.stringify(marks.diary),'--markRival':JSON.stringify(marks.rival)}:{})} as CSSProperties}>
   <TopBar party={named(side)} portrait={photo} name={person.name} role={mine.name+' · '+seat} tracks={g.tracks} pp={pp} projection={projection} risk={!!a&&a.odds<100}
    recent={history.at(-1)?.effects} done={done} last={last}
    score={counting?{value:counting.tpp,digits:2,suffix:'%',note:counting.pct>=100?(won?'Seat Retained':'Seat Lost'):'Counting · '+Math.round(counting.pct)+'%',behind:counting.tpp<50}:{value:alp,digits:2,suffix:'%',note:done?(won?'Seat Retained':'Seat Lost'):behindText,short:done?undefined:seat+' '+(third?'· Third':ahead?'+'+local.margin.toFixed(2):'−'+Math.max(.01,50-alp).toFixed(2)),behind:!ahead}} polls={polls} tally={counting?houseSlices({ALP:counting.house?.a??0,COA:counting.house?.c??0,ON:counting.house?.cross.filter(x=>x==='ON').length??0},result.rows.length,result.rows.length-(counting.house?.n??0)):houseSlices(result.tally,result.rows.length)}
    seats={<>{worth&&<section className="countRounds groupsPanel"><h3>Voter Groups</h3><p>Standing runs from −3 to +3. Events, cards, decisions and deals move it.</p>
     <dl className="flow">{groups.map((x,k)=><Fragment key={x.id}><dt>{x.name}<small>{presences[k]>=1.4?'Big here':presences[k]<=.6?'Small here':'Average here'} · {(worth[k]>=0?'+':'−')+Math.abs(worth[k]).toFixed(2)} a step</small></dt>
      <dd><span className="pips" aria-label={'Standing '+g.groups[k]}>{[-3,-2,-1,1,2,3].map(n=><i key={n} className={(n<0?g.groups[k]<=n:g.groups[k]>=n)?(n<0?'down':'up'):undefined}/>)}</span></dd></Fragment>)}</dl></section>}
     {stake&&<section className="countRounds"><h3>Preference Count</h3><p>{speak('Labor',seat)[0].toUpperCase()+speak('Labor',seat).slice(1)} {side==='COA'&&room!=='LNP'||side==='GRN'?'start':'starts'} on {(local.primary[side]??0).toFixed(1)}% of first preferences.</p>
     <dl className="flow">{trace.slice(1).filter(t=>trace[0].t[t.ex]>0).map(t=><Fragment key={t.ex}><dt>{result.names[local.codes[t.ex]]??'Others'} out</dt><dd>{mine.name} {t.t[at]<0?'out':t.t[at].toFixed(1)+'%'}</dd></Fragment>)}</dl></section>}
     {federal&&<HouseDetails head {...federal} done={done}/>}</>}
    actions={current&&(g.hq&&<OfficeTray h={g.hq} turn={i+1} used={save.use} choices={choices} queued={save.queued} queue={x=>queue(x as Action|undefined)} loan={loanLimit(g.hq,g.tracks,i+1)} lend={n=>{setUndo(undefined);record({...save,borrow:n||undefined})}} peek={()=>record({...save,peek:true})}
      block={(x,row)=>useBlock(g.hq!,x,{turn:i+1,hand:current,tracks:g.tracks,card:row?current[row][selection[row]]:undefined,due:hearingNow,low:depleted(g.tracks.support)})}
      play={u=>{setUndo(undefined);const picks:Use|undefined=u?.row?{...u,card:dealtId(current[u.row][selection[u.row]])}:u;record({...save,use:picks})}}/>)}
    clock={<DatePlate {...day}/>} track={<DayTrack {...day} name={person.name} photo={photo.src} party={named(side)}/>}
    you={close=><div className="youPanel">
     <div className="youHead"><Face name={person.name} src={'../'+photo.src} data-party={named(side)}/><div><h3>{person.name}</h3><p>{mine.adj} candidate for {seat}</p><p><b>Goal · Hold {seat}</b></p></div></div>
     <dl className="traits"><dt className="good">{candidatePair(nominee,trial)[0]}</dt><dd>{withIcons(candidatePair(nominee,trial)[1])}</dd><dt className="bad">{candidatePair(nominee,trial)[2]}</dt><dd>{withIcons(candidatePair(nominee,trial)[3])}</dd>
      <dt>{leader==='campaign_manager'?'':side==='IND'?'Campaign Adviser · ':'Party Leader · '}{leaderCard.name}{nominee===leader?' (you)':''}</dt><dd>{trial?<><b>{leaderPair(leader,trial)[0]}</b> · {withIcons(leaderPair(leader,trial)[1])}<br/><b>{leaderPair(leader,trial)[2]}</b> · {withIcons(leaderPair(leader,trial)[3])}</>:withIcons(leaderWords(leader,undefined).join(' '))}</dd></dl>
     <details className="journal" open={history.length>0}><summary>Campaign Journal · {history.length}</summary>
      {history.length?<div onClick={e=>{if((e.target as Element).closest('button'))close()}}>{history.slice().reverse().map((entry,rev)=>{
  const n=history.length-1-rev
  const v=classifyTurn(entry)
  const net=turnTotal(entry)
  const story=turnStory(entry,seat,nominee,leader)
  return <div key={n} className="journalEntry">
   <div className="journalTop">
    <b>{daily?dayName(n+1):'Turn '+(n+1)+' · '+entry.date}</b>
    <span className={`verdictPill pill-${v.tier}`}>{v.label}</span>
   </div>
   <div className="journalHeadline">{story.headline}</div>
   <div className="journalSummary">{entry.cards.map(c=>c.name).join(' · ')} · <b>{pts(net)} pts</b></div>
   <Summary last={n===DAYS-1} report={entry.effects}/>
   {journal.filter(j=>j.startsWith(dates[n]+' ·')).map(j=><div key={j} className="journalNote">{j}</div>)}
   <div className="journalActions">
    <button type="button" onClick={()=>setArchive({turn:n+1,kind:'turn'})}>Open dispatch</button>
    {entry.response&&<button type="button" onClick={()=>setArchive({turn:n+1,kind:'press'})}>Open press report</button>}
   </div>
  </div>})}</div>:<p>Your first turn will appear here.</p>}</details>
     <p className="fine">{scenarios[scenario].title} · Fictional 2028 · Seed {save.seed}</p></div>}
    menu={close=><Menu close={close} leave={back} leaveLabel="Back to candidates" gallery={()=>gallery.current?.showModal()} dev={trial&&<DevSkip day={i+1} go={d=>{close();devSkip(d)}}/>} rules={<>
     <p>Play one Venue, one Diary and one Crew card. Win more than 50% after preferences.</p>
     <p>Stamina resets to 10 plus last turn’s effects, between 7 and 15. Unused stamina is lost.</p>
     <p>Neighbouring cards that match on Local or Media are linked, and each link adds 2 reach. Both links together also save 1 stamina. Special pairs, such as a hearing at a Town Hall, do more and change the map. Only one special pair counts each day.</p>
     <p>Each row is a deck of 20 cards. You can see what comes next.</p>
     <p>Pin one spare per row for tomorrow. It takes one of tomorrow’s slots and must be used or lost.</p>
     <p>Rival pressure grows by 4 after an unanswered stop, up to 12. Visit the rival’s stop with a Local, Media or Contest Diary card to clear it. Each morning your rival says what they will do. A canvass takes 1 Standing tonight. An attack makes Media Diary cards 12 points riskier.</p>
     {g.hq&&<p>The Electorate Office opens every second evening. Perks work until the count, Advantages work once, and a Booking puts a card in tomorrow’s hand. You earn 10 Power each morning.</p>}
     <p>Cards that change stamina sit out the next turn. </p><p>Early voting opens on Tue 18 April. From then at least one stop each day is a polling place, and on election day all three are. Polling places count in full. Every other stop loses 4% of its swing on the first day of early voting and 4 points more each day after.</p></>}/>}/>
   {error&&<p role="alert">Storage unavailable. This game is in memory only.</p>}
   {current&&<News turn={i+1} stories={stories} pill={wantedName+' +9'} alerts={alerts}/>}
   {reports}
   {officeDue&&!save.review&&!archive&&(peeking?<button type="button" className="ofReturn" onClick={()=>peekAt(false)}>Back to the Office</button>:<OfficeOver><OfficeDesk office={officeDue} wall={wall()} place="Electorate Office" peek={()=>{setView(-1);peekAt(true)}} dispatch={m=>{const next=visit(save,officeDue,m);peekAt(false);if(m.type==='next')reset(next);else record(next)}}/></OfficeOver>)}
   <main className="deskMain">
    <div className="mapColumn">
     <Atlas smooth open={view===-1} projection={result} final={done} stops={current?.[0].map(c=>c.name)} spots={spots} rival={current?.[0].findIndex(atRival)} zones={pp?areasOf(seat)?.areas.map((a,k)=>({...a,name:a.name+(g.fresh?.teams[k]?' · Team':'')+(intent?.kind==='canvass'&&intent.area===k?' · −1 tonight':''),standing:g.standing[k]??0})):undefined} bus={leader&&!done?{from:g.targets.at(-1),next:rivalForecast(g,selected?.every(Boolean)?selected as Pick3:null),turn:g.orders.length}:undefined} voting={i+1>=DAYS?sites.booths:i+1>=earlyVoting?sites.centres:undefined} shared={shared} seat={seat} choose={()=>{locate(-1);zoom(f=>f+1)}} focus={focus} booth={booth} onPin={n=>act.current?.(n)} picked={current?.[0][selection[0]]?.name}/>
    </div>
    {current?<DeskHand ahead={deckView} key="hand" act={act} hand={hand} selected={selection} pins={pins} combo={mask} comboTier={a?.now?.paid.tier??partialPaid?.tier??(a?.pair.name?2:0)} last={last} dealKey={save.review||pending?0:dealNumber} view={view} setView={setView}
     stamina={{total:stamina+Number(save.queued==='extra'),spent:spent+Number(save.queued==='extra'&&!!a),next:a?.next}} undo={undo} play={choose} unplay={unplay} pairs={pairs} gaps={gaps} pin={(k,j)=>{
      snapshot()
      playCue(pins[k]===j?'release':'pin',soundPref())
      pin(old=>old.map((x,m)=>m===k?(x===j?-1:j):x))
     }}
     tools={<button type="button" className="redraw" disabled={save.redraw||!canRedraw} onClick={redraw} title={'Replace '+redrawCount+' cards for '+redrawCost+' Power'+(held?' and clear pins':'')}><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M16 6.500A7 7 0 1 0 17 11M16.500 2.500v4.500H12"/></svg>{save.redraw?<span>Redrawn</span>:<>Redraw<small> · {redrawCost} Power{current.flat().some(c=>c.booked)?', lose booking':''}</small></>}</button>}
     limit={k=>k>0&&current[k].length<3?<RowLimit tracks={g.tracks} row={k} count={current[k].length} last={last} swapped={swap}
      swap={k===1&&canSwap?()=>{snapshot();setTrade(false);setSwap(!swap);select(prior=>prior.map((x,m)=>m===1?0:x))}:undefined}/>:null}
     plan={{lead:!all?(partialPaid?.name?partialPaid.name:n?'Choose '+(3-n)+' More Card'+(n===2?'':'s'):'Choose Your Plan'):over?(spent-stamina)+' Stamina Short':a?.pair.name?a.pair.name:'Mixed Plan',leadNote:!over&&a?.now&&all?comboLine(all,a.now.paid)||undefined:a?.pair.discount&&!over?'−1 stamina':undefined,
      combo:!over&&a?.now&&all&&a.now.paid.tier?{tier:a.now.paid.tier,badges:comboBadges(all,a.now.paid)}:partialTrio&&partialPaid?.tier?{tier:partialPaid.tier,badges:comboBadges(partialTrio,partialPaid)}:undefined,
      star:!!(a?.pair.name||partialPaid?.tier)&&!over,tone:over?'over':all?'ready':undefined,reach:a&&!over?a.power:undefined,cost:a?{spent:spent+extra,of:stamina+extra,
       lines:[...costNotes(a,all!,leaderCard.name).map(signedNote),['Total cost',(spent+extra)+' of '+(stamina+extra)+' stamina']]}:undefined,why:all&&!g.fresh?overlap(all):'',ready:[...new Set(pairs.filter(p=>p.named).map(p=>p.name))],
      short:!a?(n?'One card from each group':'Tap to play. Hold to read'):over?undefined:a.odds<100?a.odds+'% for '+brief(a.swing(true),true)+', else '+brief(a.swing(false),false):brief(a.swing(true),true)+(stake?'':' pts'),
      outcome:!a?'One card from each group':over?'Swap a card to fit your stamina':(a.odds<100?a.odds+'% chance of '+full(a.swing(true),true)+', otherwise '+full(a.swing(false),false):full(a.swing(true),true)+' before events')+(mapOk?inBrief(mapOk.receipts).map(x=>' · '+x).join(''):'')+(courts(picked).length?' · '+courts(picked).join(' · ')+' if it goes well':''),
      fix:over&&swaps?.fix?{label:'Use '+swaps.fix.name+' instead',act:()=>choose(swaps.fix!.k,swaps.fix!.j)}:undefined,
      tomorrow:last?'Final turn':held+' pinned · '+tomorrow.fresh+' fresh next turn',notes:last?[]:tomorrow.notes.length?tomorrow.notes:held?[]:['Hover a card to pin it'],lines,
      more:a&&<>{mapOk&&<><h3>{mapBad?'If It Works':'On the Map'}</h3><Receipts of={mapOk.receipts}/>{mapBad&&<><h3>If It Backfires</h3><Receipts of={mapBad.receipts}/></>}</>}<p>{withIcons([a.covered?'You meet the rival and clear their pressure':'Rival unopposed'+(last?'':' · next pressure −'+a.nextPressure),a.scrutiny?'Low Support adds 8 risk points':'',save.queued==='radio'?'Local radio adds 8 risk points':''].filter(Boolean).join(' · '))}</p></>,
      chips:(queued||canTrade||canPledge||spendable||canFlip||save.use||save.borrow||g.hq?.peek)&&<>
       {save.use&&<span className="chip queued"><span>{item(save.use.id).name}<small>{withIcons(instant(save.use.id)?'Used today':'Spent at End Turn')}</small></span>{!instant(save.use.id)&&<button type="button" aria-label={'Undo '+item(save.use.id).name} onClick={()=>record({...save,use:undefined})}>×</button>}</span>}
       {!!save.borrow&&<span className="chip queued"><span>Borrowed {save.borrow} Stamina<small>{withIcons('−'+save.borrow*5+' Unity, and '+save.borrow+' less stamina tomorrow')}</small></span><button type="button" aria-label="Undo the loan" onClick={()=>record({...save,borrow:undefined})}>×</button></span>}
       {(save.use?.id==='internalPolling'||g.hq?.peek)&&<span className="chip queued look"><span>Likely Tomorrow<small>{all?likely(all):'Choose a plan to see the cards that follow it'}</small></span></span>}
       {canFlip&&<Chip on={flipped} change={on=>{snapshot();setFlip(on)}} label={'Bring '+deckView![1].next[1-Number(flipped)]+' Forward'} detail="Morning Rush lets you choose tomorrow’s first Diary"/>}
       {spendable&&<Chip on={cashed} change={on=>{snapshot();setCash(on)}} label={'Spend Your Team in '+(areaOf(seat,selected![0].name)?.name??'This Area')} detail="+12 reach now. It can’t defend tonight"/>}
       {queued&&<span className={'chip queued'+(queued.reason?' invalid':'')}><span>{queued.name}{save.target?' · '+save.target:''}<small>{queued.reason||('price' in queued&&queued.price?queued.price:queued.cost+' PP')+' when you end the turn'}</small></span><button type="button" aria-label={'Undo '+queued.name} onClick={()=>queue()}>×</button></span>}
       {canTrade&&<Chip on={trade} change={setTrade} label={g.fresh?'Trade the Extra Standing for Support':'Trade Reach for Support'} detail={g.fresh?'+10 Support in its place':'−9 reach, +10 Support'}/>}
       {canPledge&&<Chip on={pledge} change={setPledge} label={'Promise a hearing by '+when(i+3)} detail="+10 Support kept, −10 missed"/>}</>,
      compare:swaps&&<Compare data={swaps} apply={choose}/>,
      end:{label:last?'Count Votes':'End Turn',disabled:!all||over||!!queued?.reason,act:()=>{if(all&&!over&&!queued?.reason)reset({...commit(save,all,held?keep:undefined,canPledge&&pledge,convert,cashed,flipped),review:'turn'})}}}}/>:
     done&&trial&&local?<Night
      campaign={federal?coverageOf({reports:federal.reports,seed:save.seed}):undefined}
      candidateId={nominee&&'candidate:'+nominee}
      leaderId={leader&&leader!=='campaign_manager'?leaderId(leader):undefined}
      readyToPay={!save.review&&!pending} practice={save.practice} deal={save.htv?.deal} result={result} leader={leader&&leader!=='campaign_manager'?leaders[leader].name:undefined} side={side} seat={seat} scenario={scenario} seed={save.seed} names={result.names} primary={local.primary} won={won}
      pair={inFinal(local,side)?[side,local.winner===side?local.runner:local.winner]:[local.winner,local.runner]}
      yours={alp} share={inFinal(local,side)?shareOf(local,side):50+local.margin} standing={g.standing} onCount={setCounting} nation={nation} member={nominee?nominees[nominee].name:undefined} actions={<>
      <button type="button" onClick={()=>void playAgain(slot(leader,nominee,seat,scenario))}>New Campaign</button>
      <button type="button" className="second" onClick={()=>reset({...begin(save.seed,leader,nominee),practice:trial||undefined,revision:save.revision})}>Replay Seed {save.seed}</button></>}>
      <h3>First Preferences</h3>
      <Shares rows={Object.entries(local.primary).sort((x,y)=>y[1]-x[1]).map(([id,v])=>({name:result.names[id],value:v,text:v.toFixed(2)+'%'}))} of={Math.max(...Object.values(local.primary))}/>
      <h3>{mine.name} as Preferences Flow</h3>
      <dl className="flow">{trace.slice(1).filter(t=>trace[0].t[t.ex]>0).map(t=><Fragment key={t.ex}><dt>{result.names[local.codes[t.ex]]} excluded</dt><dd>{t.t[at]<0?'Out':t.t[at].toFixed(2)+'%'}</dd></Fragment>)}</dl>
      </Night>:
     done?<Outcome kicker={seat+' · Saturday 29 April 2028'} title={won?'Seat Retained':'Seat Lost'} line={pair} won={won} actions={<>
      <button type="button" onClick={()=>reset(begin(random(),leader,nominee))}>New Campaign</button>
      <button type="button" className="second" onClick={()=>reset({...begin(save.seed,leader,nominee),practice:trial||undefined,revision:save.revision})}>Replay seed {save.seed}</button></>}>
      <h3>First Preferences</h3>
      <Shares rows={Object.entries(local.primary).sort((x,y)=>y[1]-x[1]).map(([id,v])=>({name:result.names[id],value:v,text:v.toFixed(2)+'%'}))} of={Math.max(...Object.values(local.primary))}/>
      <h3>Labor as Preferences Flow</h3>
      <dl className="flow">{trace.slice(1).filter(t=>trace[0].t[t.ex]>0).map(t=><Fragment key={t.ex}><dt>{result.names[local.codes[t.ex]]} excluded</dt><dd>{t.t[0].toFixed(2)}%</dd></Fragment>)}</dl>
      {earned&&<p role="status">{unlockFailed?'Could not save this unlock.':nominees[nominee].name+' is now available as a candidate in every seat.'}</p>}
      <p className="fine">Playtest results do not grant collection unlocks.</p></Outcome>:<section className="deskOutcome" aria-hidden="true"/>}
   </main>
   <Gallery dialog={gallery}/>
  </div>
 }
 return <div className={'tabletop'+(leader&&current?' liveBoard':'')}>
 <div className="strip">
 <button onClick={back}>‹ Cards</button>
 <b>{done?'Election Night':dates[i]+' 2028 · Turn '+(i+1)+'/'+dates.length}</b>
 <span>Power <b>{g.power}</b></span>
 <span>{seat} · Labor <b>{alp.toFixed(2)}%</b> {done?'final':'estimate'}</span>
 </div>
 {federal&&<HouseBoard {...federal} done={done}/>}
 {error&&<p role="alert">Storage unavailable. This game is in memory only.</p>}
 {reports}
 {leader&&current&&<BoardViews key={i}/>}
 <div className="board" data-venue={selection[0]}>
 <div ref={plans} className="plans" data-motion={leader&&pace?true:undefined}>
 {current&&<>
 <div className="bank"><div><small>Stamina</small> <strong>{stamina-spent}</strong> / {stamina}</div>
 <div className="pips">{Array.from({length:stamina},(_,n)=><i key={n} className={n<stamina-spent?'lit':''}/>)}</div>
 <b>{last?'Final turn':'Next turn '+(a?a.next:'—')}</b></div>
 <div className={leader?"agenda localAgenda morning":"morning"}>
 <b>{briefing(g).headline} {leader&&('· +9 '+(briefing(g).issue?'media':'local'))}</b>
 <button className="redraw" disabled={save.redraw||!canRedraw} onClick={redraw}>{save.redraw?'Redrawn':'Redraw '+(leader?redrawCount+' ':'')+'· '+redrawCost+' power'}</button></div>
 {!leader&&<>  <div className="localEvents">
 {rival&&<div className="rivalNotice"><b>{rival.name} · Pressure −{g.rivalPressure}</b> {rival.hint}</div>}
 {promise&&<div className="due">{promise} · {all?(isForum(all[1])?'Hearing kept +0.09':'Promise broken −0.28'):'Choose a forum or listening session this turn.'}</div>}
 </div>
</>}
 {current.map((row,k)=><div key={k} className={'suit s'+k}>
 <div className="suitname"><svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d={marks[k]}/></svg><small>{['Venue','Diary','Crew'][k]}</small></div>
 {row.map((c,j)=>{
 const selected=selection[k]===j,pinned=pins[k]===j
 const reason=holdBlock(c,i)
 const pair=suggestions.get(c)
 return <div key={c.id} data-fresh={!c.carried&&(!save.redraw||replaceable(c))?true:undefined} className={'handSlot'+(pinned?' pinned':'')+(c.carried?' carried':'')+(pair?' linked':'')}>
 <button data-card={c.id} data-swap={swaps?.options.find(o=>o.id===c.id)?.changes} aria-pressed={selection[k]===j} onClick={()=>choose(k,j)}>
 
 <span className="cardCostRow"><span className="coin" aria-label={price(c)+' stamina'}>{price(c)}</span>
 <span>{atRival(c)?'⚑ Rival':c.tag}</span>
 {selection[k]===j&&<b>✓</b>}</span>
 <b>{k===0?(j+1)+' · ':''}{c.name}</b><span className="hint">{c.text}</span>
 {pair&&(!selected||all)&&<span className="linkHint">★ {all&&selected?'':'Possible · '}{pair.name} +{selected&&convert?'10 Support':pair.boost}{pair.discount?' / −1 cost':''}</span>}
 <strong className="reach">{c.reach} reach{price(c)<c.cost?' · −1 cost':''}</strong>
 {c.next!==0&&!last&&<span className={c.next>0?'positive':'negative'}>{c.next>0?'+':''}{c.next} next turn</span>}
 </button>
 {leader&&(!last||c.carried)&&(reason||selected?
 <span className="pinState">{c.swap?'Swapped in':c.carried?'Kept · use now':selected?'Playing':reason}</span>:
 <button className="holdButton" aria-label={(pinned?'Release ':'Keep ')+c.name} aria-pressed={pinned}
 onClick={()=>{
  snapshot()
  playCue(pinned?'release':'pin',soundPref())
  pin(old=>old.map((x,n)=>n===k?(x===j?-1:j):x))
 }}>
 {pinned?'Keeping':'Keep'}</button>)}
 </div>})}</div>)}
 <div className={'resolve'+(over?' over':'')} aria-live="polite">
 <div>{leader&&!last&&<div className="pinCount">{held} kept · {tomorrow.fresh} new next turn</div>}<b>{summary}{swaps?.fix&&' · Try '+swaps.fix.name+' for '+swaps.fix.from}</b><div>{a&&!over?(stake?(a.odds<100?a.odds+'% for '+full(a.swing(true),true)+' / risk '+full(a.swing(false),false):full(a.swing(true),true))+' before events':(a.odds<100?a.odds+'% for '+pts(a.swing(true))+' / risk '+pts(a.swing(false)):pts(a.swing(true)))+' pts before events'): 'Unused stamina expires each turn.'}</div></div>
 <button disabled={!all||over} onClick={()=>{if(all&&!over)reset({...commit(save,all,held?keep:undefined),review:leader?'turn':undefined})}}>{last?'Count Votes':'End Turn'} →</button>
 {swaps&&<Compare data={swaps} apply={choose}/>}
 </div></>}
 {done&&<div className="outcome"><small>{seat} · 29 April 2028</small><h1>{won?'Seat Retained':'Seat Lost'}</h1>
 <h2>{pair}</h2>
 {trial&&done&&<p>Playtest results do not grant collection unlocks.</p>}
 {earned&&<p role="status">{unlockFailed?'Could not save this unlock.':nominees[nominee].name+' is now available as a candidate in every seat.'}</p>}
 <h3>First Preferences</h3>{local&&result?Object.entries(local.primary).sort((a,b)=>b[1]-a[1]).map(([id,v])=><div key={id}>{result.names[id]} · {v.toFixed(2)}%</div>):trace[0].t.slice(0,5).map((n,j)=><div key={j}>{parties[j]} · {n.toFixed(2)}%</div>)}
 <h3>Preference Count</h3>{trace.slice(1).filter(t=>trace[0].t[t.ex]>0).map(t=><p key={t.ex}>{local&&result?result.names[local.codes[t.ex]]:parties[t.ex]} excluded · Labor {t.t[0].toFixed(2)}%</p>)}
 <button onClick={()=>reset(begin(random(),leader,nominee))}>New Campaign</button>
 <button onClick={()=>reset({...begin(save.seed,leader,nominee),practice:trial||undefined,revision:save.revision})}>Replay seed {save.seed}</button></div>}
 </div>
 <div className="intel">
 <div className="boardNotes">
 <div className="hero"><img src={nominee?'../'+nominees[nominee].art.src:imageOf('Ali France')} alt=""/><div><small>ALP · Defend {seat}</small><h2>{nominee?nominees[nominee].name:'Ali France'}</h2>{leader?scenarios[scenario].title:'Local Campaign'} · Fictional 2028</div></div>
 {nominee&&<details className="localRole"><summary>Candidate · {localTraits[nominee][0]} / {localTraits[nominee][2]}</summary>
 <p>{localTraits[nominee][1]} {localTraits[nominee][3]}</p>
 {nominee!==leader&&nominee in leaders&&<p>Inactive leadership traits · {leaders[nominee as Leader].strength} / {leaders[nominee as Leader].liability}. Only the selected party leader supplies these effects.</p>}
 {nominee===leader&&<p>You hold both roles. Your local and leadership traits are active.</p>}</details>}
 {leader&&<details className="activeLeader"><summary><img src={'../'+leaders[leader].art.src} alt="" style={{objectPosition:leaders[leader].art.pos}}/><span>Party Leader<br/><b>{leaders[leader].name}</b></span></summary>
 <p>{leaders[leader].strength} · {effects[leader][0]}</p>
 <p>{leaders[leader].liability} · {effects[leader][1]}</p></details>}
 {g.log.length>0&&<div className="report"><div className="reportHead"><small>Last Turn</small>
 {leader&&history.length>0&&<span className="journalActions">
  <button type="button" onClick={()=>setArchive({turn:history.length,kind:'turn'})}>View dispatch</button>
  {history.at(-1)?.response&&<button type="button" onClick={()=>setArchive({turn:history.length,kind:'press'})}>Press outcome</button>}
 </span>}</div>
 <div>{g.log.at(-1)}</div>
 {journal.filter(m=>m.startsWith(dates[i-1]+' ·')).map(m=><div key={m}>{m}</div>)}</div>}
 <details><summary>Rules & Combinations</summary><p>Win over 50% after preferences. Stamina resets to 10 plus last turn’s effects, capped at 7–15. Redraw once per turn for {redrawCost} political power. Some press replies earn more power.</p>
 {leader&&<p>Pressure grows by 4 after an unanswered stop, up to 12. Challenge at the rival stop with a non-rest diary to clear it next turn. Keep one unused card per row for free. Each replaces one new draw. Use it next turn or lose it. Redrawing protects carried cards and the rival location but clears new pins. A rival visiting a kept venue adds contest risk without changing its cost or combos.</p>}
 {leader&&<p>Two local or two media diary cards in a row give the rival a 70% chance to target that approach next turn. Redrawing keeps their tactic. Reach affects the swing before risk and early voting.</p>}
 <p>Match local or media tags across diary and crew for a boost. Three matching local or media cards also save 1 stamina. Rival + forum + volunteers gives the strongest boost. Contests and media can backfire. Media crews reduce risk.</p>
 {leader&&<p>Special pairs replace the usual combo. Try Station + Station Greetings, Town Hall + a hearing, TV Studio + TV Debate, Office + Reply to Residents, or Photo Opportunity + Camera Operator. Each saves 1 stamina and adds 9–11 reach.</p>}
 <p>Repeating a diary card loses impact. Cards that change stamina sit out the next turn. Early voting cuts the final {leader?4:2} swings by 40%. Map locations use AEC booth names. Campaign settings and effects are fictional.</p></details>
 <details className="campaignJournal"><summary>Campaign Journal ({history.length}) · Seed {save.seed}</summary>
 {leader?history.slice().reverse().map((entry,rev)=>{
  const n=history.length-1-rev
  const v=classifyTurn(entry)
  const net=turnTotal(entry)
  const story=turnStory(entry,seat,nominee,leader)
  return <div key={n} className="journalEntry">
   <div className="journalTop">
    <b>Turn {n+1} · {entry.date}</b>
    <span className={`verdictPill pill-${v.tier}`}>{v.label}</span>
   </div>
   <div className="journalHeadline">{story.headline}</div>
   <div className="journalSummary">{entry.cards.map(c=>c.name).join(' · ')} · <b>{pts(net)} pts</b></div>
   {journal.filter(j=>j.startsWith(dates[n]+' ·')).map(j=><div key={j} className="journalNote">{j}</div>)}
   <div className="journalActions">
    <button type="button" onClick={()=>setArchive({turn:n+1,kind:'turn'})}>Open dispatch</button>
    {entry.response&&<button type="button" onClick={()=>setArchive({turn:n+1,kind:'press'})}>Open press report</button>}
   </div>
  </div>
 }):g.log.map((m,n)=><div key={n}><p>{m}</p>{journal.filter(j=>j.startsWith(dates[n]+' ·')).map(j=><p key={j}>{j}</p>)}</div>)}
 </details>
 </div>
 <div className="mapColumn">
 {leader&&current&&<>  <div className="localEvents">
 {rival&&<div className="rivalNotice"><b>{rival.name} · Pressure −{g.rivalPressure}</b> {rival.hint}</div>}
 {promise&&<div className="due">{promise} · {all?(isForum(all[1])?'Hearing kept +0.09':'Promise broken −0.28'):'Choose a forum or listening session this turn.'}</div>}
 </div>
</>}
 <Atlas projection={result} final={done} stops={current?.[0].map(c=>c.name)} seat={seat} choose={()=>{locate(-1);zoom(f=>f+1)}} focus={focus} booth={booth} onPin={n=>{
  const j=current?.[0].findIndex(c=>c.name===results(seat).b[n][5])??-1
  if(j>=0&&!leader)choose(0,j)
  else {inspect(j);locate(n)}
 }}/>
 {leader&&current&&inspected>=0&&<div className="inspection"><b>{current[0][inspected].name}</b>
 <button onClick={()=>choose(0,inspected)}>{pins[0]===inspected?'Release pin & use':'Use this stop'}</button></div>}
 </div>
 </div></div></div>
}

/** TEMPORARY dev tool. Remove before release (see ROADMAP). */
function DevSkip({day,go}:{day:number,go:(day:number)=>void}){
 const [to,setTo]=useState(Math.min(DAYS+1,Math.max(day+1,9)))
 return <details className="rules devSkip"><summary>Dev: skip ahead</summary>
  <p>Plays the cheapest plan each turn. Takes the first answer to press questions and an open ticket on day 8, unless you stop at day 9 to see the deal sheet.</p>
  <label>Go to <select value={to} onChange={e=>setTo(+e.target.value)} style={{minHeight:44,fontSize:15}}>
   {Array.from({length:DAYS+1-day},(_,k)=>day+1+k).map(n=><option key={n} value={n}>{n>DAYS?'Election Night':n===9?'Day 9 (how-to-vote deals)':'Day '+n}</option>)}</select></label>
  <button type="button" className="menuRow" onClick={()=>go(to)}>Skip</button></details>
}
