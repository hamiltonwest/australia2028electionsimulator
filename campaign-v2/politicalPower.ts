import {DAYS} from './days.ts'
import {band,type Attributes} from './attributes.ts'

export type Office='candidate'|'ALP'|'COA'
type Entry={decision?:string,turn:number,source:string,change:number,balance:number,overflow:number}
/** With a campaign office, every role earns the same each morning. */
export const officeIncome=10
export function treasury(office:Office,seed?:number,/** Paid the office's flat income. */flat=false,opening=40,cap=100){
 const entries:Entry[]=[{turn:1,source:'opening',change:opening,balance:opening,overflow:0}]
 return {office,seed,balance:opening,entries,...(flat?{flat}:{}),...(cap!==100?{cap}:{})}
}
export type Treasury=ReturnType<typeof treasury>
export const redrawPrice=10
export const pressReward=20
export function income(book:Treasury,tracks:Attributes){
 if(book.flat)return officeIncome
 // Classic leader PP ratings for the two serving national leaders.
 const rating={ALP:6,COA:4,candidate:4}[book.office]
 return Math.min(12,8+Math.ceil(rating/2))+Number(band(tracks.unity)==='High')
}
function post(book:Treasury,turn:number,source:string,amount:number){
 if(!Number.isInteger(turn)||turn<1||turn>DAYS||!Number.isInteger(amount)||
    book.entries.some(e=>e.turn===turn&&e.source===source))throw Error('Invalid PP transaction')
 if(book.balance+amount<0)throw Error('Insufficient political power')
 const balance=Math.min(book.cap??100,book.balance+amount)
 const change=balance-book.balance
 book.entries.push({turn,source,change,balance,overflow:amount-change})
 book.balance=balance
 return change
}
export const officePost=post
export function openTurn(book:Treasury,turn:number,tracks:Attributes){
 if(turn>1)post(book,turn,'income',income(book,tracks))
}
export const rewardPress=(book:Treasury,turn:number)=>post(book,turn,'press',pressReward)
export type Reservation={id:string,cost:number,office:Office,turn:number}
// Pending choices live in the plan. Undo discards the reservation without posting.
export function available(book:Treasury,choice?:Reservation){
 if(!choice)return book.balance
 if(book.office!==choice.office||!Number.isInteger(choice.cost)||choice.cost<0||
    book.entries.some(e=>e.source==='decision'&&e.turn===choice.turn))throw Error('Invalid decision')
 return book.balance-choice.cost
}
export function spendRedraw(book:Treasury,turn:number,choice?:Reservation){
 if(available(book,choice)<redrawPrice)throw Error('Insufficient political power')
 post(book,turn,'redraw',-redrawPrice)
}
// H3: a preference deal sealed on the evening of day 8, paid on day 9.
export const spendDeal=(book:Treasury,turn:number,cost:number)=>post(book,turn,'deal',-cost)
export function commitDecision(book:Treasury,choice:Reservation){
 if(available(book,choice)<0)throw Error('Insufficient political power')
 post(book,choice.turn,'decision',-choice.cost)
 book.entries.at(-1)!.decision=choice.id
}
