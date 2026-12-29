// What the 3D pack needs to know about the cards inside it. The scene is in assets/packs/open and never touches the wallet.
import {byId} from './catalogue.ts'
import {legendKinds,legendOf,pieceOf} from './legends.ts'
import {runOf,seriesOf,tierOdds} from './series.ts'
import {progress} from './mastery.ts'
import {ticketFor} from './store.ts'
import {profile,tear,type Opening,type Profile} from './profile.ts'

/** Where a number is printed, on a 400 by 560 card. A colour means plain ink, otherwise it is gold. */
export type Stamp={x:number,y:number,size:number,align:'right'|'center',colour?:string}
export type StageCard={id:string,name:string,line:string,/** How often a card like it turns up. */odds?:string,/** From the scene's own folder. */src:string,holo:number,dust:number,grade?:string,tier?:string,code?:string,no?:number,run?:number,stamp?:Stamp,/** The other side, and its number. */back:string,backStamp?:Stamp,/** The piece of a letter behind the window. */piece?:[name:string,box:number[]],/** Mastery stars, printed on a candidate's back. */stars?:number,/** Who to play with it, when it opens a campaign. */build?:string}
/** Where a Vault Legend's number goes on the front, as a share of its height. The others carry it on the back. */
export const legendStamps:Record<string,[top:number,colour?:string]>={hawke:[77.4],rudd:[39.9],abbott:[95.7],steps:[95.8,'#f2d891'],palace:[95.8,'#f2d891']}
const backStamps:Record<string,Stamp>={
 curtin:{x:200,y:153.7,size:27,align:'center',colour:'#7a3a16'},
 chifley:{x:200,y:153.7,size:27,align:'center',colour:'#1d4a38'},
 menzies:{x:373,y:47.2,size:28,align:'right',colour:'#1c4696'},
 mcewen:{x:373,y:47.2,size:28,align:'right',colour:'#1d6a3c'},
 anthony:{x:373,y:47.2,size:28,align:'right',colour:'#1d6a3c'},
 holt:{x:374,y:80.5,size:25,align:'right',colour:'#17130f'},
 gorton:{x:374,y:80.5,size:25,align:'right',colour:'#17130f'},
 howard:{x:365.5,y:125.9,size:24,align:'right',colour:'#c4202c'},
 fischer:{x:365.5,y:125.9,size:24,align:'right',colour:'#0e7a3b'},
 brown:{x:365.5,y:125.9,size:24,align:'right',colour:'#167a3c'},
 joh:{x:352.5,y:90.8,size:19.5,align:'center',colour:'#7a1330'},
 katter:{x:352.5,y:90.8,size:19.5,align:'center',colour:'#7a1330'},
 chipp:{x:370,y:85.7,size:27,align:'right',colour:'#f4c21f'},
 despoja:{x:370,y:85.7,size:27,align:'right',colour:'#f4c21f'},
 steps:{x:367,y:537.5,size:14,align:'right',colour:'#e0c88f'},
 palace:{x:367,y:537.5,size:14,align:'right',colour:'#e0c88f'}
}
/** What each piece of a letter is, and where it was cut from. The back marks it on the letter and names it on the plaque. */
export const pieceNames:Record<string,[name:string,box:number[]][]>={
 steps:[['The Governor-General’s seal',[152.8,44.3,70.4,37.4]],['The date',[214.1,50.7,67.5,35.9]],['Dear Mr Whitlam',[123.6,100.6,80.6,42.7]],['“Determine your appointment”',[183.9,112.5,80.6,42.7]],['“My dismissal of you”',[185.7,154.3,80.6,42.7]],['“A great deal of regret”',[185.3,207.5,80.6,42.7]],['“Caretaker Government”',[126.3,222.6,80.6,42.7]],['Sir John Kerr’s signature',[204.0,244.6,91.4,48.2]],['The handwritten note',[88.4,297.6,109.0,57.4]]],
 palace:[['The Palace crest',[155.5,32.5,91.1,48.1]],['“Personal and Confidential”',[115.6,57.9,89.0,47.0]],['The date',[224.9,51.7,77.1,41.1]],['“Dear Governor General”',[139.5,80.7,93.1,49.1]],['“Showed to the Queen”',[188.1,93.1,111.8,58.8]],['“Cannot easily be challenged”',[123.9,153.2,112.8,59.4]],['“Heart and soul of his campaign”',[185.0,181.1,114.9,60.4]],['“Telephoned to me at 4.15 a.m.”',[123.9,213.2,114.9,60.4]],['“No confidence in Mr. Fraser”',[122.9,226.7,143.8,75.4]]]
}
const frontStamp=(key:string):Stamp|undefined=>{const s=legendStamps[key];return s&&{x:200,y:s[0]*5.6,size:26.4,align:'center',colour:s[1]}}
const full=(who:string[])=>{const n=who.map(w=>byId.get('leader:'+w)!.name);return n.length>1?n.slice(0,-1).join(', ')+' and '+n.at(-1):n[0]}
export function stageCards(items:Opening['items'],album:Profile):StageCard[]{
 return items.map(({id,dust})=>{
  const legend=legendOf.get(id)
  if(legend){
   const no=album.legends.get(legend.key)??1,piece=pieceOf(legend.key,no),leader=byId.get('leader:'+legend.who[0])!
   return {id,name:full(legend.who),line:legendKinds[legend.kind].name,odds:'1 in '+legendKinds[legend.kind].odds+' packs',src:piece===undefined?'../../legends/'+legend.key+'-front.webp':'../cards/'+legend.key+piece+'.webp',holo:.8,dust,tier:'legend',no,run:legend.run,stamp:frontStamp(legend.key),back:'../../legends/'+legend.key+'-back.webp',backStamp:backStamps[legend.key],piece:piece===undefined?undefined:pieceNames[legend.key][piece],build:ticketFor(leader,album)?leader.name:undefined}
  }
  const c=byId.get(id)!,s=c.kind==='leader'?seriesOf(id):undefined,build=!dust&&ticketFor(c,album)?c.name:undefined
  if(s)return {id,name:c.name,line:s.series.name,odds:s.series.tier==='every'||s.series.tier==='starter'?'In most packs':'1 in '+tierOdds[s.series.tier]+' packs',src:'../cards/'+s.code+'.webp',back:'../cards/back/'+s.code+'.webp',holo:s.series.tier==='every'?.25:.55,dust,tier:s.series.tier,code:s.code,no:album.series.get(s.code),run:runOf(s),build}
  return {id,name:c.name,line:c.seat?'Candidate for '+c.seat:c.standing+', '+c.home,odds:'3 in every pack',src:'../cards/'+id.slice(10)+'.webp',back:'../cards/back/'+id.slice(10)+'.webp',stars:progress(album.mastery[id]).stars,holo:c.grade==='P'?.95:c.grade==='A'?.7:0,dust,grade:c.grade,build}
 })
}
/** A run of chance that can be played again, so the cards can be fetched before the pack is opened. */
export function chance(random=Math.random){
 const drawn:number[]=[]
 return ()=>{let i=0;return ()=>drawn[i++]??=random()}
}
type Store=Pick<Storage,'getItem'|'setItem'>
/** What this pack will hold if nothing changes before it is torn. Saves nothing. */
export function peekPack(store:Pick<Storage,'getItem'>,key:string,random:()=>number){
 const kept=new Map<string,string>(),copy:Store={getItem:k=>kept.get(k)??store.getItem(k),setItem:(k,v)=>{kept.set(k,v)}}
 const opening=tear(copy,key,profile(copy).serial,random)
 return stageCards(opening.items,profile(copy))
}
