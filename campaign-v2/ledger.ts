import {nominees,localTraits,type Nominee} from './nominees.ts'
import {leaders,type Leader} from './calendar.ts'
import type {TurnResult} from './cardRun.ts'
import {netReach} from './verdict.ts'

/* One day's reach, split into plain gains and losses for the beta dispatch bar. */
export type Part={
 key:string        // scoring step that reveals it
 tone:'card0'|'card1'|'card2'|'combo'|'boost'|'rival'|'loss'
 label:string      // legend wording
 short:string      // inside the bar, when it fits
 value:number
 cause?:string     // how it reads in the summary sentence
}

export type Ledger={won:Part[],lost:Part[],gained:number,given:number,net:number,notes:string[],sentence:string,hint:string}

const plain=(name:string)=>name.replace(/ \(.*\)$/,'')

export function ledger(entry:TurnResult,nominee?:Nominee,leader?:Leader):Ledger{
 const {cards,assessment:a,success}=entry
 const parts:Part[]=[]
 const notes:string[]=[]
 cards.forEach((c,k)=>parts.push({key:'card-'+k,tone:(['card0','card1','card2'] as const)[k],label:plain(c.name),short:plain(c.name),value:c.reach}))
 if(a.pair.name&&a.pair.boost)parts.push({key:'combo',tone:'combo',label:a.pair.name+(a.now?'':' combo'),short:a.now?'Links':'Combo',value:a.pair.boost})
 if(a.pair.name&&a.convert)notes.push(a.pair.name+(a.now?' gave +10 Support in place of a Standing':' combo turned into +10 Support'))
 if(a.matched)parts.push({key:'issue',tone:'boost',label:(a.release?'Press Release · ':'')+'On today’s '+(cards[1].tag==='media'?'media':'local')+' brief',short:'Brief',value:9})
 if(a.size&&a.area)parts.push({key:'card-0',tone:a.size>0?'boost':'loss',label:a.area.name+(a.size>0?' · large area':' · small area'),short:a.size>0?'Large area':'Small area',value:a.size,cause:'a small area'})
 if(a.standing&&a.area)parts.push({key:'card-0',tone:'boost',label:'Standing in '+a.area.name+' ('+a.held+')',short:'Standing',value:a.standing})
 if(a.knock)parts.push({key:'knock',tone:'boost',label:'Doorknock Blitz · new ground',short:'Doorknock',value:a.knock})
 for(const [name,n] of [...(a.now?.notes??[]),...(a.hq?.reachNotes??[])])parts.push({key:'combo',tone:n>0?'boost':'loss',label:name,short:name.split(',')[0],value:n,cause:name[0].toLowerCase()+name.slice(1)})
 if(success&&a.hq?.wins)parts.push({key:'combo',tone:'boost',label:'Viral Stunt took off',short:'Took off',value:a.hq.wins})
 if(a.repeat)parts.push({key:'repeat',tone:'loss',label:'Same diary card as yesterday',short:'Repeat',value:-9,cause:'repeating yesterday’s diary card'})
 if(nominee&&a.local.reach){
  const good=a.local.reach>0,person=nominees[nominee],trait=a.local.on?.length?a.local.on.join(' and '):localTraits[nominee][good?0:2]
  parts.push({key:'candidate',tone:good?'boost':'loss',label:person.name+' · '+trait,short:trait,value:a.local.reach,cause:person.name+'’s '+(a.local.on?trait:trait.toLowerCase())})
 }
 if(leader&&a.trait.reach){
  const good=a.trait.reach>0,person=leaders[leader],trait=a.trait.on?.length?a.trait.on.join(' and '):good?person.strength:person.liability
  parts.push({key:'leader',tone:good?'boost':'loss',label:person.name+' · '+trait,short:trait,value:a.trait.reach,cause:person.name+'’s '+(a.trait.on?trait:trait.toLowerCase())})
 }
 if(a.tacticName&&a.adjustment){
  const good=a.adjustment>0
  parts.push({key:'tactic',tone:good?'boost':'loss',label:a.tacticName+' (rival’s tactic)',short:a.tacticName,value:a.adjustment,cause:'the rival’s '+a.tacticName.toLowerCase()})
 }
 if(a.odds<100){
  if(success)notes.push('Risk check passed ('+a.odds+'% odds)')
  else parts.push({key:'risk',tone:'loss',label:'Risk backfired ('+a.odds+'% odds)',short:'Backfire',value:-a.riskCost,cause:'the backfire'})
 }
 parts.push(a.covered?
  {key:'rival',tone:'rival',label:a.shadow?'Rival, shadowed by your volunteers':'Rival, contested at your stop',short:'Rival',value:-a.pressure,cause:'the rival, even contested,'}:
  {key:'rival',tone:'rival',label:'Rival left unopposed',short:'Rival unopposed',value:-a.pressure,cause:'leaving the rival unopposed'})
 // The new rules list what moved on the map in their own section.
 const st=a.now?undefined:entry.standing
 if(st?.gained&&st.area)notes.push('Standing in '+st.area+' up '+st.gained)
 if(st?.lost)notes.push('Standing in '+st.lost+' down 1, rival unopposed')
 if(a.rivalPressure)notes.push('Rival total includes '+a.rivalPressure+' built-up pressure')
 if(a.early)notes.push('Early voting: counts ×'+a.scale)

 const won=parts.filter(p=>p.value>0)
 const lost=parts.filter(p=>p.value<0).sort((x,y)=>x.value-y.value)
 const gained=won.reduce((s,p)=>s+p.value,0)
 const given=-lost.reduce((s,p)=>s+p.value,0)
 const net=gained-given
 if(net!==netReach(entry))throw Error('Ledger does not add up')

 const top=lost[0]
 const sentence=!top?`Everything went your way: ${gained} reach and nothing lost.`:
  net>=0?`You won ${gained} reach, and ${top.cause} took back ${-top.value}.`:
  `Your stops won ${gained} reach, but ${top.cause} cost ${-top.value}.`
 const hint=top?.key==='rival'&&!a.covered?'Play at the rival’s venue to cut this and stop it growing.':''
 return {won,lost,gained,given,net,notes,sentence,hint}
}
