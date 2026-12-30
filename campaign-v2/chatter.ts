// The live chat beside the coverage. Every viewer is invented, and nobody says anything about a real person beyond the result.
import {group,gained,abbr,type LiveRow} from './broadcast.ts'
export type Line={id:number,who:string,text:string,ink:string,from?:'host'|'you'}
const people=['kookaburra_kev','sausage.sizzle','Marg from Moe','tallyroomtim','prepollpete','two_party_tess','Darren_W','senate paper origami','jacaranda.j','nan_in_noosa','thongs4prez','the.bin.chicken','Priya in Parramatta','Col & Lorraine','belowtheline_ben','magpie season','Wal from Wagga','quokka_selfie']
const inks=['#7a5af8','#0e9384','#dd2590','#dc6803','#1570ef','#66a80f','#c11574','#026aa2']
const party=(c:string)=>({COA:'the Coalition',LIB:'the Libs',NAT:'the Nats',LNP:'the LNP',CLP:'the CLP',ALP:'Labor',GRN:'the Greens',ON:'One Nation',IND:'an independent',CSA:'Community Strong',KAP:'Katter’s mob',XEN:'Centre Alliance'}[c]??c)
export const line=(id:number,text:string,from?:'host'|'you'):Line=>({id,text,from,who:from==='host'?'XYZ News':from==='you'?'You':people[(id*7+3)%people.length],ink:from==='host'?'#1f6fff':from==='you'?'#0f0f0f':inks[(id*5+1)%inks.length]})
export const opening=(place:string)=>[`Welcome to our live count for ${place}. Say hello and tell us where you’re watching from.`,'here for the maps','snacks ready, phone charged','evening all from Wagga','is it too early to call it','democracy sausage was elite today','first booths always look weird, relax','go you good thing'].map((t,i)=>line(i,t,i?undefined:'host'))
const pick=<T,>(list:readonly T[],k:number)=>list[k%list.length]
/** What someone says when a seat is called. */
export function onSeat(r:LiveRow,k:number){
 const to=party(r.winner),close=r.margin<1.5
 if(gained(r))return pick([r.name+' has gone to '+to,'big one, '+r.name,'did NOT see '+r.name+' coming',r.name+' flips!!','called '+r.name+' at the start of the night, screenshot this',to+' picks up '+r.name+(close?' by a whisker':'')],k)
 if(close)return pick([r.name+' was way too close',r.margin.toFixed(1)+' in '+r.name+', my heart','recount in '+r.name+' surely'],k)
 return pick([r.name+' was never in doubt','no surprises in '+r.name,'boring but fine','how much of the count is in?',r.state+' coming in now'],k)
}
/** And when a booth reports. */
export const onBooth=(name:string,code:string,share:number,k:number)=>name==='Postal Votes'?'here come the postals':pick([name+' '+share.toFixed(0)+' to '+(abbr[code]??code)+', noted','I voted at '+name+'!','queue at '+name+' was huge',(share>62?'massive number at ':'tight one at ')+name,'which way did '+name+' go last time?','small booth, calm down'],k)
export const onCall=(text:string)=>text+'. That’s our call.'
export {group}
