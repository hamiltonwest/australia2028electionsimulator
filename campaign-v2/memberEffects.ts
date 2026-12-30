// What a candidate's strength and weakness do. Each has the words the player reads and the rule beside it, so the two cannot drift apart.
import {atRival,isForum,type Card} from './hand.ts'
/** A plan as the rules see it. `area` is where the stop is, when the seat has areas. */
export type Stop={size:'large'|'medium'|'small',near:boolean}
export type Play={v:Card,d:Card,c:Card,repeat:boolean,area?:Stop}
export type Extra={o?:number,s?:number,sup?:number,uni?:number,pp?:number,stand?:number,freeTravel?:boolean,rival?:number,shield?:number,cards?:readonly string[]}
type Effect=[words:string,reach:number,when:(p:Play)=>boolean,extra?:Extra]
const is=(c:Card,tag:string)=>c.tag===tag
export const good={
 mediaMedia:['Media Diary cards with a Media Crew card gain 5 reach.',5,p=>is(p.d,'media')&&is(p.c,'media')],
 mediaLocal:['Media Diary cards with a Local Crew card gain 5 reach.',5,p=>is(p.d,'media')&&is(p.c,'local')],
 localMedia:['Local Diary cards with a Media Crew card gain 5 reach.',5,p=>is(p.d,'local')&&is(p.c,'media')],
 localLocal:['Local Diary cards with a Local Crew card gain 4 reach.',4,p=>is(p.d,'local')&&is(p.c,'local')],
 allLocal:['Three Local cards together gain 6 reach.',6,p=>[p.v,p.d,p.c].every(c=>is(c,'local'))],
 allMedia:['Three Media cards together gain 8 reach.',8,p=>[p.v,p.d,p.c].every(c=>is(c,'media'))],
 mixed:['Diary and Crew cards of different kinds gain 4 reach.',4,p=>p.d.tag!==p.c.tag&&!is(p.d,'rest')&&!is(p.c,'rest')],
 forum:['Forums and listening sessions gain 5 reach.',5,p=>isForum(p.d)],
 forumLocal:['Forums and listening sessions with a Local Crew card gain 7 reach.',7,p=>isForum(p.d)&&is(p.c,'local')],
 forumMedia:['Forums and listening sessions with a Media Crew card gain 8 reach.',8,p=>isForum(p.d)&&is(p.c,'media')],
 localDiary:['Local Diary cards gain 3 reach.',3,p=>is(p.d,'local')],
 mediaDiary:['Media Diary cards gain 4 reach.',4,p=>is(p.d,'media')],
 localCrew:['Local crews gain 3 reach.',3,p=>is(p.c,'local')],
 mediaCrew:['Media crews gain 4 reach.',4,p=>is(p.c,'media')],
 crewAny:['Every Local or Media Crew card gains 2 reach.',2,p=>!is(p.c,'rest')],
 venueLocal:['Local stops with a Local Diary card gain 4 reach.',4,p=>is(p.v,'local')&&is(p.d,'local')],
 venueMedia:['Media stops with a Media Diary card gain 6 reach.',6,p=>is(p.v,'media')&&is(p.d,'media')],
 large:['Stops in large areas gain 3 reach.',3,p=>p.area?.size==='large'],
 medium:['Stops in medium areas gain 3 reach.',3,p=>p.area?.size==='medium'],
 small:['Stops in small areas gain 5 reach.',5,p=>p.area?.size==='small'],
 near:['Stops near the electorate office gain 2 reach.',2,p=>!!p.area?.near],
 far:['Stops that cost travel gain 5 reach.',5,p=>!!p.area&&!p.area.near],
 farLocal:['Local Diary cards at stops that cost travel gain 7 reach.',7,p=>!!p.area&&!p.area.near&&is(p.d,'local')],
 rival:['Visit your rival’s stop to gain 5 reach.',5,p=>atRival(p.v)],
 rivalLocal:['Local Diary cards at your rival’s stop gain 7 reach.',7,p=>atRival(p.v)&&is(p.d,'local')],
 rivalMedia:['Media Diary cards at your rival’s stop gain 8 reach.',8,p=>atRival(p.v)&&is(p.d,'media')],
 rivalForum:['Forums and listening sessions at your rival’s stop gain 9 reach.',9,p=>atRival(p.v)&&isForum(p.d)],
 fresh:['A Diary card you did not play yesterday gains 2 reach.',2,p=>!p.repeat&&!is(p.d,'rest')],
 poll:['Polling places gain 6 reach.',6,p=>!!p.v.poll],
 // Beta-only non-reach candidate effects
 localUnity:['Local Diary cards with a Local Crew card gain 3 reach and add 4 Unity.',3,p=>is(p.d,'local')&&is(p.c,'local'),{uni:4}],
 forumSupport:['Forums and listening sessions gain 4 reach and add 5 Support.',4,p=>isForum(p.d),{sup:5,cards:['forum','listen']}],
 farTravel:['Stops that cost travel waive travel stamina and gain 3 reach.',3,p=>!!p.area&&!p.area.near,{freeTravel:true}],
 nearStamina:['Stops near the electorate office gain 1 reach and save 1 stamina.',1,p=>!!p.area?.near,{s:1}],
 pollStanding:['Polling places gain 4 reach and add 1 Standing.',4,p=>!!p.v.poll,{stand:1}],
 rivalShield:['Visit your rival’s stop to gain 4 reach and cut backfire loss by 8.',4,p=>atRival(p.v),{shield:8}],
 freshPP:['A Diary card you did not play yesterday gains 2 reach and earns 3 PP.',2,p=>!p.repeat&&!is(p.d,'rest'),{pp:3}],
 mediaSafe:['Media Diary cards with a Media Crew card gain 4 reach and add 8% odds.',4,p=>is(p.d,'media')&&is(p.c,'media'),{o:8}],
 grassroots:['Three Local cards together gain 4 reach and add 1 Standing.',4,p=>[p.v,p.d,p.c].every(c=>is(c,'local')),{stand:1}],
 rivalCalm:['Media stops with a Media Diary card gain 4 reach and cut rival pressure by 4.',4,p=>is(p.v,'media')&&is(p.d,'media'),{rival:-4}]
} satisfies Record<string,Effect>
export const bad={
 localCrew:['Local crews lose 2 reach.',-2,p=>is(p.c,'local')],
 mediaCrew:['Media crews lose 3 reach.',-3,p=>is(p.c,'media')],
 localDiary:['Local Diary cards lose 2 reach.',-2,p=>is(p.d,'local')],
 mediaDiary:['Media Diary cards lose 3 reach.',-3,p=>is(p.d,'media')],
 forum:['Forums and listening sessions lose 4 reach.',-4,p=>isForum(p.d)],
 large:['Stops in large areas lose 2 reach.',-2,p=>p.area?.size==='large'],
 small:['Stops in small areas lose 4 reach.',-4,p=>p.area?.size==='small'],
 near:['Stops near the electorate office lose 1 reach.',-1,p=>!!p.area?.near],
 far:['Stops that cost travel lose 3 reach.',-3,p=>!!p.area&&!p.area.near],
 rival:['Your rival’s stop costs 4 reach.',-4,p=>atRival(p.v)],
 repeat:['Repeating a Diary card costs 6 reach.',-6,p=>p.repeat],
 // Beta-only non-reach candidate weaknesses
 unityLoss:['Media crews lose 2 reach and lose 4 Unity.',-2,p=>is(p.c,'media'),{uni:-4}],
 supportLoss:['Forums and listening sessions lose 3 reach and lose 4 Support.',-3,p=>isForum(p.d),{sup:-4}],
 heavyTravel:['Stops that cost travel lose 1 reach and cost 1 more stamina.',-1,p=>!!p.area&&!p.area.near,{s:-1}],
 mediaCost:['Media Diary cards lose 1 reach and cost 1 more stamina.',-1,p=>is(p.d,'media'),{s:-1}],
 localDrain:['Local Diary cards lose 2 reach and lose 3 Support.',-2,p=>is(p.d,'local'),{sup:-3}],
 rivalHeat:['Your rival’s stop costs 3 reach and adds 3 rival pressure.',-3,p=>atRival(p.v),{rival:3}]
} satisfies Record<string,Effect>
/** Weaknesses that lower the chance of success instead of reach. */
export const risky={
 mediaOdds:['Media Diary checks lose 10 percentage points.',-10,p=>is(p.d,'media')],
 rivalOdds:['Checks at your rival’s stop lose 10 percentage points.',-10,p=>atRival(p.v)]
} satisfies Record<string,Effect>
export type Good=keyof typeof good
export type Bad=keyof typeof bad|keyof typeof risky
export const effectWords=(k:Good|Bad,weak:boolean)=>weak?(k in risky?risky[k as keyof typeof risky]:bad[k as keyof typeof bad])[0]:good[k as Good][0]
export function memberEffect(g:Good,b:Bad|undefined,p:Play):[reach:number,odds:number]{
 const up=good[g] as Effect,gain=up[2](p)?up[1]:0
 if(!b)return [gain,0]
 const down=(b in risky?risky[b as keyof typeof risky]:bad[b as keyof typeof bad]) as Effect,loss=down[2](p)?down[1]:0
 return b in risky?[gain,loss]:[gain+loss,0]
}
export function memberExtra(g:Good,b:Bad|undefined,p:Play){
 const up=good[g] as Effect,firedG=up[2](p),ug=firedG?up[3]:undefined
 const down=b?(b in risky?risky[b as keyof typeof risky]:bad[b as keyof typeof bad]) as Effect:undefined
 const firedB=!!down&&down[2](p),ub=firedB?down[3]:undefined
 const reach=(firedG?up[1]:0)+(firedB&&!(b! in risky)?down![1]:0)
 const odds=(firedG?ug?.o??0:0)+(firedB&&b! in risky?down![1]:0)+(firedB?ub?.o??0:0)
 return {
  reach,odds,firedG,firedB,
  discount:(ug?.s??0)+(ub?.s??0),
  sup:(ug?.sup??0)+(ub?.sup??0),
  uni:(ug?.uni??0)+(ub?.uni??0),
  pp:(ug?.pp??0)+(ub?.pp??0),
  stand:(ug?.stand??0)+(ub?.stand??0),
  rival:(ug?.rival??0)+(ub?.rival??0),
  shield:(ug?.shield??0)+(ub?.shield??0),
  freeTravel:!!ug?.freeTravel
 }
}
