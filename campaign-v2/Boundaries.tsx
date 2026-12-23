import {useEffect,useRef,useState} from 'react'
import {createPortal} from 'react-dom'
import L from 'leaflet'
import {areasOf} from './areas'
import {spotsOf} from './places'
import './boundaries.css'

type Layer='SAL'|'POA'
type Entry={name:string,code:string,polygon:L.GeoJSON,area?:string}
const normal={color:'#365b5b',weight:1.2,fillColor:'#538e83',fillOpacity:.15}
const highlight={color:'#8d411f',weight:2,fillColor:'#edac40',fillOpacity:.55}
const source='https://www.abs.gov.au/statistics/standards/australian-statistical-geography-standard-asgs/edition-3-july-2021-june-2026/access-and-downloads/digital-boundary-files'

// Fetch only the selected seat and layer. Neither inspection nor zoom touches campaign state.
export async function boundaries(seat:string,layer:Layer,signal:AbortSignal){
 const response=await fetch('../campaign-geography/'+layer+'/'+encodeURIComponent(seat)+'.geojson',{signal})
 if(!response.ok)throw Error('Layer unavailable')
 const data:GeoJSON.FeatureCollection=await response.json()
 const areas=areasOf(seat)
 const entries:Entry[]=[]
 for(const feature of data.features){
  const p=feature.properties
  if(!p||p.seat!==seat||p.review)continue
  const area=layer==='SAL'?areas?.areas[areas.localities[p.code]]?.name:undefined
  const polygon=L.geoJSON(feature,{style:normal,bubblingMouseEvents:false})
  const label=document.createElement('span')
  label.textContent=p.name+(area?' · '+area:'')
  polygon.bindTooltip(label,{sticky:true})
  entries.push({polygon,area,code:p.code,name:p.name})
 }
 if(!entries.length)throw Error('No boundaries')
 return entries.sort((a,b)=>a.name.localeCompare(b.name))
}

export function ExploreSeat({seat}:{seat:string}){
 const [open,setOpen]=useState(false)
 return <>
  <button type="button" className="exploreSeat" onClick={()=>setOpen(true)} aria-haspopup="dialog">
   <svg className="foldMap" aria-hidden="true" viewBox="0 0 28 28" width="27" height="27" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round">
    <path d="M2 6l8-3 8 3 8-3v19l-8 3-8-3-8 3zM10 3v19m8-16v19"/>
    <path strokeDasharray="2 2" d="M5 18q4-12 10-5t8-4"/>
   </svg>
   Suburbs &amp; Postcodes
   <svg className="mapArrow" aria-hidden="true" viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M7 17 17 7M7 7h10v10"/>
   </svg>
  </button>
  {open&&createPortal(<Explorer key={seat} seat={seat} close={()=>setOpen(false)}/>,document.body)}
 </>
}

function Explorer({seat,close}:{seat:string,close:()=>void}){
 const dialog=useRef<HTMLDialogElement>(null),canvas=useRef<HTMLDivElement>(null)
 const [layer,setLayer]=useState<Layer>('SAL')
 const [entries,setEntries]=useState<Entry[]>([])
 const [selected,select]=useState('')
 const [failed,fail]=useState(false)
 const map=useRef<L.Map|null>(null)
 const chosen=entries.find(e=>e.code===selected)
 useEffect(()=>{
  const d=dialog.current!
  d.showModal()
  const m=map.current=L.map(canvas.current!,{zoomSnap:.1,attributionControl:false,zoomAnimation:false})
  const resize=new ResizeObserver(()=>m.invalidateSize())
  resize.observe(canvas.current!)
  return ()=>{resize.disconnect();m.remove();map.current=null;d.close()}
 },[])
 useEffect(()=>{
  const m=map.current!,controller=new AbortController()
  const group=L.layerGroup().addTo(m)
  fail(false);setEntries([]);select('')
  boundaries(seat,layer,controller.signal).then(list=>{
   if(controller.signal.aborted)return
   for(const item of list)item.polygon.on('click',()=>select(item.code)).addTo(group)
   setEntries(list)
  }).catch(()=>{if(!controller.signal.aborted)fail(true)})
  return ()=>{controller.abort();group.remove()}
 },[seat,layer])
 useEffect(()=>{
  if(!entries.length)return
  const bounds=L.latLngBounds([]),stops=[...spotsOf(seat).values()],middle=stops.length?L.latLngBounds(stops).pad(.5):undefined
  for(const item of entries){
   const box=item.polygon.getBounds()
   // Sydney holds Lord Howe Island, Fenner Jervis Bay and Lingiari Christmas Island. Keep those selectable at their own scale.
   if(chosen?item===chosen:middle?middle.intersects(box):seat!=='Sydney'||box.getWest()<152)bounds.extend(box)
  }
  chosen?.polygon.setStyle(highlight).bringToFront()
  map.current?.fitBounds(bounds,{padding:[18,18],animate:false,maxZoom:15})
  return ()=>{chosen?.polygon.setStyle(normal)}
 },[entries,chosen,seat])
 return <dialog className="seatExplorer" ref={dialog} aria-label={seat+' boundaries'} onClose={close}>
  <header><strong>{seat}</strong><button onClick={()=>dialog.current?.close()}>Close</button></header>
  <div className="geoTabs">
   <button aria-pressed={layer==='SAL'} onClick={()=>setLayer('SAL')}>Suburbs</button>
   <button aria-pressed={layer==='POA'} onClick={()=>setLayer('POA')}>Postcodes</button>
  </div>
  <select value={selected} disabled={!entries.length} aria-label="Find Boundary" onChange={e=>select(e.target.value)}>
   <option value="">{failed?'Map unavailable':!entries.length?'Loading…':'All '+entries.length+(layer==='SAL'?' localities':' postal areas')}</option>
   {entries.map(e=><option key={e.code} value={e.code}>{e.name}</option>)}
  </select>
  <div ref={canvas} className="regionCanvas"/>
  <div role="status">{failed?'Check your connection and reopen the map.':chosen?chosen.name+(chosen.area?' · '+chosen.area+' campaign area':''):'Select a boundary on the map or in the list.'}</div>
  <small>Adapted <a href={source} target="_blank" rel="noreferrer">ABS 2021</a> · 2025 seats · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. Small fragments omitted. Postal areas approximate postcodes.</small>
 </dialog>
}
