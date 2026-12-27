import {DAYS,debateTurn} from './days.ts'
import {voteScale} from './voting.ts'
import type {House} from './house.ts'
import {roll} from './trail.ts'

export type Party='ALP'|'COA'
export type Desk={funds:number,recent:string[]}
export const openingDesk=():Desk=>({funds:6,recent:[]})
export type Race=Pick<House['rows'][number],'name'|'state'|'winner'|'runner'|'margin'>

// Both parties decide from yesterday's public forecast before either move resolves.
export function plan(seed:number,turn:number,party:Party,desk:Desk,races:Race[],majority:number){
 const seats=races.filter(r=>r.winner===party).length
 const behind=seats<majority
 const draw=(key:string)=>roll(seed,party+'-'+key,turn)
 const funds=Math.min(8,desk.funds+2)
 const blitz=funds>=4&&(turn===DAYS||turn===debateTurn||draw('spend')<(behind?.55:.3))
 const save=!blitz&&turn<DAYS&&(funds<3||turn===debateTurn-1||draw('reserve')<.2)
 const cost=blitz?4:save?1:2
 let target:Race|undefined
 let best=-Infinity
 for(const r of races){
  if(r.winner!==party&&r.runner!==party)continue
  const attack=r.winner!==party
  const score=(attack===behind?1.2:0)-r.margin+draw('target-'+r.name)*3
    -(desk.recent.includes(r.name)?4:0)
  if(score>best){best=score;target=r}
 }
 if(!target)throw Error('No eligible campaign stop')
 const mode=blitz?'Ad Blitz':save?'Volunteer Drive':'Town Hall'
 const risk=blitz?30:save?5:14
 const backfire=draw('event')*100<risk
 // Hundredths of a primary point. Early votes reduce the remaining audience.
 const scale=voteScale(turn)
 const effect=Math.round(scale*(backfire?-(blitz?25:10):blitz?46:save?14:28))
 const pitch=(backfire?-2:cost)+draw('pitch')*6
 return {party,seat:target.name,state:target.state,attack:target.winner!==party,margin:target.margin,
  mode,cost,risk,backfire,effect,pitch,
  next:{funds:funds-cost,recent:[target.name,...desk.recent.slice(0,2)]}}
}
export type Move=ReturnType<typeof plan>&{traits?:string[],hearing?:string,decision?:string,price?:string,ppCost?:number,spread?:{seat:string,effect:number},/** New rules: other seats this visit reached, and why. */reaches?:{seat:string,effect:number,why:string}[],boost?:{state:string,points:number}}
