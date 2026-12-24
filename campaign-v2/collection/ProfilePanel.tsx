import {useEffect,useRef,useState} from 'react'
import {applyCheat,cheats,loadProfile,profileCode,type Cheat} from './transfer'
import type {Profile} from './profile'
import './profilePanel.css'

export function ProfilePanel({album,refresh}:{album:Profile|null,refresh:()=>void}){
 const dialog=useRef<HTMLDialogElement>(null),box=useRef<HTMLTextAreaElement>(null)
 const taps=useRef({time:0,count:0})
 const [text,enter]=useState(''),[message,tell]=useState(''),[visible,reveal]=useState(false)
 const [busy,setBusy]=useState(false)
 useEffect(()=>{if(visible)dialog.current?.querySelector('.pfCheats')?.scrollIntoView({block:'nearest'})},[visible])
 function change(value:string){enter(value);tell('')}
 function tick(){
  const now=Date.now(),last=taps.current
  last.count=now-last.time<1500?last.count+1:1
  last.time=now
  if(last.count===3){last.count=0;reveal(!visible)}
 }
 function download(){
  try{
   const code=profileCode(localStorage)
   const url=URL.createObjectURL(new Blob(['Australia 2028 Election Simulator · Campaign Profile\n\n',code,'\n'],{type:'text/plain'}))
   const a=document.createElement('a')
   a.href=url;a.download='australia-2028-profile-'+new Date().toISOString().slice(0,10)+'.txt'
   document.body.appendChild(a);a.click();a.remove()
   setTimeout(()=>URL.revokeObjectURL(url),4000)
   tell('Profile file prepared.')
  }catch{tell('Could not save this profile.')}
 }
 async function copy(){
  let code=''
  try{code=profileCode(localStorage);await navigator.clipboard.writeText(code);tell('Profile code copied.')}
  catch{
   if(!code)return tell('Could not read this profile.')
   enter(code);tell('Select and copy the code below.')
   requestAnimationFrame(()=>box.current?.select())
  }
 }
 async function submit(){
  const code=text.trim()
  if(!code||busy)return
  if(code==='ResetProfile'&&!window.confirm('Reset Classic and beta profiles? Your collection, balances, mastery, honours and saved runs will be cleared. Hall of Fame and daily results will stay. This cannot be undone.'))return
  const cheat=Object.hasOwn(cheats,code)?code as Cheat:undefined
  const run=()=>cheat?applyCheat(localStorage,cheat):loadProfile(localStorage,code)
  setBusy(true)
  try{
   if(navigator.locks)await navigator.locks.request('campaign-28-wallet',run)
   else run()
   refresh();enter('');tell(cheat?cheat+' applied.':'Profile loaded and merged with this browser.')
  }catch(e){tell(e instanceof Error?e.message:'Could not load the profile.')}
  finally{setBusy(false)}
 }
 return <>
  <button onClick={()=>{dialog.current?.showModal();dialog.current?.scrollTo(0,0)}}>Save / Load Profile <span aria-hidden="true">›</span></button>
  <dialog className="profilePanel" aria-labelledby="profileTitle" ref={dialog} onClose={()=>{change('');reveal(false);taps.current.count=0}}>
   <div className="pfTitle"><h2 id="profileTitle">Campaign Profile</h2>
    <button aria-label="Close profile" onClick={()=>dialog.current?.close()}>×</button></div>
   <div className="pfSaved"><button onClick={tick} aria-label="Saved" aria-expanded={visible}>✓</button>
    <div><strong>Saved in This Browser</strong>
     <p>{album?album.owned.size+' cards · '+album.tokens.toLocaleString()+(album.tokens===1?' token · ':' tokens · ')+album.dust.toLocaleString()+' Dust':'Collection unavailable'}</p></div>
   </div>
   <p>Transfer your collection, mastery, honours and results between browsers. Active campaigns stay on this device.</p>
   <div className="pfRow"><button onClick={download}>Download .txt</button><button onClick={copy}>Copy Code</button></div>
   <h3>Load a Profile</h3>
   <p>Open a Classic or beta profile file, or paste its code. Loading combines progress without adding balances together.</p>
   <textarea aria-label="Profile code" ref={box} spellCheck={false} autoCapitalize="off" autoCorrect="off" rows={3} placeholder="ES28-PROFILE-1:…" value={text} onChange={e=>change(e.target.value)}/>
   <div className="pfRow">
    <label>Open .txt File<input type="file" accept=".txt,text/plain" onChange={async e=>{
     const f=e.target.files?.[0];e.target.value=''
     if(!f)return
     try{change(await f.text());tell('File ready. Select Load Profile to apply it.')}catch{tell('Could not read that file.')}
    }}/></label>
    <button className="pfLoad" disabled={!text.trim()||busy} onClick={submit}>Load Profile</button>
   </div>
   <p role="status">{message}</p>
   {visible&&<div className="pfCheats" aria-label="Profile cheats" role="region">
    <div className="pfTitle"><h3>Profile Cheats</h3><button aria-label="Hide cheats" onClick={()=>reveal(false)}>×</button></div>
    <p>Choose a code, then select Load Profile.</p>
    {Object.entries(cheats).map(([code,description])=><button key={code} onClick={()=>{change(code);box.current?.focus()}}><strong>{code}</strong>{description}</button>)}
   </div>}
  </dialog>
 </>
}
