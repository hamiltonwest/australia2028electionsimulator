import {useState,type ReactNode} from 'react'
import {ModIcon,type Modifier} from './Mod'
import {OfficeOver} from './OfficeDesk'
import {answerBlock,answerOutcome,ROUNDS,scoreRound,styles,type EventReport,type Outcome,type Party,type Style} from './nationalEvents'
import type {Asking} from './leadership'
import './nationalEvent.css'

const sign=(n:number)=>(n>0?'+':'−')+Math.abs(n)
const Chip=({of,good,children}:{of:Modifier,good:boolean,children:ReactNode})=><span className="nqChip" data-good={good}><ModIcon of={of}/>{children}</span>
/** What an answer does, in the same words before and after. */
export function Effects({o}:{o:Outcome}){
 const votes=[...(o.national?[['Nationwide',o.national] as const]:[]),...Object.entries(o.swing)].sort((a,b)=>b[1]-a[1])
 return <span className="nqChips">{votes.map(([k,n])=><Chip of="votes" good={n>0} key={k}>{sign(n)} {k}</Chip>)}
  {!!o.confidence&&<Chip of="confidence" good={o.confidence>0}>{sign(o.confidence)} Confidence</Chip>}{!!o.unity&&<Chip of="unity" good={o.unity>0}>{sign(o.unity)} Unity</Chip>}{!!o.power&&<Chip of="power" good={o.power>0}>{sign(o.power)} PP</Chip>}</span>
}
const verdict=['Lost','Draw','Won'],names=Object.keys(styles) as Style[]
/** One sentence for the morning news and the journal. */
export const eventLine=(r:EventReport)=>r.kind==='debate'?r.answer+(r.score?' by '+Math.abs(r.score)+(Math.abs(r.score)===1?' round':' rounds'):''):r.title+'. '+[...(r.outcome.national?[sign(r.outcome.national)+' points nationwide']:[]),...Object.entries(r.outcome.swing).map(([k,n])=>sign(n)+' points in '+k)].join(', ')

export function NationalEvent({asking,recap,party,rivalName,answer,close}:{asking?:Asking,recap?:EventReport,party:Party,rivalName:string,answer:(pick:number)=>void,close:()=>void}){
 const [picked,pick]=useState(-1)
 const give=()=>{if(picked<0)return;const p=picked;pick(-1);answer(p)}
 if(recap)return <OfficeOver name={recap.title}><div className="cdesk natq" data-kind={recap.kind}><div className="nqSheet nqRecap" data-party={party}>
  <p className="nqKick">{recap.kind==='debate'?'Leaders’ Debate':'National Question'}</p><h2>{recap.kind==='debate'?recap.answer:recap.title}</h2>
  {recap.kind==='debate'?<p className="nqScore"><b>{recap.score?sign(recap.score):'0'}</b> across {ROUNDS} rounds</p>:<blockquote>{recap.answer}</blockquote>}
  {recap.rounds&&<ol className="nqTable">{recap.rounds.map(([mine,theirs,n],j)=><li key={j} data-result={verdict[n+1]}><b>{verdict[n+1]}</b> Your {styles[mine].name} met {rivalName}’s {styles[theirs].name}</li>)}</ol>}
  <h3>What It Did</h3><Effects o={{...recap.outcome,...recap.changed}}/><p className="nqFine">{Object.keys(recap.outcome.swing).length||recap.outcome.national?'Votes are points on your side’s vote, before preferences.':'No votes moved.'}</p>
  {recap.rival&&<p className="nqRival"><b>{rivalName}</b> was asked something else tonight, and said: {recap.rival}</p>}
  <div className="nqFoot"><button type="button" className="nqGo" autoFocus onClick={close}>Next Morning →</button></div></div></div></OfficeOver>
 if(!asking)return null
 if(asking.kind==='debate'){
  const k=asking.picks.length,round=asking.rounds[k],last=k?asking.rounds[k-1]:undefined,score=asking.scores.reduce((a,b)=>a+b,0)
  return <OfficeOver name="Leaders’ Debate"><div className="cdesk natq" data-kind="debate"><div className="nqSheet" data-party={party}>
   <p className="nqKick">Leaders’ Debate · Round {k+1} of {ROUNDS}</p><h2>The question is on {round.topic}</h2>
   <ol className="nqRounds" aria-label="Rounds so far">{asking.rounds.map((r,j)=><li key={j} data-result={j<k?verdict[asking.scores[j]+1]:j===k?'now':undefined}>{j<k?verdict[asking.scores[j]+1]:j+1}</li>)}</ol>
   {last&&<p className="nqLast" role="status"><b>{verdict[asking.scores[k-1]+1]}.</b> You chose {styles[asking.picks[k-1]].name}. {rivalName} chose {styles[last.rival!].name}.</p>}
   <p className="nqTell"><b>Word from the other camp</b> {round.tell} Tips like this are right about 7 times in 10.</p>
   <div className="nqOptions" role="radiogroup" aria-label="Your answer">{names.map((s,j)=><button type="button" role="radio" aria-checked={picked===j} className="nqOption" key={s} onClick={()=>pick(j)}>
    <b>{styles[s].name}</b><span>{styles[s].text(round.topic)}</span><small>Beats {styles[styles[s].beats].name}. Loses to {styles[names.find(x=>styles[x].beats===s)!].name}.</small></button>)}</div>
   <p className="nqFine">Each round won is worth +0.12 points nationwide, and each one lost costs the same. Win overall for +10 Confidence. Lose for −5.{k>0&&' You are '+(score>0?'ahead by '+score:score<0?'behind by '+-score:'level')+'.'}</p>
   <div className="nqFoot"><button type="button" className="nqGo" disabled={picked<0} onClick={give}>{picked<0?'Choose an Answer':k===ROUNDS-1?'Give Your Last Answer':'Answer'}</button></div></div></div></OfficeOver>
 }
 const q=asking.question
 return <OfficeOver name="National Question"><div className="cdesk natq" data-kind="question"><div className="nqSheet" data-party={party}>
  <figure><img src={'../'+q.photo.src} alt={q.photo.alt} style={{objectPosition:q.photo.pos}}/><figcaption>{q.photo.credit.replace(/^Photo: /,'')}</figcaption></figure>
  <p className="nqKick">National Question</p><h2>{q.title}</h2><p className="nqAsk">{q.question}</p>
  <div className="nqOptions" role="radiogroup" aria-label="Your answer">{q.options.map((a,j)=>{const no=answerBlock(a,asking.power);return <button type="button" role="radio" aria-checked={picked===j} className="nqOption" key={j} disabled={!!no} onClick={()=>pick(j)}><span>{a.text}</span><Effects o={answerOutcome(a)}/>{no&&<small>{no}</small>}</button>})}</div>
  <p className="nqFine">Votes are points on your side’s vote in those seats. Your rival answers a question of their own tonight.</p>
  <div className="nqFoot"><button type="button" className="nqGo" disabled={picked<0} onClick={give}>{picked<0?'Choose an Answer':'Give This Answer'}</button></div></div></div></OfficeOver>
}
/** Kept here so a test can check the screen and the rules agree. */
export const roundWords=(mine:Style,rival:Style)=>verdict[scoreRound(mine,rival)+1]
