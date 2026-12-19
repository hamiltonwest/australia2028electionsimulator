import {atRival} from './hand.ts'
import {roll, type Run} from './trail.ts'
import type {Pick3} from './hand.ts'

const tactics=[
 {name:'Ad blitz',hint:'Media diary −8 reach. Local diary +3.'},
 {name:'Doorstep blitz',hint:'Local diary −8 reach. Media diary +3.'},
 {name:'Rival rally',hint:'Challenge at their stop for +9 reach or leave it open for −5.'},
 {name:'Press ambush',hint:'Visit their stop for −8 reach. Other venues +2.'}
]
export function tactic(g:Run & {diaryTags?:string[]}){
 const turn=g.orders.length
 const last=g.diaryTags?.at(-1)
 const counter=(last==='local'||last==='media')&&last===g.diaryTags?.at(-2)&&roll(g.seed,'counter',turn)<.7
 const index=counter?(last==='local'?1:0):Math.floor(roll(g.seed,'tactic',turn)*4)
 return {...tactics[index],index,counter}
}
export function impact(index:number,[v,d]:Pick3){
 if(index===2)return atRival(v)&&d.tag!=='rest'?9:-5
 if(index===3)return atRival(v)?-8:2
 if(d.tag==='rest')return 0
 return d.tag===(index===0?'media':'local')?-8:3
}
