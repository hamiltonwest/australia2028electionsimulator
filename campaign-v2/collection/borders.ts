// Borders are for looks only. They are bought with Dust for one card at a time, kept for good, and swapped freely.
import {byId} from './catalogue.ts'

export type BorderKey='std'|'f1'|'f2'|`set:${string}`
export type CardSet={key:string,name:string,colour:string,who:string[]}
const set=(key:string,name:string,colour:string,who:string):CardSet=>({key,name,colour,who:who.split(' ')})
/** The original game's sets. Own every leader in one and its frame goes on sale for each of them. */
export const cardSets:CardSet[]=[
 set('labpm','Labor Prime Ministers','#c8102e','john_curtin ben_chifley gough_whitlam bob_hawke paul_keating kevin_rudd julia_gillard anthony_albanese'),
 set('coapm','Coalition Prime Ministers','#1c4f9c','robert_menzies harold_holt john_mcewen john_gorton malcolm_fraser john_howard tony_abbott malcolm_turnbull scott_morrison'),
 set('nats','Country and Nationals Leaders','#2f7d4f','john_mcewen doug_anthony tim_fischer john_anderson mark_vaile warren_truss barnaby_joyce michael_mccormack david_littleproud'),
 set('greens','Greens Leaders','#10a043','bob_brown christine_milne richard_di_natale adam_bandt larissa_waters david_shoebridge'),
 set('premiers','The Premiers','#8a5a00','jeff_kennett joh_bjelke_petersen daniel_andrews annastacia_palaszczuk mark_mcgowan gladys_berejiklian dominic_perrottet mike_baird campbell_newman steven_marshall kristina_keneally chris_minns peter_malinauskas roger_cook david_crisafulli'),
 set('treas','The Treasurers','#6b4fa0','ben_chifley harold_holt john_howard paul_keating peter_costello wayne_swan chris_bowen scott_morrison josh_frydenberg jim_chalmers'),
 set('crossbench','The Crossbench','#00a3ad','cathy_mcgowan kerryn_phelps zali_steggall allegra_spender monique_ryan bob_katter don_chipp natasha_stott_despoja')
]
export const setOf=(key:string)=>cardSets.find(s=>'set:'+s.key===key)
export const borderPrice=(key:string)=>key==='f1'?500:key==='f2'?1500:1000
export type Border={key:BorderKey,name:string,/** Undefined for the card's own border. */price?:number,colour?:string,/** For a set frame: how much of the set is found. */have?:number,of?:number}
/** Every border this card could wear. A set frame is only for the leader card of someone in the set. */
export function bordersFor(id:string,owned:ReadonlySet<string>):Border[]{
 const c=byId.get(id)
 if(!c)return []
 return [{key:'std',name:'Original Border'},{key:'f1',name:'Platinum Brushed Chrome',price:borderPrice('f1')},{key:'f2',name:'Parliament Prism',price:borderPrice('f2')},
  ...(c.kind==='leader'?cardSets.filter(s=>s.who.includes(c.person)):[]).map(s=>({key:('set:'+s.key) as BorderKey,name:s.name,price:borderPrice('set:'),colour:s.colour,have:s.who.filter(p=>owned.has('leader:'+p)).length,of:s.who.length}))]
}
/** Worn and owned, for each card that has any. */
export type Worn=Record<string,{own:string[],use:string}>
const known=(id:string,key:string)=>key==='f1'||key==='f2'||byId.get(id)?.kind==='leader'&&!!setOf(key)?.who.includes(byId.get(id)!.person)
export const validBorders=(v:unknown):v is Worn=>!!v&&typeof v==='object'&&!Array.isArray(v)&&Object.entries(v).every(([id,b])=>byId.has(id)&&!!b&&Array.isArray(b.own)&&b.own.every((k:string)=>known(id,k))&&(b.use==='std'||known(id,b.use)))
