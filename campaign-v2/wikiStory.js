// Simulated confidence negotiations. Positive lean favours Labor. Parties
// negotiate as blocs, independents separately. Never count a division twice.
export function blocs(rows,seed){
 const groups=new Map()
 for(const row of rows){
  const code=row.winner
  if(code==='ALP'||code==='COA')continue
  const key=code==='IND'?code+row.name:code
  if(!groups.has(key))groups.set(key,{code,seats:[],local:0})
  const group=groups.get(key)
  group.seats.push(row.name)
  group.local+=(row.primary?.ALP||0)-(row.primary?.COA||0)
 }
 const offers=[]
 for(const [key,group] of groups){
  const {code,seats,local}=group
  let h=seed>>>0
  for(const ch of key)h=Math.imul(h^ch.charCodeAt(0),16777619)>>>0
  // A small, repeatable negotiating preference only affects swing MPs.
  const lean=({GRN:100,ON:-100,KAP:-14,CSA:5,XEN:1}[code]??0)
   +Math.max(-9,Math.min(9,local/seats.length/2))+(h%11-5)
  offers.push({key,code,seats:seats.sort(),lean})
 }
 return offers
}
export function formation(rows,tpp,seed){
 const own=['ALP','COA'].map(p=>rows.filter(r=>r.winner===p).length)
 for(const g of [0,1])if(own[g]>=76)return {g,total:own[g],partners:[],minority:false}
 const offers=blocs(rows,seed)
 const plans=own.map((n,g)=>{
  const sign=g===0?1:-1
  // Compare complete deals. Keep the cheapest path to each possible
  // floor total. Adding surplus signatories always carries a cost.
  const paths=new Map([[n,{total:n,cost:0,partners:[]}]])
  for(const x of offers.sort((a,b)=>a.seats[0].localeCompare(b.seats[0]))){
   const affinity=sign*x.lean
   if(affinity < -50)continue
   const price=1+Math.max(0,8-affinity)*.45
   for(const path of [...paths.values()]){
    if(path.total>=76)continue
    const total=path.total+x.seats.length
    const cost=path.cost+price+Math.max(0,total-76)*.4
    if(!paths.has(total)||paths.get(total).cost>cost)
     paths.set(total,{total,cost,partners:[...path.partners,x]})
   }
  }
  const deal=[...paths.values()].filter(x=>x.total>=76).sort((a,b)=>a.cost-b.cost)[0]||paths.get(75)
  if(!deal)return null
  const {total,cost,partners}=deal
  // A 75–75 division can be resolved by electing a Speaker from outside
  // the supporting bloc. The Speaker has only a casting vote.
  const speaker=total===75
  const rank=n+sign*(tpp-50)*.35-cost
  return {g,total,partners,minority:true,speaker,rank}
 })
 return plans.filter(Boolean).sort((a,b)=>Number(a.speaker)-Number(b.speaker)||b.rank-a.rank||a.g-b.g)[0]
}

export function agreement(plan,names){
 const format=new Intl.ListFormat('en-AU')
 const members=plan.partners.filter(x=>x.code==='IND').flatMap(x=>x.seats)
 const list=plan.partners.filter(x=>x.code!=='IND').map(({code})=>
  ({GRN:'the Greens',ON:'One Nation',KAP:'Katter’s Australian Party',CSA:'Community Strong',XEN:'Centre Alliance'}[code]||names[code]||code))
 if(members.length)list.push('the independent member'+(members.length>1?'s':'')+' for '+format.format(members))
 return format.format(list)
}

export function successor(info){
 const order=info.g===0?['Richard Marles','Jim Chalmers','Tanya Plibersek','Tony Burke','Chris Bowen']:
  ['Andrew Hastie','Dan Tehan','Julian Leeser','Angie Bell','Ted O’Brien']
 const eligible=info.keep.filter(([name,g])=>g===info.g&&name!==info.name&&!info.lost.includes(name))
 const rank=name=>order.includes(name)?order.indexOf(name):order.length
 return eligible.sort(([a],[b])=>rank(a)-rank(b)||a.localeCompare(b))[0]
}

export function report(election,record){
 const {member,side,booth,deal,result:{local:l,votes,rows,tpp,names}}=election
 const {plan,replaced,counts:[a,c,g,o],last,previous,tpp25,labor,coalition,pm}=record
 const party=code=>({COA:'the Coalition',ALP:'Labor',ON:'One Nation',GRN:'the Greens',IND:'an independent'}[code]||names[code]||code)
 const pct=v=>v.toFixed(2)+'%'
 const change=(now,then)=>now===then?'unchanged from 2025':Math.abs(now-then)+(now>then?' more':' fewer')+' than in 2025'
 const lead='The 2028 Australian federal election was held on Saturday, 29 April 2028, to elect members of the 49th Parliament of Australia. All 150 seats in the House of Representatives and 40 of the 76 seats in the Senate were contested.'
 const incumbent='The incumbent Australian Labor Party, led by Prime Minister '+labor+(election.took&&side==='ALP'?', who had replaced '+election.took+' in a leadership ballot':'')
 const opposition='the Liberal–National Coalition, led by '+coalition+(election.took&&side==='COA'?', who had replaced '+election.took+' as Liberal leader'  :'')
 const govt=plan.g===0?'Labor':'The Coalition'
 const outcomeText=plan.minority?'The election resulted in a hung parliament. '+govt+' formed a minority government'+(plan.g===0?' for a third consecutive term.':', ending six years of Labor government.'):
  plan.g===0?incumbent+', was returned for a third consecutive term, defeating '+opposition+'.':
  'The Australian Labor Party government of '+labor+' was defeated by '+opposition+'. Labor had held office since 2022.'
 const support=plan.partners.length?' '+govt+' secured confidence and supply from '+agreement(plan,names)+', bringing its support to '+plan.total+' members.':''
 const speaker=plan.speaker?' With the House evenly divided, the election of a Speaker from outside the government bloc gave it a 75–74 advantage on the floor.':''
 const majority=a===76||c===76?' The government won exactly the 76 seats required for a majority.':''
 const succession=pm?replaced?' After '+replaced+' lost their seat, '+pm+' was elected party leader and became prime minister.':' '+pm+(pm===labor?' continued as':' became')+' prime minister.':' The succession to the prime ministership remained unresolved.'
 const house='Labor won '+a+' seats, '+change(a,last[0])+'. The Coalition won '+c+', '+change(c,last[1])+'. Of the '+(150-a-c)+' seats won outside the two major groups, '+g+' went to the Greens and '+o+' to One Nation.'+majority+(plan.minority?'':succession)
 const swing=tpp-tpp25
 const vote='On first preferences, Labor received '+pct(votes.ALP||0)+' of the national vote and the Coalition received '+pct(votes.COA||0)+'. After the distribution of preferences, Labor recorded '+pct(tpp)+' of the national two-party-preferred vote'+(Math.abs(swing)<.005?', unchanged from 2025.':', a swing of '+Math.abs(swing).toFixed(2)+' percentage points towards '+(swing>0?'Labor':'the Coalition')+' since 2025.')+((a>=76&&tpp<50)||(c>=76&&tpp>50)?' The party grouping with a majority of seats received less than half of the two-party-preferred vote.':'')
 const closest=rows.reduce((x,y)=>x.margin<y.margin?x:y)
 const close='The closest contest was in '+closest.name+' ('+closest.state+'), where '+party(closest.winner)+' defeated '+party(closest.runner)+' by a margin of '+closest.margin.toFixed(2)+' percentage points.'
 const candidate=member||(election.campaign?.polls&&election.leader)||'The local candidate'
 const comparison=previous?.find(x=>x.code===l.winner)
 const delta=comparison&&previous.some(x=>x.code===l.runner)?50+l.margin-comparison.pct:0
 const local='In '+l.name+' ('+l.state+'), '+party(l.winner)+' defeated '+party(l.runner)+' with '+pct(50+l.margin)+' of the two-candidate-preferred vote, a margin of '+l.margin.toFixed(2)+' percentage points.'+(Math.abs(delta)>=.005?' The swing towards '+party(delta>0?l.winner:l.runner)+' was '+Math.abs(delta).toFixed(2)+' percentage points.':'')
 const action={open:'issued an open how-to-vote card',greens:'reached a preference agreement with the Greens',independent:'reached a preference agreement with an independent',onenation:'reached a preference agreement with One Nation',labor:'reached a preference agreement with Labor',coalition:'reached a preference agreement with the Coalition'}[deal]
 const personal=candidate+(l.winner===side?' won the seat':l.runner===side?' was defeated in the final count':' was eliminated before the final two')+' after receiving '+pct(l.primary[side]||0)+' of first preferences.'+(action?' During the campaign, '+candidate+' '+action+'.':'')+(booth?' The strongest polling booth for '+candidate+' after preferences was '+booth.replace(' · ',' at ')+'.':'')
 return [lead+' '+outcomeText,house,vote,...(plan.minority?[(support+speaker+succession).trim()]:[]),close,local,personal]
}

const stateWords={NSW:'New South Wales',VIC:'Victoria',QLD:'Queensland',WA:'Western Australia',SA:'South Australia',TAS:'Tasmania',ACT:'the Australian Capital Territory',NT:'the Northern Territory'}
const count=n=>['no','one','two','three','four','five','six','seven','eight','nine','ten'][n]??String(n)
/** The campaign, from its own record. Each paragraph names its section; a section with nothing recorded is left out. */
export function campaignStory(campaign,{labor,coalition,side}){
 const {days,debate,answers}=campaign,and=new Intl.ListFormat('en-AU')
 if(!days?.length)return []
 const led=days.filter(d=>d.won==='ALP').length,rest=days.length-led
 const tour=(name,key)=>{
  const stops=days.map(d=>d[key]),by=new Map()
  for(const s of stops)by.set(s.state,(by.get(s.state)??0)+1)
  const [top,n]=[...by].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]))[0]
  return name+' campaigned in '+new Set(stops.map(s=>s.seat)).size+' divisions across '+count(by.size)+' states and territories, most often in '+(stateWords[top]??top)+' ('+n+' of '+days.length+' days).'
 }
 const seats=new Map()
 for(const d of days)for(const s of [d.labor,d.coalition])seats.set(s.seat,(seats.get(s.seat)??0)+1)
 const [most,visits]=[...seats].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]))[0]
 const met=days.filter(d=>d.labor.seat===d.coalition.seat)
 const out=[['campaign','The final '+count(Math.round(days.length/7))+' weeks of the campaign ran from '+days[0].date+' to '+days.at(-1).date+'. '+(led===rest?'The two sides led the national news on the same number of days.':(led>rest?'Labor':'The Coalition')+' led the national news on '+Math.max(led,rest)+' of the '+days.length+' days.')],['campaign',tour(labor,'labor')+' '+tour(coalition,'coalition')+(visits>2?' '+most+' received the most visits, with '+visits+'.':'')+(met.length?' The leaders were in the same division on '+(met.length===1?met[0].date+', in '+met[0].labor.seat:count(met.length)+' days')+'.':'')]]
 const mine=side==='COA'?coalition:labor,theirs=side==='COA'?labor:coalition
 const second=days.find(d=>d.title==='Leaders’ debate')
 if(debate){
  const {won,lost}=debate
  out.push(['debate','The leaders debated on '+debate.date+', on '+and.format(debate.topics)+'. '+(won===lost?'The debate was judged a draw.':(won>lost?mine:theirs)+' was judged the winner, taking '+count(Math.max(won,lost))+' of the four topics to '+count(Math.min(won,lost))+'.')])
 }
 if(second)out.push(['debate',(debate?'They met again on ':'The leaders debated on ')+second.date+', when '+(second.won==='ALP'?'Labor':'the Coalition')+' led the national coverage.'])
 for(const a of answers??[])out.push(['policy',a.date,a.title,a.answer])
 return out
}
/** What each partner asked for in the talks. */
export function terms(asks){
 if(!asks?.length)return ''
 const own=a=>a.code==='IND'?'the member for '+a.seats[0]:({GRN:'the Greens',ON:'One Nation',KAP:'Katter’s Australian Party',CSA:'Community Strong',XEN:'Centre Alliance'}[a.code]??a.code)
 return ' During the talks, '+new Intl.ListFormat('en-AU').format(asks.map(a=>own(a)+' sought '+a.ask))+'.'
}
/** Two elections side by side. */
export function compare(a,b){
 const other=new Map(b.rows.map(r=>[r.name,r.winner]))
 return a.rows.filter(r=>other.has(r.name)&&other.get(r.name)!==r.winner).map(r=>({name:r.name,state:r.state,a:r.winner,b:other.get(r.name)})).sort((x,y)=>x.name.localeCompare(y.name))
}
