// Phase F: the leadership challenge. A desk in Parliament House, with every rule in partyRoom.ts.
import {useMemo,useState} from 'react'
import type {Scenario} from './house'
import type {Leadership} from './leadership'
import {challengers,type Challenger} from './nationalLeaders'
import {blocked,roundTime,run,valid,type Act,type RoomSave} from './partyRoom'
import {award,earned,trailing} from './partyRoomRecord'
import {get,lastKey,put,slot,useNotes} from './partyRoomParts'
import {playCue,soundPref,type Cue} from './sound'
import {minutesNow} from './spill/mails'
import {Nomination} from './Nomination'
import {Room,type Done} from './spill/Room'
import {After} from './ballot/After'
import './desk.css'
import './partyRoom.css'

export type Handover={party:'ALP'|'COA',scenario:Scenario,leader:Challenger,opening:NonNullable<Leadership['opening']>}
const nameOfSave=(s:RoomSave)=>s.room==='test'?'practice':s.who??'jim_chalmers'
export function load(who:string):RoomSave|undefined{try{const s=JSON.parse(get(slot(who))??'null') as RoomSave|null;if(!s||!valid(s))return;run(s);return s}catch{return}}

type Props={leave:()=>void,begin:(h:Handover)=>void,/** Sent from the campaign setup. */start?:{who:Challenger,scenario:Scenario},/** Cards you own decide who can challenge. Left out, everyone can. */can?:(id:Challenger)=>boolean,/** After a loss: defend your own seat. */defend?:(seat:string)=>void}
export function PartyRoom({leave,begin,start,can,defend}:Props){
 const [save,set]=useState<RoomSave|undefined>(()=>load(start?.who??get(lastKey)??'jim_chalmers'))
 const keep=(s:RoomSave)=>{set(s);put(slot(nameOfSave(s)),JSON.stringify(s));put(lastKey,nameOfSave(s))}
 const again=()=>{if(save)put(slot(nameOfSave(save)));set(undefined);scrollTo(0,0)}
 return save?<Contest key={save.seed+nameOfSave(save)} save={save} keep={keep} again={again} leave={leave} begin={begin} defend={defend}/>:<Nomination from={start} can={can} saved={load} start={keep} leave={leave}/>
}

/** The contest itself: the rules decide, spill/Room.tsx shows it from your desk, and the count ends it. */
function Contest({save,keep,again,leave,begin,defend}:{save:RoomSave,keep:(s:RoomSave)=>void,again:()=>void,leave:()=>void,begin:(h:Handover)=>void,defend?:(seat:string)=>void}){
 const r=useMemo(()=>run(save),[save]),me=r.cast.challenger,[counting,count]=useState(false),[notes,jot]=useNotes(nameOfSave(save)),cue=(c:Cue)=>playCue(c,soundPref()),rounds=save.acts.filter(a=>a.type==='round').length
 const history=useMemo(()=>[0,...save.acts.flatMap((a,i)=>a.type==='round'?[i+1]:[])].map(n=>run({...save,acts:save.acts.slice(0,n)})),[rounds,save.pitch,save.seed]),during=(f:(a:Act)=>boolean):[number,number]|undefined=>{const i=save.acts.findIndex(f);if(i<0)return;const after=run({...save,acts:save.acts.slice(0,i+1)});return [after.round,minutesNow(after,Math.max(1,roundTime(after)))]}
 const act=(a:Act):Done|string=>{
  const no=blocked(r,a);if(no)return no
  const next={...save,acts:[...save.acts,a]},after=run(next)
  if(after.over&&!r.over&&after.over.kind!=='withdrew')count(true)
  // Remember who was ahead after round three, for the comeback seal.
  if(a.type==='round'&&r.round===3&&trailing(r))put(slot(nameOfSave(save))+'_behind',String(save.seed))
  if(after.over?.kind==='won'&&!r.over)award(earned(after,get(slot(nameOfSave(save))+'_behind')===String(save.seed)),save.seed,challengers[me.leader].home)
  keep(next);return {after,news:after.news.slice(r.news.length)}
 }
 if(r.over)return <After r={r} counting={counting} counted={()=>count(false)} cue={cue} act={a=>void act(a)} again={again} leave={leave} begin={begin} defend={defend}/>
 return <Room r={r} history={history} polled={during(a=>a.type==='poll')} leaked={during(a=>a.type==='leak'&&a.kind==='polling')} draft={!!save.draft} written={save.written} pitch={(pitch,g)=>keep({...save,pitch,written:[...new Set([...save.written??[],g])]})} sign={()=>{const {draft:_,written:__,...signed}=save;keep(signed)}} act={act} notes={notes} jot={jot} leave={leave}/>
}
