import {useState} from 'react'
import {createRoot} from 'react-dom/client'
import {create} from 'zustand'
import {candidates,colours,historical,imageOf,results,seats} from './data'
import './style.css'

const useGame=create<{who:number,seat:string}>(()=>({who:0,seat:'Dickson'}))
const select=(seat:string)=>useGame.setState({seat})
function Roster(){
 const {who}=useGame()
 return <section className="team"><small>Politician cards · 0{who+1} / 06</small><h2>Choose a campaign</h2><div className="deck">{candidates.map(([n,home,trait,party],i)=>
 <button key={n} aria-pressed={i===who} onClick={()=>useGame.setState({who:i,seat:home==='Queensland'?'Dickson':home})}>
 <img src={imageOf(n)} alt=""/><span><b>{n}</b><em>{home} · {party}</em></span>
 </button>)}</div><p>Senators open on a featured seat in their state.</p></section>
}
function Explorer(){
 const {seat,who}=useGame()
 const [filter,search]=useState('')
 const [name,home,trait,party]=candidates[who]
 const info=seats.find(s=>s.n===seat)!
 const count=results(seat)
 const places=count.b.filter(b=>b[2]>0&&b[4]===1&&b[5].toLowerCase().includes(filter.toLowerCase())).sort((a,b)=>b[2]-a[2])
 return <><section className="desk"><div className="hero" style={{backgroundColor:colours[party]}}>
 <img src={imageOf(name)} alt=""/><div><small>{party} · {home}</small><h1>{name}</h1>{trait}</div></div>
 <label>Explore an electorate<select value={seat} onChange={e=>{select(e.target.value);search('')}}>{[...seats].sort((a,b)=>a.n.localeCompare(b.n)).map(s=><option key={s.n} value={s.n}>{s.n} · {s.st}</option>)}</select></label>
 <small>{info.st} / {info.rg}</small><h1>{seat}</h1>
 <b>{info.mem} · {info.inc}</b>
 <p>2025 final pair in {historical(seat)} — {count.f.map(([n,p])=>n+' ('+p+')').join(' vs ')}</p>
 </section><section className="booths"><small>2025 election · AEC</small><h2>Polling places</h2>
 <input aria-label="Search polling places" placeholder="Find a booth…" value={filter} onChange={e=>search(e.target.value)}/>
 <div className="line"><b>Ordinary booths</b><b>Votes</b><b>{count.f[0][0]}</b></div>
 {places.map(([,,v,p,,n],i)=><div className="line" key={n+i}><span>{n}</span><span>{v.toLocaleString('en-AU')}</span><b>{(p/10).toFixed(1)}%</b></div>)}
 {!places.length&&<p>No matching booths</p>}</section></>
}
function App(){return <><header><strong>Campaign ’28</strong><small>Federal election · Preview</small><a href="../index.html">Simulator ↗</a></header>
<main><Roster/><Explorer key={useGame(s=>s.who)}/></main></>}
createRoot(document.getElementById('root')!).render(<App/>)
