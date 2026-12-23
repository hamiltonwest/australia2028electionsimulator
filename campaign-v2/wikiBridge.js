// Runs in the isolated reader, after the sandbox declarations (wikiBuild.mjs).
const natCentral=()=>R.primary, tppTeams=()=>[0,1], twoPP=()=>({a:R.tpp/100})
const byeBoxesHTML=()=>'' // No sandbox pre-election by-elections in a local run.
function finalRecord({seed,result,side,leader,member}){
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
 const plan=formation(rows,tpp,seed)
 const gov={la:0,ca:0,lg:0,co:0}
 gov[plan.g?(plan.minority?'co':'ca'):(plan.minority?'lg':'la')]=1
 window.APP={govOv:plan.g}
 const dist=likeCount.map(med=>({med,p95:med}))
 R={likely,likeCount,dist,primary,tpp,senState:[],senCentral:{tot,st},gov,plan}
}
// A replay of the same seed may produce a different House. Identify the count
// as well as the campaign, and never inject stored markup into the document.
function historyFor(election,version){
 const {scenario,seed,member,leader,result}=election
 const signature=JSON.stringify([scenario,seed,member,leader,result.local.name,R.likely,R.primary,R.tpp])
 let hash=2166136261
 for(const ch of signature)hash=Math.imul(hash^ch.charCodeAt(0),16777619)>>>0
 const key=version+'wiki1_'+seed+'_'+hash
 let saved
 try{saved=JSON.parse(localStorage.getItem(key))}catch{}
 window.revisiting=!!saved
 RUNNO=saved?.salt??crypto.getRandomValues(new Uint32Array(1))[0]
 if(saved?.enrol)EL_ENROL.set(R,saved.enrol)
 const state={version:1,salt:RUNNO,enrol:elEnrol(R),selected:saved?.selected||0,latest:saved?.latest||0}
 return {state,save(){
  try{localStorage.setItem(key,JSON.stringify(state))}
  catch{document.getElementById('warning').textContent='Timeline changes will last only until this page closes.'}
 }}
}
function futureArticle(info,history,pending){
 const future=document.getElementById('future'),restore=document.getElementById('restore')
 const {state,save}=history
 state.inputs=info
 if(pending){
  future.textContent='The incoming prime minister had yet to be confirmed.'
  save()
  return
 }
 function show(){
  future.innerHTML=window.pmListHTML({...info,_reroll:state.selected})
  future.querySelector('.pmacts')?.append(restore)
  restore.hidden=!state.selected
  save()
 }
 // Keep the sandbox filters, notes and download handlers. Control the variation
 // here so restoring the original never overwrites or repeats the latest roll.
 document.addEventListener('click',e=>{
  const reroll=e.target.closest('[data-pmreroll]')
  if(!reroll&&e.target!==restore)return
  e.stopImmediatePropagation()
  window.revisiting=!reroll
  state.selected=reroll?++state.latest:0
  show()
  future.querySelector('[data-pmreroll]')?.focus({preventScroll:true})
 },true)
 show()
}
window.readElection=(election,version)=>{
 finalRecord(election)
 const history=historyFor(election,version)
 document.getElementById('box').innerHTML=renderArticle()
 const info=window.__pmInfo
 const retained=new Set(info.keep.map(row=>row[0]))
 const defeated=D.seats.filter((s,i)=>R.likely[i]!==gOf(s)).map(s=>HELDBY[s.n]||s.mem)
 info.lost=[...new Set([...info.lost,...defeated])].filter(n=>n&&n!=='—'&&!retained.has(n))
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
  document.querySelector('#ministers + small + p').hidden=true
 }
 document.querySelector('.pollink')?.closest('tr')?.remove()
 const previous=prevTcp({n:election.result.local.name})?.map(({ab,pct})=>({code:TCP_COA.includes(ab)?'COA':ab==='GVIC'?'GRN':ab,pct}))
 const paragraphs=report(election,{plan,replaced:originalLeader!==info.name?originalLeader:null,counts:R.likeCount,last:DATA.last,previous,tpp25:TPP25,labor:S.ldr.Labor,coalition:S.ldr.Coalition,pm:pending?'':info.name})
 const story=document.getElementById('story')
 paragraphs.forEach((text,i)=>{
  if(i===3||i===paragraphs.length-3){
   const title=document.createElement('h2')
   const notable=i===paragraphs.length-3
   title.id=notable?'notable':'formation';title.textContent=notable?'Notable results':'Formation of government';story.append(title)
  }
  const p=document.createElement('p')
  if(i===0){
   const name=document.createElement('b')
   name.textContent='2028 Australian federal election'
   p.append('The ',name,text.slice(4+name.textContent.length))
  }else p.textContent=text
  story.append(p)
 })
 new ResizeObserver(([entry])=>{
  story.style.setProperty('--story-height',Math.ceil(entry.contentRect.height)+'px')
 }).observe(story)
 document.querySelectorAll('[data-jump]').forEach(link=>link.onclick=()=>{
  const target=document.getElementById(link.dataset.jump)
  // A sticky section's visual position may be far below its natural
  // position when jumping back from the list.
  if(story.contains(target))document.querySelector('.electionColumns').scrollIntoView()
  target.tabIndex=-1;target.focus({preventScroll:true});target.scrollIntoView()
 })
 futureArticle(info,history,pending)
}
