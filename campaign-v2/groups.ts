// H2 · Voter groups. Six groups per seat, sized from the sandbox's demographic factor scores (seat.fz, one per divide
// in SIM.DATA.dfac). Each group has a standing from −3 to +3 that events, cards, decisions and deals move.
// A step of standing wins primary votes from the parties the group leans to (the divide's fitted loads) and tips
// how many of the group's minor-party voters preference Labor. Both are counted once per seat with the engine,
// giving each group's worth in share points per step, which then goes through the B2 stakes like any other gain.
export type GroupId='renters'|'families'|'retirees'|'tradies'|'multicultural'|'rural'
export type Group={id:GroupId,name:string,fac:string}
export const groups:Group[]=[
 {id:'renters',name:'Young renters',fac:'rent'},
 {id:'families',name:'Mortgage-belt families',fac:'fam'},
 {id:'retirees',name:'Retirees',fac:'age'},
 {id:'tradies',name:'Tradies and small business',fac:'tradie'},
 {id:'multicultural',name:'Multicultural communities',fac:'multi'},
 {id:'rural',name:'Rural and peri-urban',fac:'rural'}
]
export const groupIndex=Object.fromEntries(groups.map((x,k)=>[x.id,k])) as Record<GroupId,number>
export type Shift=Partial<Record<GroupId,number>>

/** How present a group is in the seat: 1 is the national average, from 0.2 to 2. */
export const presence=(z:number)=>Math.max(.2,Math.min(2,1+.4*z))
/** Primary points one step of standing wins, at average presence. */
export const STEP=.35
/** Extra share of the group's Greens, One Nation and independent voters who number Labor first among the final two, per step. */
export const LEAN=.06

type Divide={k:string,load:number[]}
/** One step with group g in this seat: the primary mix [ALP, Coalition, Greens, One Nation, independent] and the preference lean per minor party. */
export function stepOf(g:Group,fz:number[],dfac:Divide[]){
 const i=dfac.findIndex(f=>f.k===g.fac),load=i<0?[1,-1,0,0,0]:dfac[i].load,w=presence(i<0?0:fz[i]??0)
 const gain=STEP*w
 // Taken from the parties the group leans to (positive loads), or from the Coalition when it leans to none but Labor.
 const from=[1,2,3,4].map(j=>Math.max(0,load[j]))
 const total=from.reduce((a,b)=>a+b,0)
 const mix=[gain,0,0,0,0]
 if(total>0)from.forEach((v,k)=>mix[k+1]=-gain*v/total);else mix[1]=-gain
 const minor=[2,3,4].map(j=>Math.max(0,load[j]))
 const m=minor.reduce((a,b)=>a+b,0)
 const lean:Record<number,number>={}
 ;[2,3,4].forEach((j,k)=>lean[j]=LEAN*w*(m>0?minor[k]/m:1/3))
 return {mix,lean,presence:w}
}
/** Engine cards that tip minor-party preferences to Labor by `lean` (the share of each pile). `defaults` is engine.htvDefault. */
export function leanCards(lean:Record<number,number>,defaults:Record<number,number[]>){
 const out:Record<number,{o:number[],o0:number[],f:number,f0:number}>={}
 for(const [k,v] of Object.entries(lean)){const j=+k;if(v>0){const o=[0,...defaults[j].filter(x=>x!==0)];out[j]={o,o0:o,f:v,f0:0}}}
 return out
}

// ── What moves standing ──
/** Diary and Crew cards that speak to a group: +1 with it on a successful day, once per group every three days. */
export const cardGroups:Record<string,GroupId>={
 forum:'retirees',radio:'retirees',callin:'retirees',letters:'retirees',phones:'retirees',
 walk:'families',doors:'families',policy:'families',photo:'families',volunteers:'families',
 post:'renters',commute:'renters',night:'renters',digital:'renters',
 rally:'tradies',union:'tradies',
 listen:'multicultural',mentors:'multicultural',
 drivers:'rural'
}
export const CARD_COOLDOWN=3
/** The rival's bus courts a group whenever it goes unopposed, at most every other day. */
export const RIVAL_COOLDOWN=2
/** Everyday decisions that court a group. */
export const decisionGroups:Record<string,Shift>={phonebank:{retirees:1},postal:{retirees:1},doorknock:{families:1},barbecue:{families:1}}
/** Between-turn events: [promise, gamble won, gamble lost, stay quiet]. */
export const eventGroups:Record<string,[Shift,Shift,Shift,Shift]>={
 CAMP_ECON_02:[{families:1,retirees:1,tradies:-1},{families:1},{families:-1},{}],
 CAMP_HOUS_02:[{renters:2,retirees:-1},{renters:1},{renters:-1},{}],
 CAMP_HLTH_01:[{retirees:1,families:1,tradies:-1},{retirees:1},{retirees:-1},{}],
 CAMP_CRIS_01:[{rural:2},{rural:1},{rural:-1},{rural:1}],
 CAMP_IR_01:[{tradies:2,retirees:-1},{tradies:1},{tradies:-1},{}],
 CAMP_B2_01:[{renters:1,families:1},{families:1},{families:-1},{}]
}
/** Preference Deals (H3) please some groups and annoy others. */
export const dealGroups:Record<string,Shift>={greens:{renters:1,retirees:-1},independent:{rural:1},onenation:{tradies:1,rural:1,multicultural:-2,renters:-2},open:{}}

export const clampStanding=(n:number)=>Math.max(-3,Math.min(3,n))
export const describe=(s:Shift)=>Object.entries(s).filter(([,v])=>v).map(([id,v])=>groups[groupIndex[id as GroupId]].name+' '+(v!>0?'+':'−')+Math.abs(v!)).join(' · ')
