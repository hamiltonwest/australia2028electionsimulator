import {memo} from 'react'
import {artSrc,cardArt} from './cardArt'

export type Tier='common'|'uncommon'|'rare'|'legendary'
export const finishes:Record<Tier,string>={common:'Plain stock',uncommon:'Silver foil',rare:'Gold foil',legendary:'Holo foil'}
const marks:Record<Tier,string>={common:'M8 3a5 5 0 1 0 0 10A5 5 0 0 0 8 3z',uncommon:'M8 1.5 14.500 8 8 14.500 1.500 8z',rare:'M8 1.500l6 4.500-2.300 8H4.300L2 6z',
 legendary:'M8 1l2.100 4.600 5 .6-3.700 3.400 1 5L8 12.100 3.600 14.600l1-5L.9 6.200l5-.6z'}
export const TierMark=({tier}:{tier:Tier})=><svg className="tierMark" viewBox="0 0 16 16" aria-hidden="true"><path d={marks[tier]}/></svg>

export type Face={id:string,name:string,cost:number,reach:number,tag:string,note:string,tier?:Tier,hint?:string}
/** The printed side of a campaign card. Layout never changes with state. */
export const PlayCard=memo(function PlayCard({id,name,cost,reach,tag,note,tier='common',hint}:Face){
 const art=cardArt[id]
 return <span className="pcard">
  <span className="pcTop"><span className="coin">{cost}</span><span className="unit">stamina</span>
   <span className="pcReach">+{reach}<small>reach</small></span></span>
  <span className="pcArt"><img src={artSrc(id)} alt="" width="600" height="400" draggable={false} style={{objectPosition:art?art.x+'% '+art.y+'%':undefined}}/>
   {tier!=='common'&&<span className="tierTag"><TierMark tier={tier}/>{tier[0].toUpperCase()+tier.slice(1)}</span>}
   {hint&&<span className="ribbon">★ {hint}</span>}</span>
  <span className="pcText"><b className="pcName">{name}</b><span className="pcNote"><em>{tag}</em>{note&&' · '+note}</span></span>
 </span>
})

/** Decode every photo before the first deal so no card lands blank. */
let warmed=false
export function warmArt(){
 if(warmed)return
 warmed=true
 for(const id of Object.keys(cardArt)){
  const img=new Image()
  img.src=artSrc(id)
  img.decode?.().catch(()=>{})
 }
}
