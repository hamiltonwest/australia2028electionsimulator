import {useEffect,useRef} from 'react'
import {animationPace} from '../motion'
import {saveSoundPref,soundPref} from '../sound'
import {finishPack,profile,tear,type Opening} from './profile'
import {chance,peekPack,stageCards,type StageCard} from './stage'

const page='../assets/packs/open/index.html'
let able:boolean|undefined
/** Whether this browser can draw the 3D pack. The flat one stands in when it can't. */
export function canStage(){
 if(able===undefined)try{able=!!document.createElement('canvas').getContext('webgl2')}catch{able=false}
 return able
}
/** Fetches the scene and these packs quietly, so the first one is ready when it is opened. */
export function warmStage(keys:string[]){
 for(const u of ['index.html','app.js','pack.js','cards.js','sound.js','three.module.min.js'])fetch('../assets/packs/open/'+u).catch(()=>{})
 for(const u of ['back','backm','bm','bn',...keys.slice(0,2).flatMap(k=>['f','fm','fn','b'].map(e=>k+'-'+e))])new Image().src='../assets/packs/foil/'+u+'.webp'
}
export type Leaving='later'|'done'|'binder'|{build:string}
type Job={key:string,left:number,loud:boolean,calm:boolean,torn?:StageCard[],guess:()=>StageCard[],commit:()=>Promise<StageCard[]>,total:()=>string,done:()=>void,sound:(on:boolean)=>void,leave:(how:Leaving|'next')=>void}
type Scene=Window&{openPack?:(j:Job)=>void,closePack?:()=>void,focus():void}
const locked=<T,>(action:()=>T)=>navigator.locks?navigator.locks.request('campaign-28-wallet',action):Promise.resolve().then(action)

/** Opens a run of packs, one after another, in one scene. */
export function PackStage({packs,spent,refresh,leave}:{/** The pack to open and any to follow. A half-open pack always comes first. */packs:string[],/** A token has gone on this pack. */spent:(key:string)=>void,refresh:()=>void,leave:(how:Leaving,opening?:Opening)=>void}){
 const dialog=useRef<HTMLDialogElement>(null),frame=useRef<HTMLIFrameElement>(null),live=useRef({spent,refresh,leave});live.current={spent,refresh,leave}
 useEffect(()=>{
  const el=frame.current!,scene=()=>el.contentWindow as Scene|null;let line=[...packs],begun=false,finishing:Promise<unknown>=Promise.resolve()
  // A half-open pack is the first in the list, and it is already paid for.
  if(profile(localStorage).opening)line.shift()
  dialog.current!.showModal()
  function start(){
   const before=profile(localStorage).opening,key=before?.key??line.shift()!,again=chance()
   let opening:Opening|undefined=before,closed=false
   scene()?.openPack?.({key,left:line.length,loud:soundPref(),calm:animationPace()===0,
    torn:before&&stageCards(before.items,profile(localStorage)),
    guess:()=>peekPack(localStorage,key,again()),
    commit:async()=>{
     opening=await locked(()=>tear(localStorage,key,profile(localStorage).serial,again()))
     live.current.spent(key);live.current.refresh()
     return stageCards(opening.items,profile(localStorage))
    },
    total:()=>opening?'+'+opening.total+' Dust. Tap a card to look closer':'Tap a card to look closer',
    // Every card has been seen, so the pack is finished with.
    done:()=>{if(opening&&!closed){closed=true;finishing=locked(()=>finishPack(localStorage,opening!.serial)).then(()=>live.current.refresh(),()=>{closed=false})}},
    sound:saveSoundPref,
    leave:how=>{if(how==='next')void finishing.then(start);else{scene()?.closePack?.();dialog.current?.close();live.current.leave(how,opening)}}})
   el.focus();scene()?.focus()
  }
  const ready=()=>{if(!begun){begun=true;start()}}
  el.addEventListener('packready',ready)
  if(scene()?.openPack)ready()
  return ()=>{el.removeEventListener('packready',ready);scene()?.closePack?.()}
 },[])
 return <dialog ref={dialog} className="packStage" aria-label="Open a pack" onCancel={e=>{e.preventDefault();frame.current?.contentDocument?.getElementById('shut')?.click()}}><iframe ref={frame} src={page} title="Your pack. Drag across the top to tear it open"/></dialog>
}
