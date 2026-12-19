import type {Hand,Pick3} from './hand.ts'

type Preview={spent:number,risk:number,next:number,combo:string,gain:number,loss:number,context:string}
const signed=(n:number)=>n>0?'+'+n:String(n)
export function compare(hand:Hand,cards:Pick3,stamina:number,final:boolean,preview:(plan:Pick3)=>Preview){
 const base=preview(cards)
 const options=hand.flatMap((row,k)=>row.flatMap((card,j)=>{
  if(card.id===cards[k].id)return []
  const trial:Pick3=[...cards]
  trial[k]=card
  const alt=preview(trial)
  const changes=[
   signed(alt.spent-base.spent)+' stamina cost',
   signed(alt.risk-base.risk)+' risk pts',
   !final&&alt.next!==base.next?signed(alt.next-base.next)+' tomorrow':'',
   alt.combo!==base.combo?alt.combo||'Lose '+base.combo:''
  ].filter(Boolean).join(' · ')
  return [{k,j,id:card.id,name:card.name,from:cards[k].name,changes,alt,short:Math.max(0,alt.spent-stamina)}]
 }))
 const fix=base.spent>stamina?options.find(o=>!o.short):undefined
 return {base,options,fix}
}
