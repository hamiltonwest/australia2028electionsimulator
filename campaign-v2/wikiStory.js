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
 const winSeats=plan.g===0?a:c
 const swing=tpp-tpp25
 const landslide=!plan.minority&&(winSeats>=88||(winSeats>=82&&Math.abs(swing)>=4.5))
 const narrow=!plan.minority&&winSeats<=78
 const lead='The 2028 Australian federal election was held on Saturday, 29 April 2028, to elect members of the 49th Parliament of Australia. All 150 seats in the House of Representatives and 40 of the 76 seats in the Senate were contested.'
 const incumbent='The incumbent Australian Labor Party, led by Prime Minister '+labor+(election.took&&side==='ALP'?', who had replaced '+election.took+' in a leadership ballot':'')
 const opposition='the Liberal–National Coalition, led by '+coalition+(election.took&&side==='COA'?', who had replaced '+election.took+' as Liberal leader':'')
 const govt=plan.g===0?'Labor':'The Coalition'
 const outcomeText=plan.minority?'The election resulted in a hung parliament. '+govt+' formed a minority government'+(plan.g===0?' for a third consecutive term.':', ending six years of Labor government.'):
  plan.g===0?incumbent+', was returned for a third consecutive term'+(landslide?' in a landslide':narrow?', narrowly retaining its majority':'')+', defeating '+opposition+'.':
  'The Australian Labor Party government of '+labor+' was defeated by '+opposition+(landslide?' in a landslide':narrow?' by a narrow margin':'')+'. Labor had held office since 2022.'
 const support=plan.partners.length?' '+govt+' secured confidence and supply from '+agreement(plan,names)+', bringing its support to '+plan.total+' members.':''
 const speaker=plan.speaker?' With the House evenly divided, the election of a Speaker from outside the government bloc gave it a 75–74 advantage on the floor.':''
 const majority=a===76||c===76?' The government won exactly the 76 seats required for a majority.':''
 const succession=pm?replaced?' After '+replaced+' lost their seat, '+pm+' was elected party leader and became prime minister.':' '+pm+(pm===labor?' continued as':' became')+' prime minister.':' The succession to the prime ministership remained unresolved.'
 const otherCross=150-a-c-g-o
 const crossTail=otherCross>0?', with '+otherCross+' won by independents and minor parties':''
 const house='Labor won '+a+' seats, '+change(a,last[0])+'. The Coalition won '+c+', '+change(c,last[1])+'. Of the '+(150-a-c)+' seats won outside the two major groups, '+g+' went to the Greens and '+o+' to One Nation'+crossTail+'.'+majority+(plan.minority?'':succession)
 const vote='On first preferences, Labor received '+pct(votes.ALP||0)+' of the national vote and the Coalition received '+pct(votes.COA||0)+'. After the distribution of preferences, Labor recorded '+pct(tpp)+' of the national two-party-preferred vote'+(Math.abs(swing)<.005?', unchanged from 2025.':', a swing of '+Math.abs(swing).toFixed(2)+' percentage points towards '+(swing>0?'Labor':'the Coalition')+' since 2025.')+((a>=76&&tpp<50)||(c>=76&&tpp>50)?' The party grouping with a majority of seats received less than half of the two-party-preferred vote.':'')
 const closest=rows.reduce((x,y)=>x.margin<y.margin?x:y)
 const tightCount=rows.filter(r=>r.margin<1).length
 const close='The closest contest was in '+closest.name+' ('+closest.state+'), where '+party(closest.winner)+' defeated '+party(closest.runner)+' by a margin of '+closest.margin.toFixed(2)+' percentage points.'+(tightCount>1?' Across the country, '+tightCount+' divisions were decided by margins of less than one percentage point.':'')
 const candidate=member||(election.campaign?.polls&&election.leader)||'The local candidate'
 const comparison=previous?.find(x=>x.code===l.winner)
 const delta=comparison&&previous.some(x=>x.code===l.runner)?50+l.margin-comparison.pct:0
 const local='In '+l.name+' ('+l.state+'), '+party(l.winner)+' defeated '+party(l.runner)+' with '+pct(50+l.margin)+' of the two-candidate-preferred vote, a margin of '+l.margin.toFixed(2)+' percentage points.'+(Math.abs(delta)>=.005?' The swing towards '+party(delta>0?l.winner:l.runner)+' was '+Math.abs(delta).toFixed(2)+' percentage points.':'')
 const action={open:'issued an open how-to-vote card',greens:'reached a preference agreement with the Greens',independent:'reached a preference agreement with an independent',onenation:'reached a preference agreement with One Nation',labor:'reached a preference agreement with Labor',coalition:'reached a preference agreement with the Coalition'}[deal]
 const personal=candidate+(l.winner===side?' won the seat':l.runner===side?' was defeated in the final count':' was eliminated before the final two')+' after receiving '+pct(l.primary[side]||0)+' of first preferences.'+(action?' During the campaign, '+candidate+' '+action+'.':'')+(booth?' The strongest polling booth for '+candidate+' after preferences was '+booth.replace(' · ',' at ')+'.':'')
 return [lead+' '+outcomeText,house,vote,...(plan.minority?[(support+speaker+succession).trim()]:[]),close,local,personal]
}

export function leadDetails(election,record){
 const {result:{votes,tpp,names}}=election
 const {plan,counts:[a,c,g,o],senate,leaderLosses=[]}=record
 const bits=[]
 if(!plan.minority&&plan.g===0&&a>94)bits.push('Labor surpassed its 2025 result of 94 seats, setting a new record for a single party in the House of Representatives.')
 else if(!plan.minority&&plan.g===0)bits.push('It was the first time Labor had won three consecutive federal elections since the Hawke–Keating government.')
 if(c<43)bits.push('The Coalition fell below its 2025 tally of 43 seats, recording its lowest seat total since the Liberal Party’s formation in 1944.')
 else if(plan.g===1&&!plan.minority&&c>=90)bits.push('It was the Coalition’s strongest House result since winning 90 seats in 2013.')
 if((a>=76&&tpp<50)||(c>=76&&tpp>50))bits.push('The incoming government won a House majority despite finishing behind on the national two-party-preferred vote.')
 const major=(votes.ALP||0)+(votes.COA||0)
 if(major>0&&major<68.3)bits.push('The combined major-party first-preference vote of '+major.toFixed(2)+'% fell below the 2022 low of 68.3%, while minor parties and independents won '+(100-major).toFixed(2)+'%.')
 const cross=150-a-c
 if(cross>=12)bits.push('A '+cross+'-member crossbench was returned to the lower house, including '+g+' Greens and '+o+' One Nation MPs.')
 const partyName=code=>({ALP:'Labor',COA:'Coalition',GRN:'Greens',ON:'One Nation'}[code]||names[code]||code)
 for(const loss of leaderLosses){
  const precedent=loss.role==='Prime Minister'
   ?', becoming only the third sitting Prime Minister since Federation—after Stanley Bruce in 1929 and John Howard in 2007—to lose their own seat'
   :loss.role==='Leader of the Opposition'
    ?', becoming only the second federal Opposition Leader in Australian history—after Peter Dutton in 2025—to lose their own seat at a general election'
    :''
  bits.push(loss.name+' ('+loss.role+') lost the seat of '+loss.seat+' to '+partyName(loss.winner)+precedent+'.')
 }
 const out=[]
 if(bits.length)out.push(bits.join(' '))
 if(senate?.length){
  const govSeats=senate[plan.g]||0,oppSeats=senate[1-plan.g]||0,crossSeats=76-govSeats-oppSeats
  const govt=plan.g===0?'Labor':'the Coalition',opp=plan.g===0?'the Coalition':'Labor'
  if(govSeats>=39)out.push('In the Senate, '+govt+' won '+govSeats+' of the 76 seats, securing an outright upper-house majority.')
  else out.push('In the Senate, '+govt+' held '+govSeats+' of the 76 seats and '+opp+' held '+oppSeats+', leaving the government needing '+(39-govSeats)+' votes from the '+crossSeats+'-member crossbench to pass legislation opposed by the Opposition.')
 }
 return out
}

export function electionNight(election,record){
 const {result:{tpp}}=election
 const {plan,counts:[a,c],labor,coalition,leaderLosses=[]}=record
 const winSeats=plan.g===0?a:c
 const govt=plan.g===0?'Labor':'the Coalition'
 const loser=plan.g===0?coalition:labor,winner=plan.g===0?labor:coalition
 const loserLost=leaderLosses.some(l=>l.name===loser)
 if(plan.minority)return 'With neither major grouping reaching the 76-seat threshold on election night, the outcome remained undecided pending formal negotiations with the crossbench.'
 if(winSeats<=78)return 'Counting in several marginal divisions continued for days after polling day before '+govt+'’s narrow majority was confirmed, with '+winner+' claiming victory only after late postal and declaration votes were tallied.'
 if(winSeats>=88)return 'With a decisive national swing evident shortly after 8:00 pm AEST, television networks projected a '+govt+' victory within hours of polls closing in the eastern states. '+loser+' conceded defeat later that evening and announced they would step down as party leader.'
 return 'Counting on election night showed a clear lead for '+govt+' ('+(plan.g===0?tpp:100-tpp).toFixed(2)+'% two-party-preferred), with '+loser+' conceding defeat around 10:30 pm AEST'+(loserLost?' after losing their own seat':'')+' and '+winner+' claiming victory later that night.'
}

export function coalitionBreakdown(rows){
 const coa=rows.filter(r=>r.winner==='COA')
 if(!coa.length)return ''
 const lnp=coa.filter(r=>r.state==='QLD').length
 const clp=coa.filter(r=>r.state==='NT').length
 const rest=coa.length-lnp-clp
 const parts=[]
 if(lnp)parts.push(lnp+' by the Liberal National Party in Queensland')
 if(clp)parts.push(clp+' by the Country Liberal Party in the Northern Territory')
 if(rest)parts.push(rest+' by Liberal and National members in the remaining states and territories')
 return 'Of the Coalition’s '+coa.length+' seats, '+new Intl.ListFormat('en-AU').format(parts)+'.'
}

export function preferenceFlows(votes,tpp){
 const alp=votes.ALP||0,coa=votes.COA||0,minor=100-alp-coa
 if(minor<=1)return ''
 const raw=50+((2*tpp-100)-(alp-coa))/(2*minor)*100
 const toAlp=Math.max(5,Math.min(95,raw))
 return 'After the distribution of preferences from minor parties and independents, an estimated '+toAlp.toFixed(1)+'% of non-major-party preferences flowed to Labor and '+(100-toAlp).toFixed(1)+'% to the Coalition.'
}

export function pollingNote(polls,tpp){
 if(!polls?.length)return ''
 const last=polls.at(-1).tpp,diff=tpp-last
 if(Math.abs(diff)>=2.5){
  return 'Final published opinion polling underestimated '+(diff>0?'Labor':'the Coalition')+'’s national two-party-preferred vote by '+Math.abs(diff).toFixed(1)+' percentage points, echoing earlier polling misses such as 1993 and 2019.'
 }
 if(Math.abs(diff)<=1)return 'Final published opinion polling closely tracked the national two-party-preferred outcome within one percentage point.'
 return ''
}

export function gallagherIndex(votes,counts,totalSeats){
 if(!totalSeats)return '0.00'
 const keys=['ALP','COA','GRN','ON']
 let sum=0,vRest=100,sRest=totalSeats
 for(const [i,code] of keys.entries()){
  const vp=votes[code]||0,sp=(counts[i]||0)/totalSeats*100
  vRest-=vp;sRest-=counts[i]||0
  sum+=(vp-sp)**2
 }
 sum+=(Math.max(0,vRest)-Math.max(0,sRest/totalSeats*100))**2
 return Math.sqrt(0.5*sum).toFixed(2)
}

export function endorsementsFor(election){
 const tpp=election.result.tpp
 return [
  ['The Australian','National','News Corp',tpp>=54.5?'Labor':'Coalition'],
  ['Australian Financial Review','National','Nine Entertainment',tpp>=55.5?'Labor':'Coalition'],
  ['The Sydney Morning Herald','Sydney','Nine Entertainment',tpp<=47.5?'Coalition':'Labor'],
  ['The Age','Melbourne','Nine Entertainment',tpp<=46.5?'No endorsement':'Labor'],
  ['Herald Sun','Melbourne','News Corp',tpp>=56?'Labor':'Coalition'],
  ['The Daily Telegraph','Sydney','News Corp',tpp>=54?'Labor':'Coalition'],
  ['The Courier-Mail','Brisbane','News Corp',tpp>=53.5?'Labor':'Coalition'],
  ['The Mercury','Hobart','News Corp','No endorsement'],
  ['The West Australian','Perth','Seven West Media',tpp>=52?'Labor':'Coalition'],
  ['Guardian Australia','National','Guardian Media',tpp<=45?'No endorsement':'Labor']
 ]
}

export function endorsementSummary(election){
 const rows=endorsementsFor(election)
 const alp=rows.filter(r=>r[3]==='Labor').length
 const coa=rows.filter(r=>r[3]==='Coalition').length
 if(alp>coa)return 'Major metropolitan and national mastheads leaned towards Labor in the final week of the campaign, citing cost-of-living relief and incumbency stability, while conservative outlets backing the Coalition focused on economic management.'
 if(coa>alp)return 'Most major commercial mastheads endorsed the Coalition, arguing for fiscal restraint and stronger economic management, while Labor retained backing from progressive and Nine metropolitan titles on climate and social policy.'
 return 'Editorial endorsements were evenly divided across major Australian mastheads, with several outlets declining to endorse either major party.'
}

export function aftermathDetails(election,record,defeated){
 const {result:{rows,names}}=election
 const {plan,counts:[a,c],labor,coalition,leaderLosses=[]}=record
 const partyName=code=>({ALP:'Labor',COA:'the Coalition',GRN:'Greens',ON:'One Nation',IND:'an independent'}[code]||names[code]||code)
 const leaderSection=leaderLosses.map(loss=>{
  const extra=loss.role==='Prime Minister'
   ?' It marked only the third time since Federation that a sitting Prime Minister lost their own seat.'
   :loss.role==='Leader of the Opposition'
    ?' It was only the second time in federal history that an Opposition Leader was defeated in their own division.'
    :''
  return {
   heading:'Defeat of '+loss.name,
   text:loss.name+', '+loss.role+', was defeated in '+loss.seat+' by '+partyName(loss.winner)+' candidate'+(loss.winnerName?' '+loss.winnerName:'')+', becoming one of the highest-profile casualties of the election.'+extra
  }
 })
 const stateSwings=['NSW','VIC','QLD','WA','SA'].map(st=>{
  const stRows=rows.filter(r=>r.state===st)
  const share=stRows.length?stRows.filter(r=>r.winner===(plan.g===0?'ALP':'COA')).length/stRows.length:0
  return {st,share,n:stRows.length}
 }).sort((x,y)=>y.share-x.share)
 const top=stateSwings[0],bot=stateSwings.at(-1)
 const winSeats=plan.g===0?a:c
 const loser=plan.g===0?coalition:labor,loserParty=plan.g===0?'the Coalition':'Labor'
 const reactionBits=[]
 if(winSeats>=85&&!plan.minority)reactionBits.push('Following the heavy defeat, '+loser+' faced immediate pressure over '+loserParty+'’s leadership and post-election direction.')
 else if(plan.minority)reactionBits.push('The hung parliament prompted calls within both major parties to review their campaign strategies and relationships with minor parties and independents.')
 if(top&&bot&&top.n&&bot.n&&top.share!==bot.share)reactionBits.push('Regionally, '+(stateWords[top.st]??top.st)+' delivered the incoming government’s strongest share of seats, while '+(stateWords[bot.st]??bot.st)+' proved more resistant to the national trend.')
 const beatenCount=defeated.filter(x=>x.name&&x.name!=='—').length
 if(beatenCount)reactionBits.push('In total, '+beatenCount+' sitting member'+(beatenCount===1?'':'s')+' lost '+(beatenCount===1?'their seat':'their seats')+' to a rival party or independent challenger.')
 const winnerName=plan.g===0?labor:coalition
 reactionBits.push('Internationally, leaders including the Prime Ministers of New Zealand and the United Kingdom and the President of the United States issued statements congratulating '+winnerName+' on the outcome.')
 return {leaderSection,reaction:reactionBits.join(' ')}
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
