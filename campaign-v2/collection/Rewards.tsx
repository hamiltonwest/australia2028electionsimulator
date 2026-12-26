import {useEffect,useState} from 'react'
import {byId} from './catalogue'
import {credit} from './profile'
import {income,type Result} from './rewards'
import './rewards.css'

type Props=Result&{candidateId?:string,leaderId?:string,id:string,label:string,practice?:boolean|'preview'}
export function Rewards({candidateId,leaderId,id,won,goal,label,practice}:Props){
 const [retry,attempt]=useState(0)
 const [receipt,set]=useState<ReturnType<typeof credit>|'error'>()
 useEffect(()=>{
  if(practice)return
  const claim=()=>credit(localStorage,id,{won,goal},[candidateId,leaderId].filter((s):s is string=>!!s))
  async function pay(){
   try{set(navigator.locks?await navigator.locks.request('campaign-28-wallet',claim):claim())}
   catch{set('error')}
  }
  pay()
 },[id,won,goal,practice,retry,candidateId,leaderId])
 return <div className="campaignPay" role="status">
  <strong>Campaign Rewards</strong>
  {practice?<span>{practice==='preview'?'Preview rules · These runs don’t pay rewards.':'Practice run · Start a new campaign to earn rewards.'}</span>:
   receipt==='error'?<span>Rewards could not be saved. <button onClick={()=>attempt(n=>n+1)}>Retry</button></span>:
   receipt===undefined?<span>Saving rewards…</span>:
   receipt===null?<span>Already collected for this campaign.</span>:<>
    <div><b>+{receipt.tokens} Pack Token{receipt.tokens===1?'':'s'}</b><b>+{receipt.dust} Dust</b></div>
    <span>Finished +{income.finish}{won?' · Win +'+income.win:''}{goal?' · '+label+' +'+income.goal+' and '+income.tokens+' bonus tokens':''}</span>
    <span>Balance · {receipt.totalTokens} {receipt.totalTokens===1?'token':'tokens'} · {receipt.totalDust.toLocaleString()} Dust</span>
    {receipt.mastery?.map(m=>{
     const card=byId.get(m.id)!
     return <div key={m.id} className="careerPay">
      <span>{card.name} · {card.kind==='vault'?'Legend':card.kind==='candidate'?'Candidate':card.pool==='IND'?'Adviser':'Leader'}</span>
      <span>+{m.gained} mastery · {m.promoted?'New rank · ':''}{m.stars} / 5 ★</span>
     </div>
    })}
   </>}
 </div>
}
