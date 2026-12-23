import {useState} from 'react'

export function BoardViews(){
 const [view,set]=useState('Hand')
 return <div className="boardViews" data-view={view} aria-label="Board View">
 {['Map','Hand','Plan'].map(name=><button key={name} aria-pressed={name===view} onClick={()=>{
  set(name)
  window.scrollTo(0,0)
 }}>{name}</button>)}
 </div>
}
