import {profiles,profileIds,type NewLeader} from './leaderProfiles.ts'
import {daily,DAYS,lateFrom} from './days.ts'
import {voteDay,voteScale} from './voting.ts'
import type {Sites} from './places.ts'
import {localHand,localChoices,type Action,type PlanFlags} from './localDecisions.ts'
import {commitDecision,officePost,treasury,openTurn,spendRedraw,spendDeal} from './politicalPower.ts'
import {DEAL_DAY,dealOf,followFrom,honours,type Htv} from './preferences.ts'
import {crewName,sideOf} from './sides.ts'
import {effectWords,memberEffect,type Bad,type Good} from './memberEffects.ts'
import {CARD_COOLDOWN,RIVAL_COOLDOWN,groups,cardGroups,clampStanding,dealGroups,decisionGroups,eventGroups,eventGroupShift,groupIndex,type GroupId,type Shift} from './groups.ts'
import {officeDecision} from './dilemmas.ts'
import {hearing,previewEffects,type EffectReport} from './campaignEffects.ts'
import {attributes,depleted,handSlots} from './attributes.ts'
import {adaptedTraits,style} from './vault.ts'
import {localEffect,localTraits,nominees,type Nominee} from './nominees.ts'
import {tactic,impact} from './rival.ts'
import {applySwap,dealtId,atRival,checkKeeps,combinations,type Hand,spareStop,type Keep,type Carry,combo,deal,isForum,nextStamina,type Pick3,type Card} from './hand.ts'
import {initial,briefing,pts,roll,shuffled,type Run} from './trail.ts'
import {areaOf,areasOf,sizeReach} from './areas.ts'
import {afterTurn,type Decision} from './events.ts'
import {calendar,leaders,type Leader} from './calendar.ts'
import {begin as stakeBegin,morning as stakeMorning,campaign as stakeCampaign,shiftTo,relean,nudge,type Lean,type Morning,type Applied,type Stake} from './stakes.ts'

import {campaignOffice,officeOpen,type Action as OfficeAction} from './office.ts'
import {newDeck} from './deck.ts'
import {candidateEffect,candidateNamed,candidateWords,ownCandidate} from './candidateTraits.ts'
import {named,pairOf,personal,traitsFor,type Scene} from './leaderTraits.ts'
import {courted} from './everyday.ts'
import {closeDeck,deckHand,dusk,has,lv,newHQ,officeChanges,officeHand,officeReceipts,officeTerms,stateOf,banksStory,deepens,guarded,spoiled,plainCard,startDay,tomorrowFor,visitOffice,visitsBy,type HQ,type Use} from './officeEffects.ts'
import {comboEffects,newState,numbers,intentOf,settle,terms,type NewState,type Receipt} from './newRules.ts'

type Order={/** Morning Rush: bring tomorrow's second Diary card forward. */flip?:true,use?:Use,borrow?:number,peek?:true,cash?:true,swap?:true,convert?:boolean,target?:string,decision?:Action,pledge?:boolean,keep?:Keep,ids:string[],redraw:boolean,reply?:Decision}
export type CardSave={/** C3: play from a finite deck. Needs the office. */deck?:true,/** HQ2: one list of actions for each office visit. Needs the new rules. */office?:OfficeAction[][],use?:Use,borrow?:number,peek?:true,/** The beta’s default rules. Unset plays the old beta rules, and the standard game. */rules?:'new',practice?:true,htv?:Htv,target?:string,queued?:Action,experiment?:true,version:3,review?:'turn'|'press',nominee?:Nominee,leader?:Leader,revision?:1,seed:number,orders:Order[],redraw:boolean}
export function begin(seed:number,leader?:Leader,nominee?:Nominee):CardSave{return {version:3,nominee,leader,revision:1,seed,orders:[],redraw:false}}
export function assess(g:Run&{standing?:number[],sites?:Sites,postal?:boolean,tracks?:ReturnType<typeof attributes>,experiment?:true,rivalPressure?:number,nominee?:Nominee,revision?:1,leader?:Leader,fresh?:NewState,hq?:HQ},cards:Pick3,previous:Card[],action?:Action,convert=false,cash=false){
 const [v,d,c]=cards
 const {issue,target}=briefing(g)
 const matched=(issue===0?'local':'media')===d.tag||(action==='release'&&d.tag!=='rest')
 const repeat=d.id===previous[1]?.id
 const covered=(v.name===target&&d.tag!=='rest')||action==='shadow'
 const knock=action==='doorknock'&&!g.orders.some(o=>o.venue===v.name)?8:0
 const pair:ReturnType<typeof combo>=combo(cards)
 const intent=g.fresh?intentOf({...g,...g.fresh},target):undefined,now=g.fresh&&intent?terms({...g,...g.fresh},cards,{covered,issue:issue===0?'local':'media',turn:g.orders.length+1,area:areaOf(g.sites?.seat,v.name),intent:calm(g,intent)},{cash}):undefined
 if(now)Object.assign(pair,{name:now.paid.name,boost:now.paid.boost,discount:now.paid.discount})
 if(convert){
  if(!g.experiment||pair.name!=='Packed Hall')throw Error('Unavailable combo conversion')
  if(!now)pair.boost=0
 }
 const risk=(action==='radio'?8:0)+((atRival(v)&&!now?.shielded||v.tag==='contest')?29:0)+(d.tag==='media'?21:0)+(now?.risk??0)
 const area=g.experiment?areaOf(g.sites?.seat,v.name):undefined
 // The beta gives every leader a pair of their own. Their candidate card is a separate pair, so both can be at work.
 const scene={v,d,c,repeat,area,turn:g.orders.length+1,issue:matched,held:area?g.standing?.[area.index]??0:0,unity:g.tracks?.unity}
 const trait=g.experiment&&personal(g.leader)?ownEffect(g.leader!,scene):leaderEffect(g.leader,cards,repeat,!!g.experiment&&g.leader===g.nominee)
 const local:{reach:number,odds:number,discount?:number,sup?:number,uni?:number,pp?:number,stand?:number,rival?:number,shield?:number,freeTravel?:boolean,note:string,on?:string[]}=g.experiment&&ownCandidate(g.nominee)?ownLocal(g.nominee!,scene):localEffect(g.nominee,cards,repeat,!!g.experiment&&!!g.tracks&&g.tracks.support<=30,area)
 const totalShield=(trait.shield??0)+(local.shield??0),totalDiscount=trait.discount+(local.discount??0)
 const hq=g.hq&&now?officeTerms(g.hq,cards,g.orders.length+1,{off:totalDiscount,held:g.standing?.[areaOf(g.sites?.seat,v.name)?.index??-1]??0,others:(areasOf(g.sites?.seat??'')?.areas??[]).flatMap((z,k)=>k===areaOf(g.sites?.seat,v.name)?.index?[]:[[z.name,g.standing?.[k]??0] as const]),far:(z=>!!z&&!z.near)(areaOf(g.sites?.seat,v.name)),unity:g.tracks?.unity??0,place:areaOf(g.sites?.seat,v.name)?.name}):undefined
 const scrutiny=g.experiment&&g.tracks&&g.tracks.support<=30&&d.tag==='media'&&c.tag!=='media'&&!now?.calm&&!(totalShield>0)&&!hq?.waiveScrutiny?8:0
 const baseRisk=now?.briefing?Math.floor((risk+scrutiny)/2):risk+scrutiny
 const chance=risk?Math.min(95,100-baseRisk+local.odds+trait.odds+((now?now.steady&&!c.meeting:c.tag==='media')?15:0)+(action==='standby'?15:0)):100,odds=Math.min(100,chance+(hq?risk?hq.odds:Math.min(0,hq.odds):0))
 const opponent=g.leader&&!now?tactic(g):null
 const adjustment=opponent?impact(opponent.index,cards):0
 const reaction=opponent?opponent.name+' '+(adjustment>=0?'+':'')+adjustment+' reach':''
 const travel=area&&!area.near&&!(c.id==='drivers'&&!c.meeting)&&(now?.travels??true)&&!hq?.freeTravel&&!trait.freeTravel&&!local.freeTravel?1:0
 const size=area?sizeReach[area.size]:0
 // M4: standing in the area adds 2 reach a step, or 3 at a polling place once voting opens.
 const held=area&&g.standing?g.standing[area.index]??0:0
 const standing=held*(v.poll?3:2)
 const onIssue=matched||!!trait.onIssue,repeatPenalty=repeat&&!trait.noRepeat&&!hq?.waiveRepeat?9:0
 const power=local.reach+adjustment+trait.reach+v.reach+d.reach+c.reach+pair.boost+(onIssue?9:0)-repeatPenalty+knock+size+standing+(now?.extra??0)+(hq?.reach??0)
 const riskCost=Math.max(10,(now?now.cost:g.revision?46:31)-totalShield)
 const rivalPressure=g.leader?g.rivalPressure??0:0
 const mobilised=g.experiment&&c.id==='blitz'&&!c.meeting
 const after=hq?.hush?Math.floor(rivalPressure/2):rivalPressure,baseNext=g.leader&&!covered&&!now?.clears?(mobilised?after:Math.min(12,after+4)):0,nextPressure=Math.max(0,Math.min(12,baseNext+(trait.rival??0)+(local.rival??0)))
 const pressure=rivalPressure+(covered?32:40)+(g.revision?2:0)+(g.nominee?1:0)-(now?numbers.ease:0)
 const turn=g.orders.length+1,scale=g.leader?Math.min(1,voteScale(turn,v.poll||hq?.full)+(g.postal?.1:0)+(turn<=14?(trait.early??0)/100:0)+(turn<=14?(hq?.earlyBonus??0):0)):turn>8?.6:1
 const early=scale<1
 const echoScale=g.hq&&lv(g.hq,'messiah')>=3?.5:.25
 const lands=(success:boolean)=>Math.round((power+(success?hq?.wins??0:0)-pressure-(success?0:riskCost))*scale*(g.leader?.6:1)),swing=(success:boolean)=>!success&&hq?.shield?Math.max(0,lands(false)):success&&hq&&(hq.echo.length||hq.viral)?lands(true)+Math.max(0,Math.round(lands(true)*((hq.messiah?echoScale*hq.echo.length:.5*hq.echo.length)+(hq.viral?.5:0)))):lands(success)
 return {...(now?{intent,now}:{}),...(hq?{hq}:{}),area:area?{name:area.name,size:area.size,near:area.near,outside:area.outside,index:area.index}:undefined,held,standing,size,travel,knock,shadow:action==='shadow',release:action==='release',convert,scrutiny,tacticName:opponent?.name,adjustment,power,pressure,rivalPressure,nextPressure,riskCost,early,scale,local,reaction,trait,pair,odds,covered,matched:onIssue,repeat:repeat&&!trait.noRepeat&&!hq?.waiveRepeat,cost:Math.max(0,cards.reduce((n,x)=>n+x.cost,0)-pair.discount+travel-totalDiscount-(hq?.discount??0)-(action==='extra'?1:0)),next:Math.min(15,nextStamina(cards)+(now?.next??0)+(hq?.next??0)),swing}
}
export type TurnResult={
 /** New rules only: what changed on the map, and why. */
 receipts?:Receipt[],
 standing?:Standing,effects?:EffectReport,morning?:Morning,applied?:Applied,groups?:{day:number,id:GroupId,change:number,why:string}[],
 cards:Pick3,assessment:Omit<ReturnType<typeof assess>,'swing'>,success:boolean,delta:number,
 start:number,finish:number,stamina:number,date:string,commitment:string,response?:ReturnType<typeof afterTurn>['response']
}
// `lean` switches on the B2 stakes (beta local campaigns): the seat's share with no campaign and its primary-to-share slope.
// `later` is the same table once the day-8 preference deals are in (H3); it takes over from day 9.
// `worth`: each voter group's worth in share points per step of standing in this seat (H2).
type Playing=Run&{tracks:ReturnType<typeof attributes>,experiment?:true,postal:boolean,standing:number[],built:boolean[],lastArea:number,standingLog:Standing[],sites?:Sites,rivalPressure:number,diaryTags:string[],groups:number[],groupLast:number[],rivalCourted:number,groupLog:{day:number,id:GroupId,change:number,why:string}[],nominee?:Nominee,leader?:Leader,revision?:1,fresh?:NewState,hq?:HQ}
export function play(save:CardSave,sites:Sites,lean?:Lean,later?:Lean,worth?:number[]){
 const history:TurnResult[]=[]
 const {seed,orders}=save
 if(save.leader!==undefined&&!Object.hasOwn(leaders,save.leader))throw Error('Unknown leader')
 if(save.nominee!==undefined&&(!save.leader||!Object.hasOwn(nominees,save.nominee)))throw Error('Unknown nominee')
 const dates=calendar(save)
 if((save.revision!==undefined&&save.revision!==1)||save.version!==3||!Number.isInteger(seed)||seed<0||seed>4294967295||!Array.isArray(orders)||orders.length>dates.length||typeof save.redraw!=='boolean')throw Error('Invalid save')
 if(save.rules!==undefined&&(save.rules!=='new'||!save.experiment||!save.leader))throw Error('Invalid rules')
 if(save.office!==undefined&&(save.rules!=='new'||!Array.isArray(save.office)))throw Error('Invalid office')
 if(save.deck!==undefined&&(save.deck!==true||!save.office))throw Error('Invalid deck')
 const pp=save.experiment?treasury('candidate',seed,!!save.office):undefined
 const g={...initial(seed),tracks:attributes('local'),experiment:save.experiment,postal:false,standing:[] as number[],built:[] as boolean[],lastArea:-1,standingLog:[] as Standing[],sites:save.leader?sites:undefined,rivalPressure:0,diaryTags:[] as string[],groups:[0,0,0,0,0,0],groupLast:[-9,-9,-9,-9,-9,-9],rivalCourted:-9,groupLog:[] as {day:number,id:GroupId,change:number,why:string}[],nominee:save.nominee,leader:save.leader,revision:save.revision,...(save.rules==='new'?{fresh:{...newState(),...(save.deck?{decks:true as const}:{})}}:{}),...(save.office?{hq:{...newHQ(campaignOffice(seed,'candidate')),...(save.deck?{deck:newDeck(seed,[...named(save.leader??''),...candidateNamed(save.nominee)])}:{})}}:{})} as Playing,journal:string[]=[]
 if(pp)g.power=pp.balance
 let due=0
 const st:Stake|undefined=lean&&pp&&save.leader?stakeBegin(lean):undefined
 let today:Morning|undefined
 // H2: move voter-group standings; each step is worth `worth` share points, through the stakes like any other gain.
 function shiftGroups(shift:Shift,why:string,day:number){
  if(!st||!worth)return 0
  let total=0
  for(const [id,v] of Object.entries(shift) as [GroupId,number][]){
   const k=groupIndex[id],was=g.groups[k],now=clampStanding(was+v),change=now-was
   if(!change)continue
   g.groups[k]=now
   const moved=nudge(st,change*worth[k])
   g.shift+=moved;total+=moved
   g.groupLog.push({day,id,change,why})
  }
  return total
 }
 // H3: the evening of day 8. Pay for the deal, then count with the new cards from day 9.
 function dealDay(){
  if(!save.htv)return
  if(!st||!pp||!dealOf(save.htv.deal,save.htv.who)||!honours(save.htv.deal,save.htv.o,save.htv.who))throw Error('Invalid preference deal')
  // The booth roster is set by tonight's standing (H4).
  if((save.htv.follow??0)!==followFrom(g.standing,areasOf(sites.seat??'')?.areas.length??0))throw Error('Invalid booth coverage')
  const d=dealOf(save.htv.deal,save.htv.who)!
  if(d.cost)spendDeal(pp,DEAL_DAY+1,d.cost)
  if(d.unity)g.tracks=attributes('local',g.tracks.unity+d.unity,g.tracks.support)
  if(later)relean(st,later)
  if(d.primary){const was=g.shift;g.shift+=Math.round(d.primary*100);shiftTo(st,st.p+(g.shift-was)/100)}
  shiftGroups(dealGroups[save.htv.deal]??{},'deal',DEAL_DAY+1)
  if(pp)g.power=pp.balance
 }
 let open=false
 let promise='',pending:ReturnType<typeof afterTurn>['pending'],lastFollowUp:string|undefined
 let carry:Carry=[]
 let previous:Card[]=[],stamina=10,base=10
 const crew=pp?crewName[sideOf(sites.seat)]:undefined
 function hand(redraw:boolean,look=false){
  if(typeof redraw!=='boolean'||pending||g.orders.length>=dates.length)throw Error('Hand unavailable')
  if(redraw&&!look){
   if(pp){
    spendRedraw(pp,g.orders.length+1)
    g.power=pp.balance
   }else{
    if(g.power<1)throw Error('No political power')
    g.power--
   }
  }
  const owed=!!promise||due===g.orders.length+1,low=!!pp&&depleted(g.tracks.support),decked=g.hq?.deck?deckHand(g.hq,{seed,turn:g.orders.length+1,stamina:base,slots:handSlots(g.tracks),vote:voteDay(seed,g.orders.length+1,sites)!,rival:briefing(g).target,names:sites,carry,due:owed,low,redraw}):undefined
  const drawn=decked??deal(seed,g.orders.length,sites,briefing(g).target,base,previous,!!promise||due===g.orders.length+1,Number(redraw),dates.length,carry,save.leader==='anthony_albanese'&&!save.experiment,!!pp&&depleted(g.tracks.support),handSlots(pp?g.tracks:undefined),save.leader?voteDay(seed,g.orders.length+1,sites):undefined)
  const target=orders[g.orders.length-1]?.target
  if(target&&!drawn[0].some(c=>c.name===target)){
   const index=daily?spareStop(drawn[0],!!(sites.centres?.includes(target)||sites.booths?.includes(target))):drawn[0].findIndex(c=>c.id!=='rival'&&!c.carried)
   drawn[0][index]={...drawn[0][index],name:target}
  }
  const h=g.hq&&!decked?officeHand(drawn,g.hq,{seed,turn:g.orders.length+1,previous,due:!!promise||due===g.orders.length+1,low:!!pp&&depleted(g.tracks.support),redraw}):undefined
  if(h){drawn[1]=h[1];drawn[2]=h[2]}
  if(crew)drawn[2]=drawn[2].map(c=>c.id==='union'?{...c,name:crew}:c)
  if(pp)nearStop(drawn[0],sites,seed,g.orders.length,redraw,target,briefing(g).target)
  return drawn
 }
 /** Read today's office choices before the hand is dealt, because some of them change it. */
 function morningOffice({use,borrow,peek}:{use?:Use,borrow?:number,peek?:true},redraw:boolean){
  // Stamina bought today never reshuffles the hand already dealt.
  base=stamina
  const h=g.hq,turn=g.orders.length+1
  if(!h){if(use||borrow||peek)throw Error('No office');return}
  h.use=undefined;h.issue=briefing(g).issue===0?'local':'media'
  stamina+=startDay(h,{use,borrow,peek},{turn,tracks:g.tracks,due:!!promise||due===turn,purse:pp?.balance??0,look:()=>hand(redraw,true)})
 }
 // Travel and traits can put every plan over budget. Keep the day's original
 // stamina if any complete plan is affordable, otherwise cover the cheapest one.
 function enough(dealt:Hand){
  if(!pp)return
  let cheapest=Infinity
  for(const plan of combinations(dealt)){
   const cost=assess(g,plan,previous).cost
   if(cost<=stamina)return
   cheapest=Math.min(cheapest,cost)
  }
  if(Number.isFinite(cheapest))stamina=cheapest
 }
 /** Your share at the start and after each day, for the office graph. */
 const trend:number[]=[]
 for(const order of orders){
  if(st)trend.push(st.s)
  if(!Array.isArray(order.ids)||order.ids.length!==3)throw Error('Invalid selection')
  if(order.swap!==undefined&&!pp)throw Error('Hearing swap unavailable')
  if(st&&g.orders.length===DEAL_DAY&&g.hq)dealDay()
  morningOffice(order,order.redraw)
  const drawn=hand(order.redraw)
  if(g.hq&&!st)g.hq.behind=false
  enough(drawn)
  const raw=applySwap(drawn,order.swap)
  const slots=raw.map((row,k)=>row.findIndex(c=>dealtId(c)===order.ids[k]))
  const {hand:dealt,offers}=localHand(raw,g.tracks,g.orders.length+1,seed,previous,slots,order.decision)
  const cards=dealt.map((row,i)=>{
   const card=row.find(x=>dealtId(x)===order.ids[i])
   if(!card)throw Error('Card was not dealt')
   return card
  }) as Pick3
  const [v,d,c]=cards,i=g.orders.length
  let dawn:Morning|undefined
  if(i===DEAL_DAY&&!(st&&g.hq))dealDay()
  if(st){dawn=stakeMorning(st,seed,i);g.shift+=(dawn as Morning&{shift:number}).shift;if(g.hq)g.hq.behind=st.s<50}
  if(!save.leader&&order.keep!==undefined)throw Error('Invalid keep')
  carry=checkKeeps(raw,cards,order.keep,i).map(x=>x&&g.hq?{...x,card:plainCard(x.card)}:x)
  if(order.target!==undefined&&order.decision!=='organisers')throw Error('Unexpected visit target')
  if(order.decision!==undefined){
   if(!pp)throw Error('Decision unavailable')
   if(g.hq&&!officeDecision(order.decision))throw Error('Decision unavailable')
   const targets=order.decision==='organisers'?organiserSites(g,cards,carry[0]?.card.name):[]
   if(order.decision==='organisers'&&(!order.target||!targets.includes(order.target)))throw Error('Invalid visit target')
   const choice=offers.find(o=>o.id===order.decision)??localChoices(pp,g.tracks,i+1,g.rivalPressure,d,v.name===briefing(g).target,targets.length>0,planFlags(g,cards,previous,'')).find(x=>x.id===order.decision)
   if(!choice||choice.reason)throw Error('Invalid decision')
   commitDecision(pp,{office:'candidate',id:choice.id,cost:choice.cost,turn:i+1})
   g.power=pp.balance
   if(choice.id==='postal')g.postal=true
   journal.push(dates[i]+' · '+choice.name+' · '+('price' in choice?choice.price:choice.cost+' PP')+(order.target?' · '+order.target+' tomorrow':''))
  }
  if(d.swap)journal.push(dates[i]+' · Pinned Diary card swapped for a Listening Session')
  if(c.relief)journal.push(dates[i]+' · Emergency Crew discount · −'+c.relief+' stamina')
  if(order.convert&&(!due||g.tracks.support>=90))throw Error('No outstanding hearing benefit')
  const a=assess(g,cards,previous,order.decision,order.convert,!!order.cash)
  if(order.cash&&!a.now?.cash)throw Error('No team to spend here')
  if(a.cost>stamina)throw Error('Over budget')
  const success=roll(seed,'card-risk',i)*100<a.odds
  const comboFx=a.now?comboEffects(cards,a.now.paid):undefined
  if(a.hq?.calm&&success)a.nextPressure=Math.max(0,a.nextPressure-4*a.hq.calm)
  if(comboFx?.calm&&success)a.nextPressure=Math.max(0,a.nextPressure-comboFx.calm)
  if(order.decision==='radio'&&success)a.nextPressure=Math.max(0,a.nextPressure-4)
  const {swing,...assessment}=a
  let delta=swing(success),applied:Applied|undefined
  if(st){applied=stakeCampaign(st,delta,success);delta=applied.shift}
  const start=g.shift,commitment=promise
  const plan={venue:v.name,action:isForum(d)?0:d.tag==='media'?1:2,team:c.tag==='local'?0:1,reply:order.reply}
  const map=g.fresh&&a.now&&a.intent?settle({...g,...g.fresh},cards,{covered:a.covered,turn:i+1,intent:calm(g,a.intent),...a.now},success,{convert:order.convert,deep:deepens(g.hq)}):undefined
  if(map&&g.fresh){
   g.standing=map.standing;g.built=map.built;g.lastArea=map.lastArea;g.standingLog.push(map.change)
   g.fresh={...(g.fresh.decks?{decks:true}:{}),teams:map.teams,planted:map.planted,lostIn:map.lostIn,story:map.story,kept:g.fresh.kept-map.used,intents:[...g.fresh.intents,a.intent!.kind]}
  }else if(pp&&sites.seat)g.standingLog.push(stand(g,sites.seat,v.name,briefing(g).target,a.covered,success))
  const teflonStand=g.hq&&a.hq?.teflon&&!success&&lv(g.hq,'teflonDon')>=3?1:0
  const dStand=(a.trait.stand&&((success||a.trait.stand<0))?a.trait.stand:0)+(a.local.stand&&((success||a.local.stand<0))?a.local.stand:0)+(success&&a.hq?.extraStanding?a.hq.extraStanding:0)+teflonStand
  if(dStand&&sites.seat&&a.area&&g.standing){
   const was=g.standing[a.area.index]??0,nowStand=Math.max(-3,Math.min(3,was+dStand))
   if(nowStand!==was){
    g.standing[a.area.index]=nowStand
    const name=teflonStand?'Teflon Don':a.hq?.extraStanding&&success?'Office':leaders[g.leader!].name,msg=(nowStand>was?'+':'')+(nowStand-was)+' Standing in '+a.area.name
    if(map)map.receipts.push({mark:nowStand>was?'gain':'loss',source:name,text:msg})
    else journal.push(dates[i]+' · '+name+' · '+msg)
   }
  }
  if(success&&a.hq?.echoStanding&&sites.seat&&g.standing){
   const areas=areasOf(sites.seat)?.areas??[]
   let left=a.hq.echoStanding
   for(let k=0;k<areas.length&&left>0;k++)if(k!==a.area?.index&&(g.standing[k]??0)>0&&(g.standing[k]??0)<3){
    g.standing[k]++
    left--
   }
  }
  const h=g.hq,spare=stamina-a.cost,story=h&&map&&banksStory(h,d,success,i+1)
  if(map&&h)map.receipts.push(...officeReceipts(h,cards,officeCtx(g,a,hearingKept(due,d,i+1)),a.hq!,success,spare,swing(false)>lossOf(a)))
  if(story&&g.fresh)g.fresh.story=i+2
  g.targets.push(briefing(g).target)
  g.rivalPressure=a.nextPressure
  g.diaryTags.push(d.tag)
  g.orders.push(plan)
  g.shift+=delta
  if(st&&worth){
   // Decisions that court a group, then a tagged Diary or Crew card on a good day (once per group every three days).
   if(order.decision&&decisionGroups[order.decision])shiftGroups(decisionGroups[order.decision],'decision',i+1)
   if(success)for(const id of [...[d,c].map(z=>cardGroups[z.id]),...(h?courted(cards,stateOf(h)) as GroupId[]:[])]){if(id&&i-g.groupLast[groupIndex[id]]>=CARD_COOLDOWN){g.groupLast[groupIndex[id]]=i;shiftGroups({[id]:1},'card',i+1)}}
   // An unopposed rival courts the group worth most to you here, at most every other day.
   if(!a.covered&&i-g.rivalCourted>=RIVAL_COOLDOWN){
    let best=-1;for(let k=0;k<worth.length;k++)if(g.groups[k]>-3&&(best<0||worth[k]>worth[best]))best=k
    if(best>=0){g.rivalCourted=i;shiftGroups({[groups[best].id]:-1},'rival',i+1)}
   }
  }
  g.log.push([dates[i],v.name,d.name,c.name,a.pair.name,a.local.note,a.trait.note,a.reaction,a.covered?'Rival contested':'Rival unopposed',
   a.odds<100?(success?'Risk paid off':'Backfire'):'',pts(delta)+' pts',a.cost+'/'+stamina+' stamina'].filter(Boolean).join(' · '))
  const beforeEvent=g.shift
  const outcome=afterTurn(g,plan,promise,journal,dates,pp,!!g.hq,!!g.fresh)
  if(outcome.followUp)lastFollowUp=outcome.followUp
  if(outcome.promiseStanding&&g.standing&&a.area&&g.standing[a.area.index]<3){
   g.standing[a.area.index]=Math.min(3,g.standing[a.area.index]+outcome.promiseStanding)
  }
  if(st&&g.shift!==beforeEvent)shiftTo(st,st.p+(g.shift-beforeEvent)/100)
  // The press answer's groups land with the answer, after the day's own result.
  const r=outcome.response,gs=r?(r.card.groups??eventGroupShift(r.card.id)):undefined,answerGroups=r&&gs?shiftGroups(gs[r.option===0?0:r.option===1?(r.success?1:2):3],'answer',i+1):0
  if(r?.extra?.calm)g.rivalPressure=Math.max(0,(g.rivalPressure??0)-r.extra.calm)
  if(pp&&r?.extra?.ppCost)g.power=pp.balance
  promise=outcome.promise
  pending=outcome.pending
  if(order.pledge!==undefined&&(!pp||typeof order.pledge!=='boolean'))throw Error('Invalid pledge')
  const hearingResult=pp?hearing(i+1,due,d,order.pledge):undefined
  if(hearingResult){
   due=hearingResult.next
   if(hearingResult.note)journal.push(dates[i]+' · '+hearingResult.note)
  }
  if(g.fresh&&hearingResult?.support===10)g.fresh.kept++
  const comboArg=comboFx?{success:(comboFx.unity||comboFx.support)?{source:'combo',name:a.pair.name,unity:comboFx.unity,support:comboFx.support}:undefined,cushion:comboFx.cushion?a.pair.name:undefined}:undefined
  const effects=save.experiment?previewEffects(g.tracks,cards,previous,hearingResult,order.decision,false,order.convert,map?.unity,h&&officeChanges(h,cards,{spent:a.cost,place:a.area?.name,turn:i+1,met:a.covered,kept:hearingResult?.support===10}),traitChange(a,g.leader),comboArg)[success?'success':'backfire']:undefined
  if(effects)g.tracks=effects.after
  if(g.fresh&&(r?.extra?.unity||r?.extra?.support))g.tracks=attributes('local',g.tracks.unity+(r.extra.unity??0),g.tracks.support+(r.extra.support??0))
  history.push({...(map?{receipts:map.receipts}:{}),morning:dawn,applied,standing:pp&&sites.seat?g.standingLog.at(-1):undefined,effects,cards,assessment,success,delta,start,finish:g.shift-(outcome.response?.effect??0)-answerGroups,response:outcome.response,groups:g.groupLog.filter(x=>x.day===i+1),stamina,date:dates[i],commitment})
  if(order.flip&&!(g.hq?.deck&&a.pair.name==='Morning Rush'&&i+1<dates.length))throw Error('No Diary to bring forward')
  // Before the evening clears today's Advantage, because Encore sends a card back.
  if(g.hq)closeDeck(g.hq,carry,i+1,order.flip,cards)
  const traitPP=(a.trait.pp??0)+(a.local.pp??0)+(success&&comboFx?comboFx.pp:0)
  if(pp&&traitPP){
   const dpp=Math.max(-pp.balance,traitPP)
   if(dpp){officePost(pp,i+1,leaders[g.leader!].name,dpp);journal.push(dates[i]+' · '+leaders[g.leader!].name+' · '+(dpp<0?'−':'+')+Math.abs(dpp)+' PP');g.power=pp.balance}
  }
  if(h&&pp&&i+1<dates.length){
   const end=dusk(h,{cards,terms:a.hq!,success,spare,spent:a.cost,turn:i+1,tracks:g.tracks,keep:order.keep,place:a.area?.name,kept:hearingResult?.support===10,met:a.covered,struck:map?.receipts.some(r=>/^Rival unanswered/.test(r.text)),survived:effects?.changes.some(c=>c.source==='survivor')})
   g.tracks=end.tracks;if(end.chest)officePost(pp,i+1,'war chest',Math.max(-pp.balance,end.chest))
  }
  previous=cards
  stamina=a.next
  if(h&&pp&&officeOpen(i+1)){
   open=visitOffice(h,pp,save.office!,i+1,tomorrowFor(g.tracks,stamina,order.keep,cards,h,!!promise||due===i+2))
   if(open&&orders.length!==i+1)throw Error('The office is still open')
   if(!open)for(const p of h.office.posts)journal.push(dates[i]+' · '+p.source+' · '+(p.change<0?'−':'+')+Math.abs(p.change)+' PP')
   g.power=pp.balance
  }
  if(pp&&!pending&&!open&&i+1<dates.length){
   openTurn(pp,i+2,g.tracks)
   g.power=pp.balance
  }
 }
 if(st)trend.push(st.s)
 if(save.office&&save.office.length>visitsBy(orders.length))throw Error('Invalid office')
 if((pending||open||orders.length===dates.length)&&(save.redraw||save.use||save.borrow||save.peek))throw Error('Invalid redraw')
 // A deal struck last night is paid before today's office choices are read.
 const deal9=st&&!pending&&!open&&g.hq&&orders.length===DEAL_DAY&&save.htv
 if(deal9)dealDay()
 if(!pending&&!open&&orders.length<dates.length)morningOffice(save,save.redraw)
 const current=pending||open||orders.length===dates.length?null:hand(save.redraw)
 if(current)enough(current)
 // The deal event stands between day 8 and day 9 in beta local campaigns.
 const htvDue=!!st&&!pending&&orders.length===DEAL_DAY&&!save.htv
 if(st&&current&&orders.length===DEAL_DAY&&save.htv&&!deal9)dealDay()
 if(st&&current&&!htvDue){const m=stakeMorning(st,seed,orders.length);today=m;g.shift+=m.shift;if(g.hq)g.hq.behind=st.s<50}
 return {g,due,pp,stamina,previous,journal,pending,...(pending&&lastFollowUp?{followUp:lastFollowUp}:{}),promise,current,history,trend,stake:st,today,htvDue,/** The office is open tonight, waiting for you. */officeDue:open?g.hq!.office:undefined}
}
const hearingKept=(due:number,d:Card,turn:number)=>hearing(turn,due,d).support===10
const officeCtx=(g:Playing,a:{covered:boolean,cost:number,area?:{name:string}},kept:boolean)=>({place:a.area?.name,turn:g.orders.length+1,met:a.covered,kept,spent:a.cost})
const lossOf=(a:{power:number,pressure:number,riskCost:number,scale:number})=>Math.round((a.power-a.pressure-a.riskCost)*a.scale*.6)
/** Unity and Support from purchases, for the forecast. */
export const purchases=(g:Playing,cards:Pick3,a:ReturnType<typeof assess>,kept:boolean)=>g.hq&&officeChanges(g.hq,cards,officeCtx(g,a,kept))
export function commit(save:CardSave,cards:Pick3,keep?:Keep,pledge?:boolean,convert?:boolean,cash?:boolean,flip?:boolean):CardSave{
 return {...save,use:undefined,borrow:undefined,peek:undefined,orders:[...save.orders,{...(save.use?{use:save.use}:{}),...(save.borrow?{borrow:save.borrow}:{}),...(save.peek?{peek:true as const}:{}),...(flip?{flip:true as const}:{}),...(cash?{cash:true as const}:{}),...(cards[1].swap?{swap:true as const}:{}),...(convert?{convert}:{}),...(save.queued?{decision:save.queued,target:save.target}:{}),...(pledge?{pledge}:{}),...(keep?{keep}:{}),redraw:save.redraw,ids:cards.map(dealtId)}],target:undefined,queued:undefined,redraw:false}
}
/** Replay with the same stakes the screen used. They can decide a perk, and a perk can change the hand. */
export function reply(save:CardSave,sites:Sites,option:number,lean?:Lean,later?:Lean,worth?:number[]):CardSave{
 const {pending}=play(save,sites,lean,later,worth)
 if(!pending||!Number.isInteger(option)||!pending.options[option])throw Error('Invalid response')
 const orders=save.orders.slice()
 orders[orders.length-1]={...orders.at(-1)!,reply:{id:pending.id,option}}
 return {...save,orders}
}

/** The other parties' leaders use the same strengths and weaknesses as candidates do. */
const additions=Object.fromEntries(profileIds.map(id=>[id,[profiles[id][1],profiles[id][3]]])) as Record<NewLeader,[Good,Bad]>
const otherLeaders={...additions,angus_taylor:['mediaMedia','rival'],matt_canavan:['rivalLocal','mediaCrew'],pauline_hanson:['rival','repeat'],david_shoebridge:['forum','mediaCrew'],campaign_manager:['localCrew','mediaDiary']} as const satisfies Partial<Record<Leader,[Good,Bad]>>
type OtherLeader=keyof typeof otherLeaders
// Local adaptations of the classic traits. Keep the numbers visible in the preview.
export const effects={
 ...adaptedTraits({
  field:['Local diary plays gain 3 reach.','Media diary plays lose 4 reach.'],
  media:['Media diary plays gain 5 reach.','Local diary plays lose 3 reach.'],
  forum:['Forums and listening sessions gain 6 reach.','Contested and hostile venues lose 5 reach.']
 }),
 anthony_albanese:['Volunteers cost 1 less stamina.','Repeat diary plays lose 6 extra reach.'],
 jim_chalmers:['Media diary plays gain 10 points on success checks, capped at 95%.','Contesting a rival costs 8 points on the check.'],
 tanya_plibersek:['Forums and listening sessions gain 6 reach.','Contested and hostile venues lose 5 reach.'],
 ...Object.fromEntries((Object.keys(otherLeaders) as OtherLeader[]).map(id=>[id,[effectWords(otherLeaders[id][0],false),effectWords(otherLeaders[id][1],true)]])) as Record<OtherLeader,string[]>
}
/** What the leader card says to this candidate. One person holding both cards has one set of weaknesses, on the candidate card. */
export const leaderWords=(leader:Leader,nominee?:Nominee):[good:string,bad:string]=>[effects[leader][0],leader===nominee?'Already counted on the candidate card.':effects[leader][1]]
type Effect={odds:number,reach:number,discount:number,sup?:number,uni?:number,pp?:number,stand?:number,rival?:number,shield?:number,early?:number,freeTravel?:boolean,noRepeat?:boolean,onIssue?:boolean,note:string,/** Which of their own traits are at work. */on?:string[]}
function ownEffect(id:string,scene:Scene):Effect{
 const x=traitsFor(id,scene)
 const bits=[
  x.discount?(x.discount>0?'−':'+')+Math.abs(x.discount)+' stamina':'',
  x.reach?(x.reach>0?'+':'')+x.reach+' reach':'',
  x.odds?(x.odds>0?'+':'')+x.odds+' odds':'',
  x.sup?(x.sup>0?'+':'')+x.sup+' Support':'',
  x.uni?(x.uni>0?'+':'')+x.uni+' Unity':'',
  x.pp?(x.pp>0?'+':'')+x.pp+' PP':'',
  x.stand?(x.stand>0?'+':'')+x.stand+' Standing':'',
  x.freeTravel?'free travel':'',
  x.rival?(x.rival<=-12?'pressure frozen':(x.rival>0?'+':'')+x.rival+' pressure'):'',
  x.shield?'−'+x.shield+' backfire':'',
  x.noRepeat?'no repeat penalty':'',
  x.onIssue?'on issue':'',
  x.early?(x.early>0?'+':'')+x.early+'% early':''
 ].filter(Boolean).join(', ')
 return {...x,note:bits?leaders[id as Leader].name+' · '+bits:''}
}
export const traitChange=(a:Pick<ReturnType<typeof assess>,'trait'|'local'>,leader?:Leader)=>{
 const unity=(a.trait.uni??0)+(a.local.uni??0),support=(a.trait.sup??0)+(a.local.sup??0)
 return unity||support?{source:'leader-trait',name:leader?leaders[leader].name:'Leader',unity,support}:undefined
}
function ownLocal(id:Nominee,scene:Scene){
 const x=candidateEffect(id,scene),bits=[
  x.discount?(x.discount>0?'−':'+')+Math.abs(x.discount)+' stamina':'',
  x.reach?(x.reach>0?'+':'')+x.reach+' reach':'',
  x.odds?(x.odds>0?'+':'')+x.odds+' odds':'',
  x.sup?(x.sup>0?'+':'')+x.sup+' Support':'',
  x.uni?(x.uni>0?'+':'')+x.uni+' Unity':'',
  x.pp?(x.pp>0?'+':'')+x.pp+' PP':'',
  x.stand?(x.stand>0?'+':'')+x.stand+' Standing':'',
  x.freeTravel?'free travel':'',
  x.rival?(x.rival>0?'+':'')+x.rival+' pressure':'',
  x.shield?'−'+x.shield+' backfire':''
 ].filter(Boolean).join(', ')
 return {...x,note:bits?'Candidate · '+nominees[id].name+' '+bits:''}
}
/** The four lines on a leader's card: name and words, twice. */
export const leaderPair=(id:Leader,own:boolean):string[]=>own&&personal(id)?pairOf(id):[leaders[id].strength,effects[id][0],leaders[id].liability,effects[id][1]]
/** And on a candidate's card. */
export const candidatePair=(id:Nominee,own:boolean):readonly string[]=>own&&ownCandidate(id)?candidateWords(id):localTraits[id]
export function leaderEffect(leader:Leader|undefined,[v,d,c]:Pick3,repeat:boolean,both=false):Effect{
 let odds=0,reach=0,discount=0
 if(leader&&Object.hasOwn(otherLeaders,leader)){const [up,down]=otherLeaders[leader as OtherLeader];[reach,odds]=memberEffect(up,both?undefined:down,{v,d,c,repeat})}
 if(leader==='anthony_albanese'){
  if(!c.meeting&&c.id==='volunteers')discount=1
  if(repeat&&!both)reach=-6
 }else if(leader==='jim_chalmers'){
  if(d.tag==='media')odds+=10
  if(atRival(v)&&!both)odds-=8
 }else if(leader==='tanya_plibersek'||style(leader)==='forum'){
  if(isForum(d))reach+=6
  if((atRival(v)||v.tag==='contest')&&!both)reach-=5
 }
 if(style(leader)==='field')reach=d.tag==='local'?3:d.tag==='media'&&!both?-4:0
 if(style(leader)==='media')reach=d.tag==='media'?5:d.tag==='local'&&!both?-3:0
 const note=[discount?'−1 stamina':'',reach?(reach>0?'+':'')+reach+' reach':'',odds?(odds>0?'+':'')+odds+' odds':''].filter(Boolean).join(', ')
 return {odds,reach,discount,note:note&&leader?leaders[leader].name+' · '+note:''}
}

export function organiserSites(g:Run&{leader?:Leader,sites?:Sites},cards:Pick3,held?:string){
 if(!g.sites||g.orders.length>=DAYS-1)return []
 const [v,d,c]=cards
 const plan={venue:v.name,action:isForum(d)?0:d.tag==='media'?1:2,team:c.tag==='local'?0:1}
 const next=briefing({...g,orders:[...g.orders,plan],targets:[...g.targets,briefing(g).target]})
 const blocked=new Set([...g.orders.map(o=>o.venue),v.name,held,next.target])
 // Once voting starts, reserve one of tomorrow's polling places if the rival has not taken the only one.
 const tomorrow=g.orders.length+2,vote=g.leader?voteDay(g.seed,tomorrow,g.sites):undefined
 const open=vote?.names&&vote.polls-Number(vote.rivalPoll)-Number(!!held&&vote.names.includes(held))>0?vote.names:g.sites
 return [...new Set(open.filter(site=>!blocked.has(site)))].sort()
}

// What today's plan allows, for the everyday decisions.
export function planFlags(g:Parameters<typeof assess>[0],cards:Pick3|null,previous:Card[],seat:string):PlanFlags{
 const early=voteScale(g.orders.length+1)<1
 if(!cards)return {planned:false,fresh:false,onBrief:false,covered:false,risky:false,early,seat}
 const a=assess(g,cards,previous)
 return {planned:true,fresh:!g.orders.some(o=>o.venue===cards[0].name),onBrief:a.matched,covered:a.covered,risky:a.odds<100,early,seat}
}

// Where the rival's bus is likely to go tomorrow, given today's plan. Right about two times in three.
export function rivalForecast(g:Run&{leader?:Leader,sites?:Sites},cards:Pick3|null):string|undefined{
 if(!g.leader||!g.sites||!cards||g.orders.length>=DAYS-1)return
 const [v,d,c]=cards
 const plan={venue:v.name,action:isForum(d)?0:d.tag==='media'?1:2,team:c.tag==='local'?0:1}
 const today=briefing(g).target
 const next=briefing({...g,orders:[...g.orders,plan],targets:[...g.targets,today]}).target
 const i=g.orders.length
 if(roll(g.seed,'bus-hint',i)<2/3)return next
 const others=[...g.sites].filter(n=>n!==next&&n!==today&&!g.targets.slice(-1).includes(n))
 return others.length?others[Math.floor(roll(g.seed,'bus-decoy',i)*others.length)]:next
}

// M3: every hand offers at least one stop that is free to reach from the electorate office.
// One of the cheapest stops moves to a near place of the same kind, so the hand stays as affordable as before.
function nearStop(row:Card[],sites:Sites,seed:number,turn:number,redraw:boolean,target:string|undefined,rival:string){
 const seat=sites.seat
 const near=(c:Card)=>!!areaOf(seat,c.name)?.near,least=Math.min(...row.map(c=>c.cost))
 // Travel must not make the hand dearer: one of the cheapest stops is near too.
 if(!seat||row.some(c=>c.cost===least&&near(c)))return
 const taken=new Set([...row.map(c=>c.name),rival])
 const options=[...row.keys()].filter(j=>!atRival(row[j])&&row[j].name!==rival&&!row[j].carried&&row[j].name!==target).sort((a,b)=>row[a].cost-row[b].cost)
 for(const j of options){
  const name=row[j].name,pool=sites.centres?.includes(name)?sites.centres:sites.booths?.includes(name)?sites.booths:[...sites]
  const near=shuffled(seed,'near'+turn+'-'+Number(redraw),pool.filter(n=>!taken.has(n)&&areaOf(seat,n)?.near))
  if(near.length){row[j]={...row[j],name:near[0]};return}
 }
}

// M4: standing in each area runs 0–3. A visit that works adds 1 (2 the first time in a small area),
// but not two days running in the same area. The rival left unopposed takes 1 from its area.
export type Standing={area?:string,gained:number,lost?:string,before:number[],after:number[]}
function stand(g:{standing:number[],built:boolean[],lastArea:number},seat:string,venue:string,rival:string,covered:boolean,success:boolean):Standing{
 const before=g.standing.slice(),here=areaOf(seat,venue),there=areaOf(seat,rival)
 let lost:string|undefined
 if(there&&!covered&&(g.standing[there.index]??0)>0){g.standing[there.index]--;lost=there.name}
 let gained=0
 if(here&&success&&here.index!==g.lastArea){
  gained=here.size==='small'&&!g.built[here.index]?2:1
  const was=g.standing[here.index]??0
  g.standing[here.index]=Math.min(3,was+gained);gained=g.standing[here.index]-was
  g.built[here.index]=true
 }
 g.lastArea=here?.index??-1
 return {area:here?.name,gained,lost,before,after:g.standing.slice()}
}

/** The rival's move, or nothing at all when it has been spoiled. */
const calm=<T extends {kind:'canvass'|'attack',target:string,area:number}>(g:{hq?:HQ,orders:readonly unknown[]},intent:T):T=>spoiled(g.hq)||intent.kind==='canvass'&&guarded(g.hq,g.orders.length+1)?{...intent,kind:'canvass',area:-1}:intent
/** New rules: what this plan would leave on the map on each branch. */
export function leaves(g:Playing,cards:Pick3,a:ReturnType<typeof assess>,success:boolean,convert=false,office?:{due:number,stamina:number}){
 if(!g.fresh||!a.now||!a.intent)return
 const map=settle({...g,...g.fresh},cards,{covered:a.covered,turn:g.orders.length+1,intent:calm(g,a.intent),...a.now},success,{convert,deep:deepens(g.hq)})
 const dStand=(a.trait.stand&&(success||a.trait.stand<0)?a.trait.stand:0)+(a.local.stand&&(success||a.local.stand<0)?a.local.stand:0)
 if(dStand&&g.sites?.seat&&a.area&&map.standing){
  const was=map.standing[a.area.index]??0,nowStand=Math.max(-3,Math.min(3,was+dStand))
  if(nowStand!==was){
   map.standing[a.area.index]=nowStand
   map.receipts.push({mark:nowStand>was?'gain':'loss',source:leaders[g.leader!].name,text:(nowStand>was?'+':'')+(nowStand-was)+' Standing in '+a.area.name})
  }
 }
 if(g.hq&&a.hq&&office)map.receipts.push(...officeReceipts(g.hq,cards,officeCtx(g,a,hearingKept(office.due,cards[1],g.orders.length+1)),a.hq,success,office.stamina-a.cost,a.swing(false)>lossOf(a)))
 return map
}
