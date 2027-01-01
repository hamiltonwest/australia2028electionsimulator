// Runs in the isolated reader, after the sandbox declarations (wikiBuild.mjs).
const natCentral=()=>R.primary, tppTeams=()=>[0,1], twoPP=()=>({a:R.tpp/100})
const byeBoxesHTML=()=>'' // No sandbox pre-election by-elections in a local run.
function finalRecord({seed,result,side,leader,member,plan:agreed}){
 const {rows,tally,votes,tpp,local}=result
 const seats=new Map(rows.map(row=>[row.name,row]))
 const likely=D.seats.map(s=>GI(seats.get(s.n)?.winner))
 const likeCount=P.map(p=>tally[p.ab]||0)
 if(seats.size!==150||likely.some(i=>i<0)||likeCount.reduce((a,b)=>a+b,0)!==150)
  throw Error('Incomplete election result')
 const primary=P.map(p=>(votes[p.ab]||0)/100)
 const group={ALP:'Labor',COA:'Coalition',GRN:'Greens',ON:'One Nation',CSA:'Community Strong',KAP:'Katter’s Australian'}[side]
 if(group&&leader)S.ldr[group]=leader
 if(member){
  HELDBY[local.name]=member
  if(member===leader){
   const candidate=DATA.leaders.find(l=>l.name===member&&l.party===group)
   if(candidate)candidate.seat=local.name+' ('+local.state+')'
  }
 }
 LS={days:DATA.days-21} // 29 April, three weeks before the sandbox default.
 // Mirror the central Senate count in engine.js, with this House's weighted vote.
 const tot=S2.cont.slice()
 const st=S2.states.map((_,k)=>{
  const trace=[],r=ENGINE.senCount(ENGINE.senShares(D,S,primary,k,null,0),S2.seats[k],S2,trace)
  r.won.forEach((v,g)=>tot[g]+=v)
  return {...r,trace}
 })
 const plan=agreed??formation(rows,tpp,seed)
 const gov={la:0,ca:0,lg:0,co:0}
 gov[plan.g?(plan.minority?'co':'ca'):(plan.minority?'lg':'la')]=1
 window.APP={govOv:plan.g}
 const dist=likeCount.map(med=>({med,p95:med}))
 R={likely,likeCount,dist,primary,tpp,senState:[],senCentral:{tot,st},gov,plan}
}
// One election has one future. The archive fixes its starting point; an article first read
// before there was an archive keeps the one it was given then.
function historyFor(election,version,salt){
 const {scenario,seed,member,leader,result}=election
 const signature=JSON.stringify([scenario,seed,member,leader,result.local.name,R.likely,R.primary,R.tpp,...(election.plan?[election.plan]:[])])
 let hash=2166136261
 for(const ch of signature)hash=Math.imul(hash^ch.charCodeAt(0),16777619)>>>0
 const key=version+'wiki1_'+seed+'_'+hash
 let saved
 try{saved=JSON.parse(localStorage.getItem(key))}catch{}
 window.revisiting=!!saved
 RUNNO=saved?.salt??salt
 if(saved?.enrol)EL_ENROL.set(R,saved.enrol)
 try{localStorage.setItem(key,JSON.stringify({version:1,salt:RUNNO,enrol:elEnrol(R)}))}catch{}
}
// One article at a time. The browser's tabs outside the page choose which.
window.showView=view=>{
 for(const page of document.querySelectorAll('.wikiView'))page.hidden=page.dataset.view!==view
 document.querySelectorAll('.wikiHeader details').forEach(d=>{d.open=false})
 window.scrollTo(0,0)
}
window.readElection=(election,version,archive)=>{
 finalRecord(election)
 historyFor(election,version,archive.salt)
 document.getElementById('box').innerHTML=renderArticle()
 const info=window.__pmInfo
 const retained=new Set(info.keep.map(row=>row[0]))
 window.shownElection={...election,plan:R.plan}
 const defeated=D.seats.flatMap((s,i)=>R.likely[i]!==gOf(s)?[{name:HELDBY[s.n]||s.mem,seat:s.n,winner:election.result.rows.find(row=>row.name===s.n).winner,from:gOf(s)}]:[])
 info.lost=[...new Set([...info.lost,...defeated.map(x=>x.name)])].filter(n=>n&&n!=='—'&&!retained.has(n))
 const lostSet=new Set(info.lost)
 const leaderRoles=[[S.ldr.Labor,'Prime Minister'],[S.ldr.Coalition,'Leader of the Opposition'],[S.ldr.Greens,'Greens leader'],[S.ldr['One Nation'],'One Nation leader']]
 const leaderLosses=leaderRoles.flatMap(([name,role])=>{
  if(!name||!lostSet.has(name))return []
  const hit=defeated.find(d=>d.name===name)
  const cand=DATA.leaders.find(l=>l.name===name)
  const seat=hit?.seat||cand?.seat?.split(' (')[0]
  if(!seat)return []
  const row=election.result.rows.find(r=>r.name===seat)
  return [{name,role,seat,winner:hit?.winner||row?.winner||'',winnerName:row?.winnerName||''}]
 })
 if(leaderLosses.length){
  for(const tr of document.querySelectorAll('#box table.wpib tr')){
   const head=tr.querySelector('th')?.textContent?.trim()
   if(head!=="Leader's seat"&&head!=='Leader’s seat')continue
   for(const td of tr.querySelectorAll('td')){
    if(leaderLosses.some(l=>td.textContent.includes(l.seat))&&!td.querySelector('.wlost')){
     const note=document.createElement('span')
     note.className='wlost'
     note.textContent=' (lost seat)'
     td.append(note)
    }
   }
  }
 }
 const senator=info.chamber==='sen'&&SENBY[info.name]
 const lostSenate=senator&&!senFate(senator).cont&&!senFate(senator).hold
 const plan=R.plan
 const partners=plan.partners.map(x=>({g:GI(x.code),n:x.seats.length}))
 info.pt=partners.length?{g:partners.length===1?partners[0].g:4,n:plan.total-R.likeCount[plan.g],co:false,partners}:null
 let pending=lostSenate||!info.name||info.chamber==='none'||info.lost.includes(info.name)
 const originalLeader=info.name
 const after=document.querySelector('.wpmr p')
 if(pending&&plan.minority){
  const next=successor(info)
  if(next){
   const [name,,seat,st]=next
   Object.assign(info,{name,seat,st,chamber:'mp',real:true,nat:false})
   if(info.dep===name)info.dep=''
   if(plan.g===1)info.libLeader=name
   after.innerHTML=wl(name)+'<br>'+wl(plan.g?'Liberal–National Coalition':'Labor')
   pending=false
  }
 }
 if(plan.minority&&!pending){
  after.querySelector('.pmp')?.remove()
  const note=document.createElement('span')
  note.className='pmp'
  note.textContent=' (minority government)'
  after.append(note)
 }
 if(pending){
  document.querySelector('.wpmr p').textContent='Pending'
  document.getElementById('ministersIntro').hidden=true
 }
 document.querySelector('.pollink')?.closest('tr')?.remove()
 const previous=prevTcp({n:election.result.local.name})?.map(({ab,pct})=>({code:TCP_COA.includes(ab)?'COA':ab==='GVIC'?'GRN':ab,pct}))
 const record={plan,replaced:originalLeader!==info.name?originalLeader:null,counts:R.likeCount,last:DATA.last,previous,tpp25:TPP25,labor:S.ldr.Labor,coalition:S.ldr.Coalition,pm:pending?'':info.name,senate:R.senCentral.tot,leaderLosses}
 const paragraphs=report(election,record)
 renderElectionText(election,paragraphs,info,defeated,record)
 document.getElementById('future').innerHTML=pending?'The incoming prime minister had yet to be confirmed.':window.pmListHTML(info)
 renderPast(archive)
 setupContents()
 setupExport()
}
