// Same isolated document as the sandbox tables. Insert run-specific text as
// text nodes, keeping external reference links separate from simulated facts.
function element(parent,tag,text){
 const node=document.createElement(tag)
 if(text!==undefined)node.textContent=text
 parent.append(node)
 return node
}

// Every table is built like the infobox's Senate table: a strip of the party's colour beside its linked name.
function resultsTable(labels,parent,kind=''){
 const wrap=element(parent,'div')
 wrap.className='resultsTable'+kind
 const t=element(wrap,'table')
 const h=element(element(t,'thead'),'tr')
 const lines=[labels.map(label=>{const th=element(h,'th',label);th.scope='col';return th})],keyed=new Set()
 const body=element(t,'tbody')
 return values=>{
  const tr=element(body,'tr'),line=[]
  values.forEach((v,i)=>{
   const {text=v,g,link,bold,delta,sub,italicSub}=v&&typeof v==='object'?v:{text:v}
   if(g>=0){
    // A colour takes a narrow column of its own. Cells without one span both.
    if(!keyed.has(i)){keyed.add(i);for(const l of lines){l[i].colSpan=2;l[i].classList.add('party')}}
    const key=element(tr,'td')
    key.className='key';key.style.background=col(g)
   }
   const cell=element(tr,i?'td':'th')
   if(!i)cell.scope='row'
   if(keyed.has(i)){cell.classList.add('party');if(!(g>=0))cell.colSpan=2}
   if(delta!==undefined)cell.innerHTML=trend(delta)
   else if(link)cell.innerHTML=wl(text,link)
   else if(bold)element(cell,'b',text)
   else cell.textContent=text
   if(sub){cell.append(document.createElement('br'));element(cell,italicSub?'em':'span',sub)}
   line.push(cell)
  })
  lines.push(line)
  return tr
 }
}
const mark=(label,shape)=>'<svg class="wtri" width="11" height="11" viewBox="0 0 11 11" role="img" aria-label="'+label+'">'+shape+'</svg>'
const trend=v=>v>0?mark('Increase','<path d="M5.5 1 10.6 10H.4z" fill="#58c848"/>')+' '+v:v<0?mark('Decrease','<path d="M5.5 10 10.6 1H.4z" fill="#e8301f"/>')+' '+-v:mark('Steady','<rect x="1" y="3.5" width="9" height="4" fill="#4a7fd4"/>')
/** A party in a table: its colour, then its name as a link. */
const party=(code,text)=>{const g=typeof code==='number'?code:GI(code),name=g===4?'Independent':g>=0?P[g].n:text;return {text:text??name,g:g>=0?g:undefined,link:g>=0?name:text??name}}
const shortParty=code=>({ALP:'Labor',COA:'Coalition',ON:'One Nation',GRN:'Greens',IND:'Ind.',XEN:'CA'}[code]||code)

function renderBars(parent,title,items){
 const box=element(parent,'div')
 box.className='wikiBarCard'
 element(box,'h4',title)
 for(const {label,pct,color} of items){
  const row=element(box,'div')
  row.className='wikiBarRow'
  const meta=element(row,'div')
  meta.className='wikiBarMeta'
  element(meta,'span',label)
  element(meta,'span',pct.toFixed(2)+'%')
  const track=element(row,'div')
  track.className='wikiBarTrack'
  const fill=element(track,'div')
  fill.className='wikiBarFill'
  fill.style.width=Math.max(0,Math.min(100,pct))+'%'
  fill.style.background=color
 }
}

function renderElectionText(election,paragraphs,info,defeated,record){
 const {result}=election
 const story=document.getElementById('story')
 const references=new Map([
  ['Parliament of Australia','Parliament of Australia'],
  ['House of Representatives','Australian House of Representatives'],
  ['Senate','Australian Senate'],['hung parliament','Hung parliament'],
  ['minority government','Minority government'],['confidence and supply','Confidence and supply'],
  ['Australian Labor Party','Australian Labor Party'],['Liberal–National Coalition','Coalition (Australia)'],
  ['Greens','Australian Greens'],['One Nation',"Pauline Hanson's One Nation"],
  ['two-party-preferred vote','Two-party-preferred vote'],['2025 federal election','2025 Australian federal election'],
  ['preferential voting','Instant-runoff voting'],['single transferable vote','Single transferable vote'],
  ['Australian Electoral Commission','Australian Electoral Commission'],
  ['Gallagher index','Gallagher index']
 ])
 for(const name of [S.ldr.Labor,S.ldr.Coalition,info.name]){
  if(name&&DATA.leaders.some(l=>l.name===name))references.set(name,name)
 }
 const article='2028 Australian federal election'
 function paragraph(text){
  const p=element(story,'p')
  if(text.startsWith('The '+article)){
   p.append('The ')
   element(p,'b',article)
   text=text.slice(4+article.length)
  }
  while(text){
   let match='',pos=text.length
   for(const key of references.keys()){
    const i=text.indexOf(key)
    if(i!==-1&&i<pos){pos=i;match=key}
   }
   p.append(text.slice(0,pos))
   if(!match)break
   const a=element(p,'a',match)
   a.href='https://en.wikipedia.org/wiki/'+encodeURIComponent(references.get(match).replaceAll(' ','_'))
   a.target='_blank';a.rel='noopener'
   references.delete(match)
   text=text.slice(pos+match.length)
  }
 }
 function heading(id,text,level='h2'){element(story,level,text).id=id}
 const table=(labels,parent=story)=>resultsTable(labels,parent)
 const [lead,house,vote]=paragraphs
 const [closest,local,candidate]=paragraphs.slice(-3)
 paragraph(lead)
 paragraph(house)
 if(record)for(const extra of leadDetails(election,record))paragraph(extra)
 heading('background','Background')
 heading('previous','Previous election','h3')
 paragraph('At the 2025 federal election, the Australian Labor Party, led by Anthony Albanese, was returned for a second term with 55.22% of the two-party-preferred vote. Labor won 94 of the 150 seats in the House of Representatives, the Liberal–National Coalition under Peter Dutton won 43 seats, the Greens won 1 seat, and 12 seats were won by independents and minor parties.')
 heading('composition','Composition of parliament','h3')
 paragraph('Entering the 2028 election, the 48th Parliament opened with Labor holding a commanding 94-seat majority against 43 Coalition MPs and a 13-member crossbench.'+(election.took?' During the parliamentary term, '+(election.side==='ALP'?S.ldr.Labor:S.ldr.Coalition)+' replaced '+election.took+' in a party leadership ballot.':''))
 heading('election-date','Election date','h3')
 paragraph('Under Section 28 of the Constitution, the House of Representatives continues for a maximum of three years from its first sitting, while Section 32 requires writs to be issued within ten days of dissolution. Polling day was fixed for Saturday, 29 April 2028 following a 36-day campaign.')
 heading('timeline','Key dates','h3')
 const addDates=resultsTable(['Date','Event'],story,' words plain')
 for(const row of [
  ['24 March 2028','Dissolution of the 48th Parliament and issue of writs'],
  ['31 March 2028','Close of electoral rolls'],
  ['4 April 2028','Close of candidate nominations'],
  ['17 April 2028','Early voting centres open'],
  ['29 April 2028','Polling day'],
  ['26 May 2028','Return of writs']
 ])addDates(row)
 const seatState=new Map(result.rows.map(r=>[r.name,r.state]))
 const pendulum=D.seats.flatMap(s=>{
  const count=prevTcp({n:s.n})
  if(!count)return []
  const ab=count[0].pct>count[1].pct?count[0].ab:count[1].ab
  const holder=TCP_COA.includes(ab)?'COA':ab==='GVIC'?'GRN':ab
  return [{name:s.n,state:seatState.get(s.n)||'',holder,margin:Math.abs(count[0].pct-count[1].pct)/2}]
 }).sort((a,b)=>a.margin-b.margin).slice(0,10)
 if(pendulum.length){
  heading('pendulum','Pre-election pendulum','h3')
  const details=element(story,'details')
  details.className='seatChanges'
  element(details,'summary','Most marginal seats entering 2028')
  const addPend=table(['Division','2025 holder','2025 margin'],details)
  for(const row of pendulum)addPend([{text:row.name+(row.state?' ('+row.state+')':''),link:'Division of '+row.name},party(row.holder,shortParty(row.holder)),row.margin.toFixed(2)+'%'])
 }
 heading('system','Electoral system')
 paragraph('Members of the House of Representatives were elected from single-member divisions by preferential voting. A party or coalition required 76 seats for an absolute majority.')
 paragraph('Senators were elected by proportional representation using the single transferable vote. Six seats in each state and both seats in each of the two mainland territories were contested.')
 const story28=campaignStory(election.campaign??{},{labor:S.ldr.Labor,coalition:S.ldr.Coalition,side:election.side})
 if(story28.length){
  const part=id=>story28.filter(x=>x[0]===id)
  heading('campaign','Campaign')
  for(const [,text] of part('campaign'))paragraph(text)
  if(part('debate').length){
   heading('debate','Leaders’ debates','h3')
   for(const [,text] of part('debate'))paragraph(text)
  }
  if(part('policy').length){
   heading('policy','Issues','h3')
   const leader=election.side==='COA'?S.ldr.Coalition:S.ldr.Labor
   paragraph(leader+' was pressed on '+count(part('policy').length)+' national questions during the campaign.')
   const add=resultsTable(['Date','Question',leader.split(' ').at(-1)+'’s answer'],story,' words plain')
   for(const [,date,title,answer] of part('policy'))add([date.replace(' April',' Apr'),title,answer])
  }
  if(election.campaign.polls){
   heading('polling','Opinion polling','h3')
   paragraph('Forecasts of the two-party-preferred vote and seats in the House of Representatives, with the election result.')
   const pNote=pollingNote(election.campaign.polls,result.tpp)
   if(pNote)paragraph(pNote)
   const add=table(['Date','Labor','Coalition','Seats (L–C)'])
   const line=(date,tpp,l,c)=>add([date.replace(' April',' Apr'),tpp.toFixed(1)+'%',(100-tpp).toFixed(1)+'%',l+'–'+c])
   for(const p of election.campaign.polls)line(p.date,p.tpp,p.labor,p.coalition)
   line('Result',result.tpp,R.likeCount[0],R.likeCount[1])
  }
  heading('endorsements','Newspaper endorsements','h3')
  paragraph(endorsementSummary(election))
  const addEndorse=resultsTable(['Newspaper','Publisher','Endorsement'],story,' words plain')
  for(const [paper,,pub,who] of endorsementsFor(election))addEndorse([paper,pub,who])
 }
 heading('results','Results')
 heading('house','House of Representatives','h3')
 const govSeats=R.likeCount[R.plan.g]||0,oppSeats=R.likeCount[1-R.plan.g]||0,crossHouse=150-govSeats-oppSeats
 const comp=element(story,'div')
 comp.className='wikiCompBar'
 for(const [label,n,color] of [
  [(R.plan.g===0?'Government (Labor)':'Government (Coalition)')+': '+govSeats,govSeats,col(R.plan.g)],
  [(R.plan.g===0?'Opposition (Coalition)':'Opposition (Labor)')+': '+oppSeats,oppSeats,col(1-R.plan.g)],
  ['Crossbench: '+crossHouse,crossHouse,'#777']
 ]){
  const chip=element(comp,'span',label)
  chip.style.borderLeftColor=color
 }
 paragraph(vote)
 if(record)paragraph(electionNight(election,record))
 const addParty=table(['Party','First preferences','Seats','Change'])
 const groups=P.map((_,g)=>g).filter(g=>R.likeCount[g]||DATA.last[g]).sort((a,b)=>R.likeCount[b]-R.likeCount[a]||R.primary[b]-R.primary[a])
 let rest=0
 for(const g of groups){
  const seats=R.likeCount[g],delta=seats-(DATA.last[g]||0)
  rest+=R.primary[g]
  addParty([party(g,g===4?'Independents':undefined),(R.primary[g]*100).toFixed(2)+'%',{text:seats,bold:true},{delta}])
 }
 if(rest<.99995)addParty(['Other parties',((1-rest)*100).toFixed(2)+'%',{text:0,bold:true},{delta:0}])
 addParty(['Total','100.00%',result.rows.length,''])
 const turnoutText=[...document.querySelectorAll('#box table.wpib tr')].find(tr=>tr.querySelector('th')?.textContent?.trim()==='Turnout')?.querySelector('td')?.textContent?.match(/\d+\.\d+%/)?.[0]
 const coaNote=coalitionBreakdown(result.rows)
 const prefNote=preferenceFlows(result.votes,result.tpp)
 const turnoutNote=turnoutText?'Turnout for the House of Representatives was '+turnoutText+' under compulsory voting.':''
 if(turnoutNote||coaNote||prefNote)paragraph([turnoutNote,coaNote,prefNote].filter(Boolean).join(' '))
 const coaRows=result.rows.filter(r=>r.winner==='COA')
 if(coaRows.length){
  const lnp=coaRows.filter(r=>r.state==='QLD').length,clp=coaRows.filter(r=>r.state==='NT').length,libNat=coaRows.length-lnp-clp
  const addCoa=resultsTable(['Coalition component','Seats'],story,' plain')
  addCoa([{text:'Liberal & National',g:GI('COA')},libNat])
  if(lnp)addCoa([{text:'Liberal National (Qld)',g:GI('COA')},lnp])
  if(clp)addCoa([{text:'Country Liberal (NT)',g:GI('COA')},clp])
  addCoa([{text:'Coalition total',bold:true},{text:coaRows.length,bold:true}])
 }
 paragraph('The Gallagher index of disproportionality for the House of Representatives result was '+gallagherIndex(result.votes,R.likeCount,result.rows.length)+'.')
 const bars=element(story,'div')
 bars.className='wikiBars'
 const byVote=[...groups].sort((a,b)=>R.primary[b]-R.primary[a])
 renderBars(bars,'Popular vote',byVote.slice(0,4).map(g=>({label:P[g].n,pct:R.primary[g]*100,color:col(g)})))
 renderBars(bars,'Two-party-preferred vote',[
  {label:'Labor',pct:result.tpp,color:col(0)},
  {label:'Coalition',pct:100-result.tpp,color:col(1)}
 ])
 renderBars(bars,'Parliament seats',groups.filter(g=>R.likeCount[g]>0).slice(0,4).map(g=>({label:P[g].n,pct:R.likeCount[g]/result.rows.length*100,color:col(g)})))
 heading('states','Results by state and territory','h3')
 const addState=table(['State','ALP','L/NP','GRN','ON','Other'])
 for(const state of ['NSW','VIC','QLD','WA','SA','TAS','ACT','NT']){
  const rows=result.rows.filter(row=>row.state===state),n=code=>rows.filter(row=>row.winner===code).length
  const main=['ALP','COA','GRN','ON'].map(n)
  addState([state,...[...main,rows.length-main.reduce((a,b)=>a+b,0)].map(v=>v||'–')])
 }
 addState(['Total',...[0,1,2,3].map((_,i)=>result.rows.filter(row=>row.winner===['ALP','COA','GRN','ON'][i]).length),result.rows.filter(row=>!['ALP','COA','GRN','ON'].includes(row.winner)).length])
 heading('notable','Seats changing hands','h3')
 const seatMeta=new Map(D.seats.map(s=>[s.n,s]))
 const changes=result.rows.flatMap(row=>{
  const count=prevTcp({n:row.name})
  if(!count)return []
  const ab=count[0].pct>count[1].pct?count[0].ab:count[1].ab
  const previous=TCP_COA.includes(ab)?'COA':ab==='GVIC'?'GRN':ab
  if(previous===row.winner)return []
  const prevMargin=Math.abs(count[0].pct-count[1].pct)/2
  const swing=prevMargin+row.margin
  const held=HELDBY[row.name],orig=seatMeta.get(row.name)?.mem
  const retired=held==='—'||(!held&&(!orig||orig==='—'))
  const prevMember=retired?(orig&&orig!=='—'?orig:''):(held||orig)
  return [{...row,previous,prevMargin,swing,prevMember,retired}]
 }).sort((a,b)=>a.name.localeCompare(b.name))
 paragraph('The winning party or grouping differed from the 2025 result in '+changes.length+' divisions. Liberal and National candidates are grouped as the Coalition. Independents are grouped together.')
 if(changes.length){
  const details=element(story,'details')
  details.className='seatChanges'
  element(details,'summary','Changes by electoral division')
  const add=table(['Division','2025','2028','Swing'],details)
  for(const row of changes)add([
   {text:row.name,link:'Division of '+row.name},
   {...party(row.previous,shortParty(row.previous)+' ('+row.prevMargin.toFixed(1)+'%)'),...(row.prevMember?{sub:row.prevMember,italicSub:row.retired}:{})},
   party(row.winner,shortParty(row.winner)+' ('+row.margin.toFixed(1)+'%)'),
   '+'+row.swing.toFixed(2)+'%'
  ])
  if(changes.some(r=>r.retired))element(details,'p','Members listed in italics did not contest their seat at this election.')
 }
 paragraph(closest)
 const tight=[...result.rows].sort((a,b)=>a.margin-b.margin).slice(0,5)
 if(tight.length){
  const details=element(story,'details')
  details.className='seatChanges'
  element(details,'summary','Five closest divisions')
  const addTight=table(['Division','Winner','Runner-up','Margin'],details)
  for(const r of tight)addTight([{text:r.name+' ('+r.state+')',link:'Division of '+r.name},party(r.winner,shortParty(r.winner)),party(r.runner,shortParty(r.runner)),r.margin.toFixed(2)+'%'])
 }
 heading('division','Division of '+result.local.name,'h3')
 paragraph(local)
 paragraph(candidate)
 const seat=result.local,addVote=resultsTable(['Party','First preferences','Final two'],story,' plain')
 for(const [code,share] of Object.entries(seat.primary).sort((a,b)=>b[1]-a[1])){
  addVote([party(code,GI(code)>=0?undefined:result.names[code]??code),share.toFixed(2)+'%',code===seat.winner?{text:(50+seat.margin).toFixed(2)+'%',bold:true}:code===seat.runner?(50-seat.margin).toFixed(2)+'%':'–'])
 }
 heading('senate','Senate','h3')
 const total=R.senCentral.tot
 const largest=Math.max(...total)
 const parties=S2.groups.map((p,i)=>({name:p.n,n:total[i]})).filter(p=>p.n===largest)
 const govSen=total[R.plan.g]||0,oppSen=total[1-R.plan.g]||0,crossSen=76-govSen-oppSen
 const senBalance=govSen>=39?' The incoming government secured an outright majority in the upper house.':' The government required '+(39-govSen)+' votes from the '+crossSen+'-member crossbench to pass legislation opposed by '+(R.plan.g===0?'the Coalition':'Labor')+' ('+oppSen+' seats).'
 paragraph('Following the half-Senate election for 40 of the 76 seats, '+new Intl.ListFormat('en-AU').format(parties.map(p=>p.name))+' held '+largest+' of the 76 seats'+(parties.length>1?' each':'')+'. '+(largest<39?'No party or coalition held the 39 seats required for a majority.':'')+senBalance)
 if(R.senCentral.st?.length){
  const addSen=table(['Party','Won','Not up','Total'])
  const senOrder=S2.groups.map((_,i)=>i).filter(i=>total[i]||S2.cont[i]).sort((a,b)=>total[b]-total[a])
  let wonSum=0,contSum=0
  for(const i of senOrder){
   const won=R.senCentral.st.reduce((s,st)=>s+(st.won?.[i]||0),0)
   const notUp=S2.cont[i]||0
   wonSum+=won;contSum+=notUp
   const grp=S2.groups[i]
   addSen([{text:grp.n,g:GI(grp.ab)>=0?GI(grp.ab):undefined,link:grp.n},won,notUp,{text:total[i],bold:true}])
  }
  addSen(['Total',wonSum,contSum,76])
 }
 const beaten=defeated.filter(x=>x.name&&x.name!=='—')
 const after=record?aftermathDetails(election,record,defeated):{leaderSection:[],reaction:''}
 if(R.plan.minority||beaten.length||after.leaderSection.length||after.reaction)heading('aftermath','Aftermath')
 if(R.plan.minority){
  heading('formation','Formation of government','h3')
  paragraph(paragraphs[3]+terms(election.asks))
 }
 for(const [idx,sec] of after.leaderSection.entries()){
  heading('leader-loss-'+idx,sec.heading,'h3')
  paragraph(sec.text)
 }
 if(after.reaction){
  heading('reactions','Reactions and aftermath','h3')
  paragraph(after.reaction)
 }
 if(beaten.length){
  heading('defeated','Defeated members','h3')
  paragraph('The divisions of '+beaten.length+' sitting member'+(beaten.length===1?'':'s')+' were won by another party or grouping.')
  const details=element(story,'details')
  details.className='seatChanges'
  element(details,'summary','Members by electoral division')
  const add=table(['Member','Division','Held by','Won by'],details)
  for(const x of beaten)add([x.name,{text:x.seat,link:'Division of '+x.seat},party(x.from,shortParty(P[x.from].ab)),party(x.winner,shortParty(x.winner))])
 }
 heading('see-also','See also')
 const seeList=element(story,'ul')
 seeList.className='wikiSeeAlso'
 for(const [label,target] of [
  ['2025 Australian federal election','2025 Australian federal election'],
  ['Elections in Australia','Elections in Australia'],
  ['Australian Electoral Commission','Australian Electoral Commission'],
  ['Opinion polling for the next Australian federal election','Opinion polling for the next Australian federal election']
 ]){
  const li=element(seeList,'li')
  li.innerHTML=wl(label,target)
 }
 heading('notes','Notes')
 paragraph('This article is a simulated record generated from a single playthrough of electionsimulator2028.au. Seat counts, preferences, Senate totals, and endorsements reflect the simulated campaign rather than a real-world forecast.')
}

const playedOn=at=>new Intl.DateTimeFormat('en-AU',{day:'numeric',month:'short',year:'numeric',hour:'numeric',minute:'2-digit'}).format(new Date(at))
const governed=e=>(e.plan?.g?'Coalition':'Labor')+(e.plan?.minority?' minority':' majority')
// Every campaign finished in this browser, and how it differs from the one on the page.
function renderPast({id,past,open,back}){
 const root=document.getElementById('past'),others=past.filter(p=>p.id!==id),here=past.find(p=>p.id===id)
 if(back){
  const note=document.getElementById('pastNote')
  note.hidden=false
  note.append('You are reading an election played on '+playedOn(here.at)+'. ')
  const button=element(note,'button',back.label)
  button.onclick=back.go
 }
 if(!others.length){
  element(root,'p','Finish another campaign and it will be listed here, ready to read again or compare with this one.')
  return
 }
 const list=element(root,'div'),panel=element(root,'div')
 list.className='pastList'
 panel.id='comparison'
 for(const p of others){
  const e=p.election,row=element(list,'div'),text=element(row,'div')
  element(text,'b',playedOn(p.at)+' · '+(e.member?e.result.local.name:{ALP:'Labor',COA:'Coalition'}[e.side]+' national campaign'))
  element(text,'span',governed(e)+' · Labor '+(e.result.tally.ALP||0)+', Coalition '+(e.result.tally.COA||0))
  const buttons=element(row,'div')
  const compare=element(buttons,'button','Compare'),read=element(buttons,'button','Read')
  compare.setAttribute('aria-pressed','false')
  compare.onclick=()=>{
   for(const b of list.querySelectorAll('[aria-pressed]'))b.setAttribute('aria-pressed',String(b===compare))
   comparePast(panel,p)
   panel.scrollIntoView({block:'nearest'})
  }
  read.onclick=()=>open(p.id)
 }
}
function comparePast(panel,past){
 const now=window.shownElection,then=past.election
 panel.textContent=''
 element(panel,'h3','This election and '+playedOn(past.at))
 const add=resultsTable(['','This election',playedOn(past.at)],panel)
 const both=f=>[f(now),f(then)]
 add(['Government',...both(governed)])
 for(const [name,code] of [['Labor seats','ALP'],['Coalition seats','COA'],['Greens seats','GRN'],['One Nation seats','ON']])add([{text:name,g:GI(code)},...both(e=>e.result.tally[code]||0)])
 add(['Other seats',...both(e=>150-['ALP','COA','GRN','ON'].reduce((n,c)=>n+(e.result.tally[c]||0),0))])
 add(['Labor first preferences',...both(e=>(e.result.votes.ALP||0).toFixed(2)+'%')])
 add(['Coalition first preferences',...both(e=>(e.result.votes.COA||0).toFixed(2)+'%')])
 add(['Labor two-party-preferred',...both(e=>e.result.tpp.toFixed(2)+'%')])
 const changed=compare(now.result,then.result)
 element(panel,'p',changed.length?changed.length+' of the 150 divisions had a different winner.':'Every division had the same winner.')
 if(changed.length){
  const details=element(panel,'details')
  details.className='seatChanges'
  element(details,'summary','Differences by electoral division')
  const line=resultsTable(['Division','This election',playedOn(past.at)],details)
  for(const row of changed)line([{text:row.name,link:'Division of '+row.name},party(row.a,shortParty(row.a)),party(row.b,shortParty(row.b))])
 }
}
// One page that opens anywhere: styles and pictures go inside it, and it says what it is.
async function articleFile(){
 const page=document.documentElement.cloneNode(true)
 page.querySelectorAll('.wikiView').forEach(n=>{n.hidden=false})
 page.querySelectorAll('script,base,.wikiHeader nav,.contentsMenu,#pastArticle,#pastNote,#warning,.pmacts,.pmflt,[data-ibdl]').forEach(n=>n.remove())
 page.querySelectorAll('#story h2 button').forEach(b=>b.replaceWith(b.textContent))
 page.querySelectorAll('#story [hidden]').forEach(n=>{n.hidden=false})
 const styles=await Promise.all([...document.querySelectorAll('link[rel=stylesheet]')].map(l=>fetch(l.href).then(r=>r.text())))
 page.querySelectorAll('link').forEach(n=>n.remove())
 const own=[...page.querySelectorAll('style')].map(n=>{const text=n.textContent;n.remove();return text})
 const style=document.createElement('style')
 style.textContent=[...styles,...own].join('\n').replace(/@font-face\s*\{[^}]*\}/g,'')
 page.querySelector('head').append(style)
 const seen=new Map(),inline=src=>{
  if(!seen.has(src))seen.set(src,fetch(new URL(src,document.baseURI)).then(r=>{if(!r.ok)throw 0;return r.blob()}).then(b=>new Promise((done,fail)=>{const f=new FileReader();f.onload=()=>done(f.result);f.onerror=fail;f.readAsDataURL(b)})).catch(()=>''))
  return seen.get(src)
 }
 await Promise.all([...page.querySelectorAll('img')].map(async img=>{
  const src=img.getAttribute('src')
  if(!src||src.startsWith('data:'))return
  img.removeAttribute('srcset');img.removeAttribute('loading')
  const data=await inline(src)
  if(data)img.src=data;else img.remove()
 }))
 const title=document.createElement('title')
 title.textContent='2028 Australian federal election (simulated)'
 page.querySelector('head').append(title)
 const note=document.createElement('p')
 note.className='exportNote'
 note.textContent='Simulated history from electionsimulator2028.au. This is a game’s result, not a Wikipedia article or a prediction.'
 page.querySelector('#reader').prepend(note)
 page.querySelectorAll('.attribution').forEach(n=>{n.textContent='Simulated history'})
 return new Blob(['<!doctype html>\n'+page.outerHTML],{type:'text/html'})
}
function setupExport(){
 for(const button of document.querySelectorAll('[data-article]'))button.onclick=async()=>{
  const text=button.textContent
  button.disabled=true;button.textContent='Preparing…'
  try{
   const link=document.createElement('a')
   link.href=URL.createObjectURL(await articleFile())
   link.download='2028-australian-federal-election.html'
   link.click()
   setTimeout(()=>URL.revokeObjectURL(link.href),10000)
  }catch{document.getElementById('warning').textContent='The article could not be downloaded.'}
  button.disabled=false;button.textContent=text
  document.querySelectorAll('.wikiHeader details').forEach(d=>{d.open=false})
 }
}

function setupContents(){
 const mobile=matchMedia('(max-width:600px)')
 const sections=new Map()
 for(const h of document.querySelectorAll('#story h2')){
  const title=h.textContent,children=[]
  for(let n=h.nextElementSibling;n&&n.tagName!=='H2';n=n.nextElementSibling)children.push(n)
  const expand=open=>{
   h.firstElementChild?.setAttribute('aria-expanded',String(open))
   children.forEach(n=>n.hidden=!open)
  }
  const update=()=>{
   h.textContent=title
   if(mobile.matches){
    h.textContent=''
    const button=element(h,'button',title)
    button.onclick=()=>expand(button.getAttribute('aria-expanded')==='false')
   }
   expand(true)
  }
  mobile.addEventListener('change',update)
  update()
  for(const n of [h,...children])sections.set(n,expand)
 }
 const menus=document.querySelectorAll('.wikiHeader details')
 const close=()=>menus.forEach(m=>m.open=false)
 for(const menu of document.querySelectorAll('.contentsMenu .readerMenu')){
  for(const h of menu.closest('.wikiView').querySelectorAll('.wikiHeader h1,#story h2,#story h3')){
   const link=element(menu,'button',h.textContent)
   link.dataset.jump=h.id
   link.className=h.localName
  }
 }
 for(const menu of menus)menu.addEventListener('toggle',()=>{
  if(menu.open)menus.forEach(m=>{if(m!==menu)m.open=false})
 })
 document.addEventListener('click',e=>{
  const link=e.target.closest('[data-jump],[data-export]')
  if(e.target.closest('[data-article]'))return
  if(!e.target.closest('.wikiHeader details')||link)close()
  if(!link)return
  if(link.dataset.export){document.querySelector('[data-ibdl]')?.click();return}
  const target=document.getElementById(link.dataset.jump)
  sections.get(target)?.(true)
  target.tabIndex=-1
  target.focus({preventScroll:true})
  target.scrollIntoView()
 })
 document.addEventListener('keydown',e=>{
  const menu=document.querySelector('.wikiHeader details[open]')
  if(menu&&e.key==='Escape'){
   e.stopImmediatePropagation()
   close()
   menu.querySelector('summary').focus()
  }
 })
}
