import {combo,cost,deal,isForum,nextStamina,type Pick3,type Card} from './hand.ts'
import {initial,briefing,pts,roll,type Run} from './trail.ts'
import {afterTurn,type Decision} from './events.ts'
import {dates} from './game.ts'

type Order={ids:string[],redraw:boolean,reply?:Decision}
export type CardSave={version:3,revision?:1,seed:number,orders:Order[],redraw:boolean}
export function begin(seed:number):CardSave{return {version:3,revision:1,seed,orders:[],redraw:false}}
export function assess(g:Run&{revision?:1},cards:Pick3,previous:Card[]){
 const [v,d,c]=cards
 const {issue,target}=briefing(g)
 const matched=(issue===0?'local':'media')===d.tag
 const repeat=d.id===previous[1]?.id
 const covered=v.name===target&&d.tag!=='rest'
 const pair=combo(cards)
 const risk=(v.tag==='contest'?29:0)+(d.tag==='media'?21:0)
 const odds=risk?Math.min(95,100-risk+(c.tag==='media'?15:0)):100
 const power=v.reach+d.reach+c.reach+pair.boost+(matched?9:0)-(repeat?9:0)
 const riskCost=g.revision?46:31
 const pressure=(covered?32:40)+(g.revision?2:0)
 const swing=(success:boolean)=>Math.round((power-pressure-(success?0:riskCost))*(g.orders.length>=8?.6:1))
 return {pair,odds,covered,matched,repeat,cost:cost(cards),next:nextStamina(cards),swing}
}
export function play(save:CardSave,sites:readonly string[]){
 const {seed,orders}=save
 if((save.revision!==undefined&&save.revision!==1)||save.version!==3||!Number.isInteger(seed)||seed<0||seed>4294967295||!Array.isArray(orders)||orders.length>10||typeof save.redraw!=='boolean')throw Error('Invalid save')
 const g={...initial(seed),revision:save.revision},journal:string[]=[]
 let promise='',pending:ReturnType<typeof afterTurn>['pending']
 let previous:Card[]=[],stamina=10
 function hand(redraw:boolean){
  if(typeof redraw!=='boolean'||pending||g.orders.length>=10)throw Error('Hand unavailable')
  if(redraw){
   if(g.power<1)throw Error('No political power')
   g.power--
  }
  return deal(seed,g.orders.length,sites,briefing(g).target,stamina,previous,!!promise,Number(redraw))
 }
 for(const order of orders){
  if(!Array.isArray(order.ids)||order.ids.length!==3)throw Error('Invalid selection')
  const cards=hand(order.redraw).map((row,i)=>{
   const card=row.find(x=>x.id===order.ids[i])
   if(!card)throw Error('Card was not dealt')
   return card
  }) as Pick3
  const [v,d,c]=cards,i=g.orders.length
  const a=assess(g,cards,previous)
  if(a.cost>stamina)throw Error('Over budget')
  const success=roll(seed,'card-risk',i)*100<a.odds
  const delta=a.swing(success)
  const plan={venue:v.name,action:isForum(d)?0:d.tag==='media'?1:2,team:c.tag==='local'?0:1,reply:order.reply}
  g.targets.push(briefing(g).target)
  g.orders.push(plan)
  g.shift+=delta
  g.log.push([dates[i],v.name,d.name,c.name,a.pair.name,a.covered?'Rival contested':'Rival unopposed',
   a.odds<100?(success?'Risk paid off':'Backfire'):'',pts(delta)+' pts',a.cost+'/'+stamina+' stamina'].filter(Boolean).join(' · '))
  ;({promise,pending}=afterTurn(g,plan,promise,journal))
  previous=cards
  stamina=a.next
 }
 if((pending||orders.length===10)&&save.redraw)throw Error('Invalid redraw')
 const current=pending||orders.length===10?null:hand(save.redraw)
 return {g,stamina,previous,journal,pending,promise,current}
}
export function commit(save:CardSave,cards:Pick3):CardSave{
 return {...save,orders:[...save.orders,{redraw:save.redraw,ids:cards.map(c=>c.id)}],redraw:false}
}
export function reply(save:CardSave,sites:readonly string[],option:number):CardSave{
 const {pending}=play(save,sites)
 if(!pending||!Number.isInteger(option)||!pending.options[option])throw Error('Invalid response')
 const orders=save.orders.slice()
 orders[orders.length-1]={...orders.at(-1)!,reply:{id:pending.id,option}}
 return {...save,orders}
}
