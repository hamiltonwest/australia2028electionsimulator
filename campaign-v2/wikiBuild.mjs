// Bundle only the sandbox's data declarations, infobox and download handlers.
// Never run app.js's startup, forecast worker, storage or navigation in the reader.
import fs from 'node:fs'
import ts from 'typescript'
const read=name=>fs.readFileSync(new URL(name,import.meta.url),'utf8')
function between(source,start,end){
 const a=source.indexOf(start),b=source.indexOf(end,a+start.length)
 if(a<0||b<0)throw Error('Review sandbox article boundary '+start)
 return source.slice(a,b)
}
function adapt(source,from,to){
 if(!source.includes(from))throw Error('Review sandbox integration '+from)
 return source.replace(from,to)
}
// Preserve the sandbox probabilities and controls. Isolate its record book and
// replace only the session salt (the campaign restores RUNNO and the variation).
function timeline(){
 let pm=read('../assets/js/pm-list.js')
 pm=adapt(pm,'const PMSALT=Math.random().toString(36).slice(2,8);',"const PMSALT='campaign-v1';")
 // One future per election. The article keeps it for good.
 pm=adapt(pm,"${!hy?'<button type=\"button\" class=\"pmdl\" data-pmreroll>Re-roll timeline</button>':''}",'')
 pm=adapt(pm,'aus28_pm_records_v1','campaign_pm_records_v1')
 pm=adapt(pm,'if(recKey!==lastRecSig){','if(recKey!==lastRecSig && !window.revisiting){')
 pm=adapt(pm,'wrap.append(h,clone);',"h.append(' · Simulated history');wrap.append(h,clone);")
 // A pact is not a party. Show the government's own seat change and
 // separate supporting MPs from other crossbenchers in the House breakdown.
 pm=adapt(pm,'if(pn0&&info.pt)chgs.push','if(pn0&&info.pt&&!info.pt.partners)chgs.push')
 pm=adapt(pm,'return {segs,tot:tot2,g:info.g',`if(info.pt?.partners&&info.g===0)chgs=chgs.slice(0,1);
 return {segs,tot:tot2,g:info.g`)
 pm=adapt(pm,'const csG=(csPt',`if(csPt?.partners){
   const parts=csPt.partners,rest={...parl};
   const backing=parts.map(({g,n})=>{
    rest[g]-=n;
    return [P[g].ab,n,pCol(g),1,P[g].n];
   });
   return oppParlPack(rest,null).concat(backing).sort((a,b)=>b[1]-a[1]);
  }
  const csG=(csPt`)
 return pm
}
export function wikiSource(){
 const app=read('../assets/js/app.js')
 const vars=new Set(('EV LP HELD INC gOf col LEAD TB ORIGINAL_LEADERSHIP originalLeadership originalIncumbent originalGroup FAC FACORD FACN isNationalsMember SINCE PHOTO MOODPICS PH_M FEM FFN isFem phOf partyNames majorBrand CNAMES CINDS BASE isLaborSplit S $ STN GI S2 SCOL scol seed EL_ENROL elYear fmt1 REPLAY SENATE SENCAND senNew SENBY WIKI WSTATE wikiURL COASUB TPP25 TCP25 TCP_COA PH_CAND WPIB_CSS').split(' '))
 const funcs=new Set('prevTcp senHemi senRoster senFate wl govSides formOK elDate elEnrol canCap referencePrimaries'.split(' '))
 const src=ts.createSourceFile('app.js',app,ts.ScriptTarget.Latest,true)
 const selected=src.statements.filter(s=>ts.isVariableStatement(s)?vars.delete(s.declarationList.declarations[0].name.getText()):ts.isFunctionDeclaration(s)&&funcs.delete(s.name.text))
 if(vars.size||funcs.size)throw Error('Missing sandbox definitions '+[...vars,...funcs])
 return [
  timeline(),
  between(app,'const DATA =','function applyCind('),
  ...selected.map(s=>s.getText()),
  'Object.entries(window.SIM.PHALIAS).forEach(([a,b])=>{if(PHOTO[b]&&!PHOTO[a])PHOTO[a]=PHOTO[b]});',
  between(app,'function renderArticle(){','  const lead=`<p>The <b>${elYear()} Australian federal election'),'return box;}',
  between(app,"{const st=document.createElement('style');st.id='wpib-css'",'// "Download infobox"'),
  adapt(between(app,"document.addEventListener('click',async ev=>{const b=ev.target.closest('[data-ibdl]')",'// infobox portraits:'),'wrap.appendChild(clone);',"wrap.append('Simulated history',clone);"),
  read('./wikiStory.js').replaceAll('export function ','function '),
  read('./wikiLayout.js'),
  read('./wikiBridge.js')
 ].join('\n')
}
export const wikiBuild={name:'wiki-reader',enforce:'pre',load(id){
 if(id.endsWith('/wikiBridge.js?raw'))return 'export default '+JSON.stringify(wikiSource())
}}
