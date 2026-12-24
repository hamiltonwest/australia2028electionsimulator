// Same isolated document as the sandbox tables. Insert run-specific text as
// text nodes, keeping external reference links separate from simulated facts.
function element(parent,tag,text){
 const node=document.createElement(tag)
 if(text!==undefined)node.textContent=text
 parent.append(node)
 return node
}

function renderElectionText({result},paragraphs,info){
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
  ['Australian Electoral Commission','Australian Electoral Commission']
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
 function table(labels,parent=story){
  const wrap=element(parent,'div')
  wrap.className='resultsTable'
  const t=element(wrap,'table')
  const h=element(element(t,'thead'),'tr')
  for(const label of labels)element(h,'th',label).scope='col'
  const body=element(t,'tbody')
  return (values,group)=>{
   const tr=element(body,'tr')
   const label=element(tr,'th',values[0])
   label.scope='row'
   if(group!==undefined)label.style.borderLeft='6px solid '+col(group)
   for(const v of values.slice(1))element(tr,'td',v)
  }
 }
 const [lead,house,vote]=paragraphs
 const [closest,local,candidate]=paragraphs.slice(-3)
 paragraph(lead)
 paragraph(house)
 heading('background','Background')
 heading('previous','Previous election','h3')
 paragraph('At the 2025 federal election, the Australian Labor Party, led by Anthony Albanese, was returned for a second term. Labor won 94 of the 150 seats in the House of Representatives. The Liberal–National Coalition, led by Peter Dutton, won 43 seats.')
 heading('system','Electoral system')
 paragraph('Members of the House of Representatives were elected from single-member divisions by preferential voting. A party or coalition required 76 seats for an absolute majority.')
 paragraph('Senators were elected by proportional representation using the single transferable vote. Six seats in each state and both seats in each of the two mainland territories were contested.')
 heading('results','Results')
 heading('house','House of Representatives','h3')
 paragraph(vote)
 const addParty=table(['Party','First preferences','Seats','Change'])
 const groups=P.map((_,g)=>g).filter(g=>R.likeCount[g]||DATA.last[g]).sort((a,b)=>R.likeCount[b]-R.likeCount[a]||R.primary[b]-R.primary[a])
 let rest=0
 for(const g of groups){
  const seats=R.likeCount[g],delta=seats-(DATA.last[g]||0)
  rest+=R.primary[g]
  addParty([g===4?'Independents':P[g].n,(R.primary[g]*100).toFixed(2)+'%',seats,delta===0?'–':(delta>0?'+':'−')+Math.abs(delta)],g)
 }
 if(rest<.99995)addParty(['Other parties',((1-rest)*100).toFixed(2)+'%',0,'–'])
 addParty(['Total','100.00%',result.rows.length,'–'])
 heading('notable','Seats changing hands','h3')
 const changes=result.rows.flatMap(row=>{
  const count=prevTcp({n:row.name})
  if(!count)return []
  const ab=count[0].pct>count[1].pct?count[0].ab:count[1].ab
  const previous=TCP_COA.includes(ab)?'COA':ab==='GVIC'?'GRN':ab
  return previous===row.winner?[]:[{...row,previous}]
 }).sort((a,b)=>a.name.localeCompare(b.name))
 paragraph('The winning party or grouping differed from the 2025 result in '+changes.length+' divisions. Liberal and National candidates are grouped as the Coalition. Independents are grouped together.')
 if(changes.length){
  const details=element(story,'details')
  details.className='seatChanges'
  element(details,'summary','Changes by electoral division')
  const add=table(['Division','2025','2028','Margin'],details)
  const short=code=>({ALP:'Labor',COA:'Coalition',ON:'One Nation',GRN:'Greens',IND:'Ind.',XEN:'CA'}[code]||code)
  for(const row of changes)add([row.name,short(row.previous),short(row.winner),row.margin.toFixed(2)+'%'],GI(row.winner))
 }
 paragraph(closest)
 paragraph(local)
 paragraph(candidate)
 heading('senate','Senate','h3')
 const total=R.senCentral.tot
 const largest=Math.max(...total)
 const parties=S2.groups.map((p,i)=>({name:p.n,n:total[i]})).filter(p=>p.n===largest)
 paragraph('Following the half-Senate election, '+new Intl.ListFormat('en-AU').format(parties.map(p=>p.name))+' held '+largest+' of the 76 seats'+(parties.length>1?' each':'')+'. '+(largest<39?'No party or coalition held the 39 seats required for a majority.':''))
 if(R.plan.minority){
  heading('aftermath','Aftermath')
  heading('formation','Formation of government','h3')
  paragraph(paragraphs[3])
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
  for(const h of document.querySelectorAll('.wikiHeader h1,#story h2,#story h3,#list')){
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
