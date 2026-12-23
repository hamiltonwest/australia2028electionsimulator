// Whose campaign it is. Every seat is played for its sitting member's party, and the rules, colours and wording follow from here.
import {partyOf} from './service.ts'
/** Party codes as the count engine names them. The Coalition counts as one side whichever party room the member sits in. */
export type Side='ALP'|'COA'|'GRN'|'ON'|'IND'|'KAP'|'XEN'|'CSA'
export function sideOf(seat:string|undefined):Side{
 const p=seat?partyOf(seat):'ALP'
 return p==='LIB'||p==='NAT'||p==='LNP'||p==='CLP'?'COA':p==='CA'?'XEN':p as Side
}
/** The engine's how-to-vote groups: 0 Labor, 1 Coalition, 2 Greens, 3 One Nation, 4 independents and the smaller parties with a seat. */
export const groupOf=(code:string)=>{const k=['ALP','COA','GRN','ON'].indexOf(code);return k<0?4:k}
/** The columns of a seat's first preferences that belong to a side. `lc` is the seat's leading independent or smaller party. */
export const columnsOf=(side:Side,lc:number)=>side==='ALP'?[0]:side==='COA'?[1,2]:side==='GRN'?[3]:side==='ON'?[4]:[lc]
type Final={winner:string,runner:string}
/** The group of the side's main opponent, from the seat's opening count. */
export function foeOf(l:Final,side:Side){
 const foe=groupOf(l.winner===side?l.runner:l.winner),me=groupOf(side)
 return foe===me?(me===0?1:0):foe
}

// ── Wording ──
const lnp=new Set(['Longman','Bowman','McPherson','Moncrieff','Fadden','Wright','Fisher','Fairfax','Wide Bay','Hinkler','Flynn','Capricornia','Dawson','Herbert','Groom','Maranoa'])
/** The party the member stands for, as voters see it on the ballot: the LNP in Queensland. */
export const ballotParty=(seat:string)=>lnp.has(seat)?'LNP':partyOf(seat)
type Words={name:string,the:string,own:string,adj:string}
const words:Record<string,Words>={
 ALP:{name:'Labor',the:'Labor',own:'Labor’s',adj:'Labor'},LIB:{name:'Liberal',the:'the Liberals',own:'the Liberals’',adj:'Liberal'},
 NAT:{name:'Nationals',the:'the Nationals',own:'the Nationals’',adj:'Nationals'},LNP:{name:'LNP',the:'the LNP',own:'the LNP’s',adj:'LNP'},
 GRN:{name:'Greens',the:'the Greens',own:'the Greens’',adj:'Greens'},ON:{name:'One Nation',the:'One Nation',own:'One Nation’s',adj:'One Nation'},
 IND:{name:'Independent',the:'the independent campaign',own:'the independent campaign’s',adj:'Independent'},CSA:{name:'Community Strong',the:'Community Strong',own:'Community Strong’s',adj:'Community Strong'},
 KAP:{name:'Katter’s Party',the:'Katter’s Party',own:'Katter’s Party’s',adj:'Katter’s Party'},CA:{name:'Centre Alliance',the:'Centre Alliance',own:'Centre Alliance’s',adj:'Centre Alliance'}
}
export const wordsOf=(seat:string):Words=>words[ballotParty(seat)]??words.IND
const start=(s:string)=>s.replace(/(^|[.!?] )the /g,(_,a:string)=>a+'The ')
/** Campaign prose was written for Labor. This says it for the player's own party. */
export function speak(text:string,seat:string){
 if(sideOf(seat)==='ALP')return text
 const w=wordsOf(seat)
 return start(text.replaceAll('Labor’s',w.own).replaceAll('Labor primary',w.adj+' primary').replaceAll('Labor',w.the).replaceAll('the opposition','their opponents'))
}
/** Every string in a small object, said for the player's party. */
export function speakAll<T>(value:T,seat:string):T{
 if(sideOf(seat)==='ALP')return value
 if(typeof value==='string')return speak(value,seat) as T
 if(Array.isArray(value))return value.map(v=>speakAll(v,seat)) as T
 if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).map(([k,v])=>[k,k==='id'||k==='scene'?v:speakAll(v,seat)])) as T
 return value
}
/** The field crew a side can call on. Only Labor has union organisers. Same card, same rules. */
export const crewName:Partial<Record<Side,string>>={COA:'Branch Members',GRN:'Climate Volunteers',ON:'Market Stall Team',IND:'Community Volunteers',CSA:'Community Volunteers',XEN:'Community Volunteers',KAP:'Station Hands'}
