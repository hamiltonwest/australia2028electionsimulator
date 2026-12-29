import {adaptedTraits,style} from './vault.ts'
import {originalLeaders as leaders} from './calendar.ts'
import {members} from './members.ts'
import {classic} from './collection/catalogue.ts'
import {others} from './guests.ts'
import {effectWords,memberEffect,type Stop} from './memberEffects.ts'
import {atRival,isForum,type Pick3} from './hand.ts'

// Members who are not in the card collection. Everyone else brings their card's name and number.
const member=(name:string,file:string,party='ALP')=>({name,party,grade:'N' as const,number:0,total:0,
 art:{src:'assets/img/members/'+file+'.jpg',pos:'50% 15%',credit:'Parliamentary portrait from the simulator member directory.'}})
type MemberId=keyof typeof members
const rest=Object.fromEntries((Object.keys(members) as MemberId[]).filter(id=>!Object.hasOwn(leaders,id)).map(id=>[id,member(members[id][0],members[id][1],members[id][6])])) as Record<Exclude<MemberId,keyof typeof leaders>,ReturnType<typeof member>>
// Former prime ministers from the triple signature card. Labor's are in the leader list already.
const former=Object.fromEntries((['tony_abbott','malcolm_turnbull','scott_morrison'] as const).map(id=>{const c=classic.get(id)!;return [id,{name:c.name,party:'LIB',grade:c.grade,number:0,total:0,art:c.art}]})) as Record<'tony_abbott'|'malcolm_turnbull'|'scott_morrison',ReturnType<typeof member>>
// Series leaders without a House seat.
const joined=Object.fromEntries((Object.keys(others) as (keyof typeof others)[]).filter(id=>!Object.hasOwn(leaders,id)).map(id=>{const c=classic.get(id)!;return [id,{name:c.name,party:others[id][0],grade:c.grade,number:0,total:0,art:c.art}]})) as Record<Exclude<keyof typeof others,keyof typeof leaders>,ReturnType<typeof member>>
export const nominees={
 ali_france:{name:'Ali France',party:'ALP',grade:'N',number:0,total:0,
  art:{src:'assets/img/members/ali-france.jpg',pos:'50% 15%',credit:'Parliamentary portrait from the simulator member directory.'}},
 dan_repacholi:member('Dan Repacholi','dan-repacholi'),lisa_chesters:member('Lisa Chesters','lisa-chesters'),
 marion_scrymgour:member('Marion Scrymgour','marion-scrymgour'),rebecca_white:member('Rebecca White','rebecca-white'),
 ...rest,
 ...former,
 ...joined,
 ...leaders
}
export type Nominee=keyof typeof nominees
const memberTraits=Object.fromEntries((Object.keys(members) as MemberId[]).map(id=>{const [,,g,good,b,bad]=members[id];return [id,[g,effectWords(good,false),b,effectWords(bad,true)]]})) as Record<MemberId,string[]>
/** Party leaders who are not running in this seat have no candidate traits of their own yet. */
const guest=['Party Leader','No candidate traits of their own.','Guest','No candidate traits of their own.']
export const localTraits={
 ...Object.fromEntries((Object.keys(joined) as (keyof typeof joined)[]).map(id=>[id,guest])) as Record<keyof typeof joined,string[]>,
 tony_abbott:guest,malcolm_turnbull:guest,scott_morrison:guest,matt_canavan:guest,david_shoebridge:guest,pauline_hanson:guest,campaign_manager:guest,
 ...adaptedTraits({
  field:['Ground Organiser','Local crews gain 2 reach.','Press Pressure','Media crews lose 3 reach.'],
  forum:['Community Voice','Forums and listening sessions gain 5 reach.','Live Scrutiny','Media diary checks lose 10 percentage points.'],
  media:['Public Speaker','Media diary cards gain 4 reach.','Local Disconnect','Local diary cards lose 2 reach.']
 }),
 ali_france:['Community Advocate','Forums and listening sessions gain 5 reach.','Media Scrutiny','Media diary checks lose 10 percentage points.'],
 anthony_albanese:['Local Organiser','Local diary cards gain 1 reach.','Repetition Fatigue','Repeating a diary card costs 6 reach.'],
 jim_chalmers:['Policy Briefing','Media diary cards gain 4 reach.','Small Crowds','Local diary cards lose 2 reach.'],
 richard_marles:['Defence Minister','Visit your rival’s stop to gain 5 reach.','Media Scrutiny','Media diary cards lose 3 reach.'],
 tanya_plibersek:['Neighbourhood Network','Local crews gain 2 reach.','Press Pressure','Media crews lose 3 reach.'],
 // Wave 1. Each strength comes from the member's role or record.
 chris_bowen:['Energy Minister','Media Diary cards with a Media Crew card gain 5 reach.','Power Bill Backlash','Local crews lose 2 reach.'],
 mark_butler:['Medicare Messenger','Forums and listening sessions gain 6 reach.','Cabinet Workload','Local crews lose 1 reach.'],
 clare_oneil:['Housing Minister','Media Diary cards with a Local Crew card gain 5 reach.','Rent Pressure','Forums and listening sessions lose 3 reach.'],
 anika_wells:['Sports Minister','Local Diary cards with a Media Crew card gain 5 reach.','Press Pressure','Media Diary cards lose 2 reach.'],
 madeleine_king:['Resources Minister','Stops in large areas gain 3 reach.','Distant Press','Media Diary cards lose 2 reach.'],
 andrew_leigh:['Fresh Ideas','A Diary card you did not play yesterday gains 2 reach.','Long Answers','Media crews lose 4 reach.'],
 dan_repacholi:['Coalfields Local','Local Diary cards gain 3 reach.','Straight Talker','Media Diary checks lose 10 percentage points.'],
 lisa_chesters:['Union Organiser','Local crews gain 3 reach.','Backbench Voice','Media Diary cards lose 3 reach.'],
 marion_scrymgour:['Remote Communities Envoy','Stops that cost travel gain 5 reach.','Distant Press','Media crews lose 2 reach.'],
 rebecca_white:['Known Statewide','Stops in small areas gain 5 reach.','State Record','Media Diary cards lose 2 reach.'],
 ...memberTraits
} satisfies Record<Nominee,string[]>

/** What the Wave 1 members add to a plan: [reach, odds]. `area` is where the stop is, when the seat has areas. */
const traitRules:Partial<Record<Nominee,(p:Pick3,repeat:boolean,area?:Stop)=>[reach:number,odds?:number]>>={
 chris_bowen:([,d,c])=>[(d.tag==='media'&&c.tag==='media'?5:0)-(c.tag==='local'?2:0)],
 mark_butler:([,d,c])=>[(isForum(d)?6:0)-(c.tag==='local'?1:0)],
 clare_oneil:([,d,c])=>[(d.tag==='media'&&c.tag==='local'?5:0)-(isForum(d)?3:0)],
 anika_wells:([,d,c])=>[(d.tag==='local'&&c.tag==='media'?5:0)-(d.tag==='media'?2:0)],
 madeleine_king:([,d],_,area)=>[(area?.size==='large'?3:0)-(d.tag==='media'?2:0)],
 andrew_leigh:([,d,c],repeat)=>[(!repeat&&d.tag!=='rest'?2:0)-(c.tag==='media'?4:0)],
 dan_repacholi:([,d])=>[d.tag==='local'?3:0,d.tag==='media'?-10:0],
 lisa_chesters:([,d,c])=>[(c.tag==='local'?3:0)-(d.tag==='media'?3:0)],
 marion_scrymgour:([,,c],_,area)=>[(area&&!area.near?5:0)-(c.tag==='media'?2:0)],
 rebecca_white:([,d],_,area)=>[(area?.size==='small'?5:0)-(d.tag==='media'?2:0)]
}
export function localEffect(id:Nominee|undefined,[v,d,c]:Pick3,repeat:boolean,lowSupport=false,area?:Stop){
 let reach=0,odds=0
 const rule=id&&traitRules[id]
 if(rule)[reach,odds=0]=rule([v,d,c],repeat,area)
 else if(id&&Object.hasOwn(members,id)){const [,,,good,,bad]=members[id as MemberId];[reach,odds]=memberEffect(good,bad,{v,d,c,repeat,area})}
 else if(id==='ali_france'||style(id)==='forum'){
  if(isForum(d))reach=5
  if(d.tag==='media')odds=id==='ali_france'&&lowSupport?-5:-10
 }else if(id==='anthony_albanese'){
  reach=(d.tag==='local'?1:0)-(repeat?6:0)
 }else if(id==='jim_chalmers'||style(id)==='media'){
  reach=d.tag==='media'?4:d.tag==='local'?-2:0
 }else if(id==='richard_marles'){
  reach=(atRival(v)?5:0)-(d.tag==='media'?3:0)
 }else if(id==='tanya_plibersek'||style(id)==='field'){
  reach=c.tag==='local'?2:c.tag==='media'?-3:0
 }
 const note=id&&(reach||odds)?'Candidate · '+nominees[id].name+' '+(reach?(reach>0?'+':'')+reach+' reach':odds+' odds'):''
 return {reach,odds,note}
}
