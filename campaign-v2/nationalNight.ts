// What a national campaign changed, for election night. No screens here, so tests can read it.
import type {House} from './house.ts'
import {agreement,type Plan} from './wikiStory.js'
export type Change={name:string,state:string,from:string,to:string,margin:number}
export function moved(start:House,end:House,party:'ALP'|'COA'){
 const was=new Map(start.rows.map(r=>[r.name,r.winner])),turned:Change[]=end.rows.filter(r=>was.get(r.name)!==r.winner).map(r=>({name:r.name,state:r.state,from:was.get(r.name)!,to:r.winner,margin:r.margin})).sort((a,b)=>b.margin-a.margin)
 const states=[...new Set(end.rows.map(r=>r.state))].map(state=>{const now=end.rows.filter(r=>r.state===state),then=start.rows.filter(r=>r.state===state);return {state,of:now.length,now:now.filter(r=>r.winner===party).length,was:then.filter(r=>r.winner===party).length}}).sort((a,b)=>b.of-a.of)
 return {gained:turned.filter(c=>c.to===party),lost:turned.filter(c=>c.from===party),states,close:end.rows.slice().sort((a,b)=>a.margin-b.margin).slice(0,5).map(r=>({name:r.name,state:r.state,winner:r.winner,margin:r.margin}))}
}
export function nightStory(mine:number,theirs:number,party:'ALP'|'COA'){
 const us=party==='ALP'?'Labor':'The Coalition',them=party==='ALP'?'The Coalition':'Labor'
 if(mine>=76)return {title:us+' Forms Government',line:'You won '+mine+' of 150 seats, a majority of '+(2*mine-150)+'.'}
 if(theirs>=76)return {title:them+' Forms Government',line:'You won '+mine+' of 150 seats. '+them+' won '+theirs+'.'}
 return {title:'Hung Parliament',line:'You won '+mine+' of 150 seats and '+them.replace('The','the')+' won '+theirs+'. Nobody reached 76, so whoever wins over the crossbench governs.'}
}
/** After a hung result: who governs, and with whom. */
export function talkStory(mine:number,theirs:number,plan:Plan,names:Record<string,string>){
 const side=plan.g?'The Coalition':'Labor',seats='You won '+mine+' of 150 seats and your rival won '+theirs+'. '
 const backing=plan.partners.length?side+' governs with the support of '+agreement(plan,names)+', '+plan.total+' votes in all.':side+' governs without any agreement.'
 return {title:side+' Forms a Minority Government',line:seats+backing+(plan.speaker?' A Speaker from outside the government gives it a 75–74 edge.':plan.total<75?' It is short of 76, so it must win each vote as it comes.':'')}
}
