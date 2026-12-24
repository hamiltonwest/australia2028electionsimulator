import {useRef,useState} from 'react'
import {backup,restore,type Profile} from './profile'
import {cards} from './catalogue'
import './wallet.css'

export function Wallet({value}:{value:Profile|null}){
 const dialog=useRef<HTMLDialogElement>(null)
 const [message,report]=useState('')
 function download(){
  try{
   const file=new Blob([backup(localStorage)],{type:'application/json'})
   const link=document.createElement('a')
   link.href=URL.createObjectURL(file)
   link.download='campaign-28-collection.json'
   link.click()
   setTimeout(()=>URL.revokeObjectURL(link.href),10000)
  }catch{report('Could not read this collection. Check browser storage.')}
 }
 async function recover(file?:File){
  if(!file)return
  try{
   if(file.size>2_000_000)throw Error('This file is too large for a collection backup.')
   const text=await file.text()
   if(!confirm('Restore this collection and reload the campaign builder?'))return
   restore(localStorage,text)
   location.reload()
  }catch(e){report(e instanceof Error?e.message:'Could not restore this collection.')}
 }
 return <>
  <button className="albumBalance" aria-label="My collection and balances" onClick={()=>{report('');dialog.current?.showModal()}}>
   <b>Campaign ’28</b><span>{value?<>{value.owned.size} cards <i/> {value.tokens} {value.tokens===1?'token':'tokens'} <i/> {value.dust.toLocaleString()} Dust</>:'My Collection'} <strong>›</strong></span>
  </button>
  <dialog className="albumWallet" ref={dialog} aria-labelledby="albumTitle">
   <button className="albumX" onClick={()=>dialog.current?.close()} aria-label="Close collection">×</button>
   <small>CAMPAIGN ’28</small><h2 id="albumTitle">My Collection</h2>
   {value?<><div className="albumTotals"><div><b>{value.owned.size} / {cards.length}</b>Cards</div><div><b>{value.tokens}</b>Pack Tokens</div><div><b>{value.dust.toLocaleString()}</b>Card Dust</div></div>
    {(['candidate','leader','vault'] as const).map((kind,i)=>{
     const group=cards.filter(c=>c.kind===kind),n=group.filter(c=>value.owned.has(c.id)).length
     return <div className="albumRow" key={kind}><b>{['Candidates','Party Leaders','Vault Legends'][i]}</b><span>{n} / {group.length}</span><progress value={n} max={group.length}/></div>
    })}
    <p>Win a home seat with its sitting member to collect their candidate edition. Classic shares your leader cards, Legends, tokens and Dust. Owning a card and qualifying to play it are separate.</p>
    <p>Saved in this browser across campaign updates. Back up your collection, honours, career and classic Hall of Fame before changing devices. Restore requires an empty profile.</p>
    <div className="albumActions"><button onClick={download}>Save Backup</button>
     <label>Restore Backup<input type="file" accept=".json" onChange={e=>{recover(e.target.files?.[0]);e.target.value=''}}/></label></div></>:
    <p role="alert">Collection unavailable. Your stored records have been left untouched.</p>}
   {message&&<p role="alert">{message}</p>}
   <a href="../index.html">Classic Collection and Simulator ↗</a>
  </dialog>
 </>
}
