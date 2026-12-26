// N1.2: the test-only launcher and desk for the seven-day lab. Open it at ?effects=1#lab. No menu links here.
// The run lives in this component. Closing or reloading the page ends it, and nothing is kept on the device.
import {useEffect,useMemo,useRef,useState,type CSSProperties,type ReactNode} from 'react'
import Atlas from './Atlas'
import {areaOf,areasOf} from './areas'
import {depleted} from './attributes'
import {cardRules,site,tagName,type Rule} from './cardRules'
import {compare,nextHand,type PairPlan} from './compare'
import {Chip,DeskHand,RowLimit,type Spot} from './DeskHand'
import {combinations,dealtId,hearingSwap,holdBlock,type Card,type Keep,type Pick3} from './hand'
import {house,onlySeat,shareTable} from './house'
import {FINAL,areaName,arrange,assess,canApologise,canCash,dealDay,decisive,legal,lossWords,nextStops,pay,run,scripts,seat,seedOf,seeds,settle,tactics,threatened,tomorrow,versions,type Order,type Receipt,type Setup} from './lab'
import {d} from './Local'
import {resetMap} from './mapReady'
import {spotsOf} from './places'
import {signedNote} from './planNotes'
import {animationPace} from './motion'
import {loadSeat,seatFile} from './seatFiles'
import {dayName} from './days'
import type {Lean} from './stakes'
import './desk.css'
import './lab.css'

const minus=(n:number,digits=1)=>(n>=0?'+':'−')+Math.abs(n).toFixed(digits)
function leanNow():Lean{
 const lo=-30,shares=shareTable(Array.from({length:61},(_,k)=>house(onlySeat(d,seat),window.ENGINE.count,seat,lo+k,undefined,'blues',undefined,undefined,'ALP').local),'ALP')
 return {c:shares[-lo],lo,shares}
}
export type Event={at:number,type:string}&Record<string,unknown>
const List=({of}:{of:readonly Receipt[]})=><ul className="labReceipts">{of.map((r,i)=><li key={i} data-mark={r.mark}><span className="labMark" aria-hidden="true">{{gain:'+',loss:'−',held:'✓',note:'·'}[r.mark]}</span><span><b>{r.source}</b> {r.text}</span></li>)}</ul>
function Sheet({title,children}:{title:string,children:ReactNode}){
 const ref=useRef<HTMLDialogElement>(null)
 useEffect(()=>{ref.current?.showModal()},[])
 return <dialog className="labSheet" ref={ref} aria-label={title} onCancel={e=>e.preventDefault()}><div><h2>{title}</h2>{children}</div></dialog>
}

export function Lab({leave}:{leave:()=>void}){
 const [setup,change]=useState<Setup>({version:'A',script:'main',session:1}),[record,keepRecord]=useState(false)
 const [ready,arrive]=useState(()=>!!seatFile(seat)),[trouble,fail]=useState(false),[playing,play]=useState(0)
 useEffect(()=>{animationPace();loadSeat(seat).then(()=>arrive(true)).catch(()=>fail(true))},[])
 const lean=useMemo(()=>playing?leanNow():undefined,[playing>0])
 if(playing&&lean)return <Desk key={playing} setup={setup} lean={lean} record={record} replay={()=>play(n=>n+1)} leave={()=>play(0)}/>
 return <main className="cdesk labStart"><form onSubmit={e=>{e.preventDefault();if(ready){resetMap();play(1)}}}>
  <h1>Card Lab</h1><p>A test of seven days, 7 to 13, inside the 21-day campaign. It doesn’t touch saved campaigns, results or rewards. Closing the page ends the run.</p>
  <label>Version<select value={setup.version} onChange={e=>change({...setup,extra:undefined,version:e.target.value as Setup['version']})}>{versions.map(v=><option key={v}>{v}</option>)}</select></label>
  <label>Script<select value={setup.script} onChange={e=>change({...setup,extra:undefined,script:e.target.value as Setup['script']})}>{Object.entries(scripts).map(([id,name])=><option key={id} value={id}>{name}</option>)}</select></label>
  <label>New Card<select value={setup.extra??''} onChange={e=>change(e.target.value?{...setup,version:'B+',script:'main',extra:'apology'}:{...setup,extra:undefined})}><option value="">None</option><option value="apology">Public Apology (B+, from day 9)</option></select></label>
  <label>Session<select value={setup.session} onChange={e=>change({...setup,session:Number(e.target.value)})}>{seeds.map((_,k)=><option key={k}>{k+1}</option>)}</select></label>
  <label className="labCheck"><input type="checkbox" checked={record} onChange={e=>keepRecord(e.target.checked)}/><span>Record This Session<small>Choices and times only. No names. It stays in this tab until you save the file.</small></span></label>
  {trouble&&<p role="alert">Could not load Corio. Check your connection and reload the page.</p>}
  <div className="labActions"><button type="submit" disabled={!ready}>Start</button><button type="button" className="second" onClick={leave}>Main Menu</button></div>
 </form></main>
}

function Desk({setup,lean,record,replay,leave}:{setup:Setup,lean:Lean,record:boolean,replay:()=>void,leave:()=>void}){
 const {version}=setup,plus=version==='B+'
 const [orders,setOrders]=useState<Order[]>([]),[review,show]=useState(false),[done,finish]=useState(false)
 const none=[-1,-1,-1],[selection,select]=useState(none),[pins,pin]=useState(none)
 const [cash,setCash]=useState(false),[pledge,setPledge]=useState(false),[meeting,setMeeting]=useState(false),[swap,setSwap]=useState(false),[sorry,setSorry]=useState<string>()
 const [view,setView]=useState(0),[undo,setUndo]=useState<()=>void>(),[focus,zoom]=useState(0),[choice,choose14]=useState('')
 const act=useRef<(j:number)=>void>(undefined),began=useRef(performance.now()),log=useRef<Event[]>([]),dealt=useRef(-1)
 const note=(type:string,more:Record<string,unknown>={})=>{if(record)log.current.push({at:Math.round(performance.now()-began.current),type,...more})}
 const {state,history}=useMemo(()=>run(setup,orders,lean),[orders]),over=state.day>FINAL
 const deal=useMemo(()=>dealDay(setup,state),[state]),hand=useMemo(()=>arrange(state,deal.hand,{swap,meeting,apology:sorry}),[deal,swap,meeting,sorry])
 const spots=useMemo(()=>spotsOf(seat),[]),last=state.day===FINAL,rival=threatened(deal.hand)
 useEffect(()=>{
  if(over||review||dealt.current===state.day)return
  dealt.current=state.day
  note('deal',{day:state.day,hand:deal.hand.map(r=>r.map(c=>c.id+(c.name&&r===deal.hand[0]?'@'+c.name:''))),replaced:deal.notes,stamina:state.stamina,support:state.tracks.support,unity:state.tracks.unity,standing:state.standing,teams:state.teams,story:state.story,due:state.due,
   legal:legal(setup,state,deal).map(p=>{const a=assess(version,state,deal,p);return [p.map(dealtId).join('/'),a.cost,a.odds,a.power,a.pay.name]})})
 },[state.day,review])
 const picked=hand.map((row,k)=>row[selection[k]]),chosen=picked.filter(Boolean) as Card[],all=chosen.length===3?picked as Pick3:null
 const canPledge=!state.due&&picked[1]?.id==='forum',canSpend=!!picked[0]&&canCash(version,state,picked[0]!)
 const fresh=picked[1],canSorry=canApologise(setup,state)&&!!fresh&&!fresh.carried
 const options={cash:cash&&canSpend,pledge:pledge&&canPledge,...(sorry?{apology:sorry}:{})}
 const see=(p:Pick3,o:{cash?:boolean,pledge?:boolean,apology?:string}=options)=>assess(version,state,deal,p,o)
 const a=all?see(all):null,good=all?settle(setup,state,deal,all,options,true):null,bad=all&&a!.odds<100?settle(setup,state,deal,all,options,false):null
 const travel=(c?:Card)=>c&&!areaOf(seat,c.name)?.near&&picked[2]?.id!=='drivers'?1:0
 const spent=a?.cost??chosen.reduce((n,c)=>n+c.cost,0)+travel(picked[0]),short=spent>state.stamina
 const keep:Keep=pins.map((j,k)=>{const c=deal.hand[k][j];return c&&selection[k]!==j?{slot:j,id:c.id,name:c.name}:null})
 // What the cards earn together, by name. A link has no name of its own, so it says how many are lit.
 const title=(p:Pick3)=>{const x=pay(version,p),lit=x.links.filter(Boolean).length;return x.name||(lit===2?'Both Links':lit?'One Link':'')}
 const afford=(p:Pick3)=>see(p).cost<=state.stamina
 const {pairs,hints}=useMemo(()=>{
  const pairs=new Map<string,PairPlan>(),hints=new Map<Card,{name:string,worth:number}>()
  if(over)return {pairs:[] as PairPlan[],hints}
  for(const p of combinations(hand)){
   const name=title(p),x=pay(version,p),slots=x.slots
   if(!name||!afford(p))continue
   const own=see(p),special=['Packed Hall','Front Page'].includes(name)||version==='A'&&!['Prime Time','Retail Politics','On Message','Ground Game'].includes(name)
   const key=[name,...p.map((c,k)=>slots[k]?c.id+c.name:'')].join('/')
   if((pairs.get(key)?.reach??-1)<own.power&&!hand.some((row,k)=>row.some(c=>c.original)&&!p[k].original))pairs.set(key,{name,boost:x.reach,discount:x.discount,named:special,slots,cards:p.map((c,k)=>hand[k].indexOf(c)),spent:own.cost,reach:own.power})
   // Before a tap only the special plays are marked. After one, every card that would join the plan is.
   if(p.some((c,k)=>selection[k]>=0&&picked[k]!==c)&&!all)continue
   if(all&&p.some((c,k)=>c!==all[k]))continue
   if(!special&&!chosen.length)continue
   p.forEach((c,k)=>{
    // A named play marks only its own two cards. Links mark whatever they join.
    const own2=version==='A'||name!=='Packed Hall'&&name!=='Front Page'?slots:[name==='Packed Hall',true,name==='Front Page']
    const joined=special?own2[k]:slots[k]&&(p.some((o,n)=>n!==k&&slots[n]&&chosen.includes(o)&&(version==='A'||Math.abs(n-k)===1&&x.links[Math.min(n,k)])))
    if(!joined)return
    const link=!special&&version!=='A',worth=link?2:x.reach,label=link?'Link':name
    if(special&&!(hints.get(c)?.name===name)||worth>(hints.get(c)?.worth??0))hints.set(c,{name:label,worth})
   })
  }
  return {pairs:[...pairs.values()].sort((m,n)=>n.reach-m.reach),hints}
 },[hand,selection,state,cash])
 const after=good?[good.state,...(bad?[bad.state]:[])]:[]
 const swaps=all?compare(hand,all,state.stamina,false,p=>{
  const o=p===all?options:{cash:cash&&canCash(version,state,p[0]),pledge:pledge&&!state.due&&p[1].id==='forum',...(p[1].id==='apology'?{apology:sorry}:{})},t=see(p,o)
  return {spent:t.cost,risk:100-t.odds,next:t.next,combo:title(p),gain:0,loss:0,reach:t.power,context:''}
 }):null
 const say=(x:NonNullable<typeof good>)=>x.receipts.filter(r=>r.mark!=='note'||/Expired|No reward/.test(r.text)).map(r=>r.source+' '+(/^[A-Z]{2}/.test(r.text)?r.text:r.text[0].toLowerCase()+r.text.slice(1)))
 function snapshot(){setUndo(()=>()=>{select(selection);pin(pins);setCash(cash);setPledge(pledge);setMeeting(meeting);setSwap(swap);setSorry(sorry);setUndo(undefined);note('undo')})}
 function choose(k:number,j:number){snapshot();if(k===0)setCash(false);if(k===1){setPledge(false);if(hand[1][j].id!=='apology')setSorry(undefined)}pin(old=>old.map((x,n)=>n===k&&x===j?-1:x));select(old=>old.map((x,n)=>n===k?j:x));note('choose',{day:state.day,row:k,card:dealtId(hand[k][j])})}
 function commit(){
  if(!all||short)return
  const order:Order={ids:all.map(dealtId),keep:last?undefined:keep,...(options.cash?{cash:true}:{}),...(options.pledge?{pledge:true}:{}),...(sorry?{apology:sorry}:{}),...(meeting?{meeting:true}:{}),...(swap?{swap:true}:{})}
  note('commit',{day:state.day,...order,cost:a!.cost,odds:a!.odds,reach:a!.power})
  setUndo(undefined);select(none);pin(none);setCash(false);setPledge(false);setMeeting(false);setSwap(false);setSorry(undefined);setView(0);show(true);setOrders([...orders,order])
 }
 const entry=history.at(-1)
 function next(){note('continue');show(false);if(over)finish(true);else zoom(f=>f+1)}
 function save(){
  const file=new Blob([JSON.stringify({kind:'n1.2-lab',build:document.querySelector<HTMLMetaElement>('meta[name=campaign-build]')?.content,setup,seed:seedOf(setup),size:[innerWidth,innerHeight],touch:matchMedia('(pointer:coarse)').matches,
   events:log.current,results:history.map(h=>({day:h.day,order:h.order,cost:h.cost,odds:h.odds,success:h.success,from:h.from,to:h.to,receipts:h.receipts,replaced:h.notes})),dayFourteen:choice||undefined},null,1)],{type:'application/json'}),link=document.createElement('a')
  link.href=URL.createObjectURL(file);link.download=`card-lab-${version.replace('+','plus')}-${setup.script}-${setup.session}.json`;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000)
 }
 if(done)return <Debrief {...{setup,state,history,record,choice,save,replay,leave}} pick={name=>{choose14(name);note('day14',{stop:name})}}/>
 const shown=review&&entry?entry.before:state,zones=areasOf(seat)!.areas.map((z,k)=>({...z,name:z.name+(state.teams[k]?' · Team':'')+(plus&&!review&&k===rival&&state.standing[k]?' · −1 tonight':''),standing:state.standing[k]}))
 const [tactic,effect]=tactics[deal.tactic],spares=nextHand(state.tracks,good?{success:{after:good.state.tracks} as never,backfire:{after:(bad??good).state.tracks} as never}:null,!!bad,keep.map(Boolean))
 const spotsOn:Spot[][]=over?[[],[],[]]:hand.map((row,k)=>row.map((c,j)=>{
  const at=k===0?areaOf(seat,c.name):undefined,hint=hints.get(c),swapTo=swaps?.options.find(o=>o.k===k&&o.j===j)
  const rules:Rule[]=cardRules({card:c,row:k,national:false,last:false,previous:state.previous,turn:state.day,...(at?{area:{name:at.name,size:at.size,held:state.standing[at.index]},travel:!at.near&&picked[2]?.id!=='drivers'}:{})}).filter(r=>r.kind!=='pair')
  if(k===1&&c.tag===deal.issue)rules.unshift({kind:'gain',when:'Today’s Issue',text:'+9 reach'})
  if(plus&&c.id==='doors')rules.push({kind:'gain',when:'If it works',text:'Places a team'})
  return {id:c.id,name:(k===0?(j+1)+' · ':'')+c.name,cost:c.cost,reach:c.reach,tag:tagName(c),rival:k===0&&!!c.contested,site:at?site(c.id)+' · '+at.name:undefined,rules,
   hint:hint&&(selection[k]===j)===!!all?hint.name+(plus&&hint.name!=='Link'?'':' +'+hint.worth):undefined,fresh:!c.carried,carried:!!c.carried,blocked:last?'Test ends today':c.swap?'Swapped in':c.carried?'Kept · use today':holdBlock(c,state.day-1),swap:swapTo?.changes,delta:swapTo?.delta}
 }))
 const name=all?title(all):'',x=a?.pay
 return <div className={'cdesk lab'+(review?' reviewing':'')} data-view={view}>
  <header className="labBar"><b>Card Lab</b><span className="labDay">{dayName(shown.day)} · Day {shown.day} of 21</span>
   <span><small>Corio Forecast</small><b>{shown.stake.s.toFixed(1)}%</b></span><span><small>Support</small><b>{shown.tracks.support}%</b></span><span><small>Unity</small><b>{shown.tracks.unity}%</b></span>
   <button type="button" onClick={()=>{if(!orders.length||confirmLeave())leave()}}>End Test</button></header>
  <div className="labIntent" role="status"><span data-kind="rival"><b>Rival</b> {plus?rival>=0&&state.standing[rival]?areaName(rival)+' loses 1 Standing tonight':areaName(rival)+' has no Standing to lose':tactic+' · '+effect}</span>
   {state.due>0&&<span><b>Hearing</b> {state.due===state.day?'Due today':'Due by '+dayName(state.due)}</span>}{canApologise(setup,state)&&<span><b>Lost Yesterday</b> {lossWords(state.lost!)}. An apology could win it back</span>}{state.recover&&<span><b>To Win Back</b> {lossWords(state.recover)}</span>}{plus&&state.story>=state.day&&<span><b>Banked Story</b> +8 on a Media Diary, today only</span>}
   <span><b>Today</b> {deal.issue==='local'?'Local':'Media'} Diary +9</span>{!over&&<span><b>Next</b> {tomorrow(setup,after.length?after:[{...state,day:state.day+1}])}</span>}</div>
  <main className="deskMain"><div className="mapColumn">
   <Atlas smooth open={view===-1} stops={over?undefined:deal.hand[0].map(c=>c.name)} spots={spots} rival={deal.hand[0].findIndex(c=>c.contested)} zones={zones} voting={state.day>=10?deal.hand[0].filter(c=>c.poll).map(c=>c.name):undefined} seat={seat} choose={()=>zoom(f=>f+1)} focus={focus} booth={-1} onPin={n=>act.current?.(n)} picked={picked[0]?.name}/></div>
   {!over&&<DeskHand act={act} hand={spotsOn} selected={selection} pins={keep.map(z=>z?.slot??-1)} combo={x?[...x.slots]:[false,false,false]} last={false} dealKey={review?0:state.day} view={view} setView={setView}
    stamina={{total:state.stamina,spent,next:a?.next,travel:a?a.price.find(([n])=>n==='Travel')?.[1]??0:travel(picked[0])}} undo={undo} play={choose} unplay={k=>{snapshot();select(old=>old.map((z,n)=>n===k?-1:z));note('unplay',{row:k})}} pairs={pairs} gaps={[]}
    pin={(k,j)=>{snapshot();pin(old=>old.map((z,n)=>n===k?z===j?-1:j:z));note('pin',{day:state.day,row:k,card:hand[k][j].id})}}
    limit={k=>k>0&&hand[k].length<3?<RowLimit tracks={state.tracks} row={k} count={hand[k].length} last={last} swapped={swap} swap={k===1&&hearingSwap(deal.hand)?()=>{snapshot();setSwap(!swap);select(old=>old.map((z,n)=>n===1?0:z))}:undefined}/>:null}
    plan={{lead:!all?chosen.length?'Choose '+(3-chosen.length)+' More Card'+(chosen.length===2?'':'s'):'Choose Your Plan':short?spent-state.stamina+' Stamina Short':name||'Mixed Plan',leadNote:x?.discount&&!short?'−1 stamina':undefined,star:!!name&&!short,tone:short?'over':all?'ready':undefined,reach:a&&!short?a.power:undefined,
     cost:a?{spent,of:state.stamina,lines:[...a.price.map(signedNote),['Total cost',spent+' of '+state.stamina+' stamina']]}:undefined,ready:[...new Set(pairs.filter(p=>p.named).map(p=>p.name))],
     lines:a?[...a.reach.map(signedNote),['Total reach',String(a.power)],['Reach needed to gain ground',String(a.pressure)]]:undefined,
     short:!a?chosen.length?'One card from each group':'Tap to play. Hold to read':short?undefined:a.odds+'% for '+minus(good!.share-state.stake.s,2)+(bad?', else '+minus(bad.share-state.stake.s,2):''),
     outcome:!a?'One card from each group':short?'Swap a card to fit your stamina':a.odds+'% chance of '+minus(good!.share-state.stake.s,2)+' on the forecast'+(bad?', otherwise '+minus(bad.share-state.stake.s,2):'')+(say(good!).length?' · '+say(good!).join(' · '):''),
     fix:short&&swaps?.fix?{label:'Use '+swaps.fix.name+' instead',act:()=>choose(swaps.fix!.k,swaps.fix!.j)}:undefined,
     tomorrow:last?'Test ends today':spares.held+' pinned · '+spares.fresh+' fresh tomorrow',notes:last?[]:spares.notes,
     more:a&&<><h3>{bad?'If It Works':'What Happens'}</h3><List of={good!.receipts}/>{bad&&<><h3>If It Backfires</h3><List of={bad.receipts}/></>}</>,
     chips:(canSpend||canPledge||canSorry||depleted(state.tracks.unity))&&<>
      {canSpend&&<Chip on={cash} change={on=>{snapshot();setCash(on);note('team',{on})}} label={'Spend the '+a?.area.name+' Team'} detail="+12 reach now. It can’t defend tonight"/>}
      {canSorry&&<Chip on={!!sorry} change={on=>{snapshot();setPledge(false);setSorry(on?dealtId(fresh!):undefined);note('apology',{on})}} label="Make It a Public Apology" detail={'Hearing by '+dayName(state.day+2)+', or −10 Support'}/>}
      {canPledge&&<Chip on={pledge} change={on=>{snapshot();setPledge(on);note('pledge',{on})}} label={'Promise a Hearing by '+dayName(state.day+2)} detail="+10 Support kept, −10 missed"/>}
      {depleted(state.tracks.unity)&&<Chip on={meeting} change={on=>{snapshot();setMeeting(on);note('meeting',{on})}} label="Team Meeting" detail="+15 Unity. Crew give up their reach today"/>}</>,
     end:{label:'End Day',disabled:!all||short,act:commit}}}/>}
  </main>
  {review&&entry&&<Sheet key={entry.day} title={'Day '+entry.day+' · '+(entry.odds===100?'Done':entry.success?'It Worked':'It Backfired')}>
   <p className="labCards">{entry.plan.map(c=>c.name).join(' · ')}{entry.played&&' · ★ '+entry.played}</p>
   <p className="labMove"><b>{entry.from.toFixed(1)}% → {entry.to.toFixed(1)}%</b> Corio forecast</p><List of={entry.receipts}/>
   {entry.day===8&&<p className="labNote">Your how-to-vote card is printed today with an open ticket. It is the same in every version and costs nothing.</p>}
   <div className="labActions"><button type="button" autoFocus onClick={next}>{over?'See the Debrief':'Start Day '+state.day}</button></div></Sheet>}
 </div>
}
const confirmLeave=()=>window.confirm('End this test? The run will be lost.')

function Debrief({setup,state,history,record,choice,pick,save,replay,leave}:{setup:Setup,state:ReturnType<typeof run>['state'],history:ReturnType<typeof run>['history'],record:boolean,choice:string,pick:(name:string)=>void,save:()=>void,replay:()=>void,leave:()=>void}){
 const first=history[0].before,top=decisive(history),all=history.flatMap(h=>h.receipts.map(r=>({...r,day:h.day})))
 const about=(...names:string[])=>all.filter(r=>names.some(n=>r.source.startsWith(n))),kept=about('Hearing').filter(r=>r.mark==='gain').length,missed=about('Hearing').filter(r=>r.mark==='loss').length
 const effects=all.filter(r=>/^(Doorknocking|Banked story|Front Page|Packed Hall|Team in)/.test(r.source)||/team/i.test(r.text)||/Packed Hall|Apology/.test(r.text))
 const moved=state.standing.flatMap((n,k)=>n===first.standing[k]?[]:[[areaName(k),first.standing[k]+' → '+n]])
 return <main className="cdesk labStart"><div className="labDebrief">
  <h1>Day 13 Debrief</h1><p>The campaign has eight days left. This is a forecast, not a result.</p>
  <dl><dt>Corio forecast</dt><dd>{state.start.toFixed(1)}% → {state.stake.s.toFixed(1)}%</dd>
   <dt>Areas that changed</dt><dd>{moved.length?moved.map(([n,t])=><span key={n}>{n} {t}</span>):'None'}</dd>
   <dt>Hearings</dt><dd>{kept} kept, {missed} missed{state.due?', 1 outstanding, due by '+dayName(state.due):''}</dd>
   {state.teams.some(Boolean)&&<><dt>Teams still in place</dt><dd>{state.teams.flatMap((t,k)=>t?[areaName(k)]:[]).join(', ')}</dd></>}
   {state.story>0&&<><dt>Story still banked</dt><dd>For day {state.story}</dd></>}
   <dt>Biggest day</dt><dd>Day {top.day}, {top.plan.map(c=>c.name).join(' · ')}, {minus(top.to-top.from,2)} points</dd></dl>
  {effects.length>0&&<><h2>What Your Plays Set Up</h2><ul className="labReceipts">{effects.map((r,i)=><li key={i} data-mark={r.mark}><span className="labMark" aria-hidden="true">{r.day}</span><span><b>Day {r.day} · {r.source}</b> {r.text}</span></li>)}</ul></>}
  <h2>Where Would You Go on Day 14?</h2><div className="labStops" role="radiogroup" aria-label="Day 14 stop">{nextStops(setup,state).map(c=><button type="button" role="radio" key={c.name} aria-checked={choice===c.name} onClick={()=>pick(c.name)}><b>{c.name}</b><span>{site(c.id)} · {areaOf(seat,c.name)?.name}{c.contested?' · Rival here':''}</span></button>)}</div>
  <div className="labActions"><button type="button" onClick={replay}>Replay</button>{record&&<button type="button" className="second" onClick={save}>Save Session File</button>}<button type="button" className="second" onClick={leave}>Exit</button></div>
 </div></main>
}
