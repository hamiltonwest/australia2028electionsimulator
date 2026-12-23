// Runs in the isolated reader, after the sandbox declarations (wikiBuild.mjs).
const natCentral=()=>R.primary, tppTeams=()=>[0,1], twoPP=()=>({a:R.tpp/100})
const byeBoxesHTML=()=>'' // No sandbox pre-election by-elections in a local run.
function finalRecord({result,side,leader,member}){
 const {rows,tally,votes,tpp,local}=result
 const seats=new Map(rows.map(row=>[row.name,row]))
 const likely=D.seats.map(s=>GI(seats.get(s.n)?.winner))
 const likeCount=P.map(p=>tally[p.ab]||0)
 if(seats.size!==150||likely.some(i=>i<0)||likeCount.reduce((a,b)=>a+b,0)!==150)
  throw Error('Incomplete election result')
 const primary=P.map(p=>(votes[p.ab]||0)/100)
 const group={ALP:'Labor',COA:'Coalition',GRN:'Greens',ON:'One Nation',CSA:'Community Strong',KAP:'Katter’s Australian'}[side]
 if(group&&leader)S.ldr[group]=leader
 if(member)HELDBY[local.name]=member
 LS={days:DATA.days-21} // 29 April, three weeks before the sandbox default.
 // Mirror the central Senate count in engine.js, with this House's weighted vote.
 const tot=S2.cont.slice()
 const st=S2.states.map((_,k)=>{
  const trace=[],r=ENGINE.senCount(ENGINE.senShares(D,S,primary,k,null,0),S2.seats[k],S2,trace)
  r.won.forEach((v,g)=>tot[g]+=v)
  return {...r,trace}
 })
 // engine.js considers majority governments first, then confidence and supply.
 const outcome=formation(likeCount)
 const gov={la:0,ca:0,lg:0,co:0,[outcome]:1}
 window.APP={govOv:outcome==="pending"?null:outcome.startsWith("l")?0:1}
 const dist=likeCount.map(med=>({med,p95:med}))
 R={likely,likeCount,dist,primary,tpp,senState:[],senCentral:{tot,st},gov,outcome}
}
window.readElection=election=>{
 finalRecord(election)
 document.getElementById('box').innerHTML=renderArticle()
 const info=window.__pmInfo
 const pending=R.outcome==='pending'||!info.name||info.chamber==='none'||info.lost.includes(info.name)
 if(pending)document.querySelector('.wpmr p').textContent='Pending'
 document.querySelector('.pollink')?.closest('tr')?.remove()
 const previous=prevTcp({n:election.result.local.name})?.map(({ab,pct})=>({code:TCP_COA.includes(ab)?'COA':ab==='GVIC'?'GRN':ab,pct}))
 const paragraphs=report(election,{outcome:R.outcome,counts:R.likeCount,last:DATA.last,previous,tpp25:TPP25,labor:S.ldr.Labor,coalition:S.ldr.Coalition,pm:pending?'':info.name})
 const story=document.getElementById('story')
 paragraphs.forEach((text,i)=>{
  if(i===3){
   const title=document.createElement('h2')
   title.id='notable';title.textContent='Notable results';story.append(title)
  }
  const p=document.createElement('p')
  if(i===0){
   const name=document.createElement('b')
   name.textContent='2028 Australian federal election'
   p.append('The ',name,text.slice(4+name.textContent.length))
  }else p.textContent=text
  story.append(p)
 })
 document.querySelectorAll('[data-jump]').forEach(link=>link.onclick=()=>{
  const target=document.getElementById(link.dataset.jump)
  target.tabIndex=-1;target.focus({preventScroll:true});target.scrollIntoView()
 })
 if(!pending)document.getElementById('future').innerHTML=window.pmListHTML(info)
}
