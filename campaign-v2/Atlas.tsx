import {useEffect,useRef,useState} from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import {colours,results,seats} from './data'

const national=L.latLngBounds([[-44,112],[-10,154]])
type Props={seat:string,choose:(seat:string)=>void,focus:number,booth:number,onPin:(i:number)=>void}
export default function Atlas({seat,choose,focus,booth,onPin}:Props){
 const el=useRef<HTMLDivElement>(null)
 const map=useRef<L.Map|null>(null)
 const areas=useRef(new Map<string,L.Polygon>())
 const [status,ready]=useState('Loading boundaries…')
 const [overview,setOverview]=useState(true)
 const [place,setPlace]=useState('')
 const home=()=>{map.current?.fitBounds(national,{animate:false});setOverview(true);setPlace('')}
 useEffect(()=>{
  const m=map.current=L.map(el.current!,{preferCanvas:true,zoomSnap:.25,minZoom:2,maxZoom:16,attributionControl:false,zoomAnimation:false})
  home()
  const observer=new ResizeObserver(()=>m.invalidateSize())
  observer.observe(el.current!)
  const controller=new AbortController()
  fetch('../campaign-geography/seats.geojson',{signal:controller.signal}).then(r=>r.json()).then(data=>{
    if(controller.signal.aborted)return
    L.geoJSON(data,{onEachFeature(f,l){
      const name=f.properties.name
      const s=seats.find(s=>s.n===name)!
      const area=l as L.Polygon
      area.setStyle({fillColor:colours[s.inc],fillOpacity:.79,color:'#fff8e5',weight:.9})
      area.bindTooltip(name+' · '+s.inc,{sticky:true})
      area.on('click',()=>choose(name))
      areas.current.set(name,area)
    }}).addTo(m)
    ready('')
  }).catch(()=>{if(!controller.signal.aborted)ready('Map unavailable. Use the electorate list.')})
  return ()=>{controller.abort();observer.disconnect();m.remove();areas.current.clear()}
 },[])
 useEffect(()=>{
   if(status)return
   const m=map.current!, a=areas.current.get(seat)!
   a.setStyle({color:'#172b37',weight:3,fillOpacity:.94}).bringToFront()
   m.fitBounds(a.getBounds(),{padding:[20,20],maxZoom:13,animate:false})
   setOverview(false)
   setPlace('')
   const layer=L.layerGroup()
   const points=results(seat).b
   points.forEach(([lat,lon,votes,share,,name],index)=>{
     if(lat==null||lon==null||!votes)return
     L.circleMarker([lat,lon],{radius:6,color:'#fff9e8',weight:2,fillColor:'#132e40',fillOpacity:1})
       .bindTooltip(name).on('click',()=>{onPin(index);m.setView([lat,lon],Math.max(m.getZoom(),13));setPlace(name+' · '+votes.toLocaleString('en-AU')+' votes · '+(share/10).toFixed(1)+'% '+results(seat).f[0][1])}).addTo(layer)
   })
   function zoom(){if(m.getZoom()>=8)layer.addTo(m);else layer.remove();setOverview(m.getZoom()<5)}
   zoom();m.on('zoomend',zoom)
   return ()=>{m.off('zoomend',zoom);layer.remove();a.setStyle({color:'#fff8e5',weight:.9,fillOpacity:.79})}
 },[seat,status,focus])
 useEffect(()=>{
   const row=results(seat).b[booth]
   if(!row||status||row[0]==null||row[1]==null)return
   map.current!.setView([row[0],row[1]],14)
   setPlace(row[5]+' · '+row[2].toLocaleString('en-AU')+' votes · '+(row[3]/10).toFixed(1)+'% '+results(seat).f[0][1])
 },[booth,seat,status])
 return <div className="atlas">
 <div className="modes"><button aria-pressed={overview} onClick={home}>Australia</button><button onClick={()=>choose(seat)}>Locate {seat}</button></div>
 <div className="geo" ref={el} aria-label="Map of federal electorates"/>
 <div role="status">{status||place||(overview?'Select an electorate':'Zoom in for polling places')}</div>
 <div className="legend">{Object.keys(colours).slice(0,4).map(p=><span key={p}><i style={{background:colours[p]}}/>{p}</span>)}</div>
 <p>Simulator seats · 2025 AEC booths · <a href="https://geo.abs.gov.au/arcgis/rest/services/ASGS2025/CED/MapServer/1">Adapted ABS boundaries</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a> · Leaflet</p>
 </div>
}
