import type {House} from './house'
// Softer tints keep black labels, pins and boundaries readable on the beta desk.
const softColours:Record<string,string>={ALP:'#d88f8b',COA:'#9ab4d6',GRN:'#9fca9f',IND:'#dcc48a',Other:'#c2aed2'}
const partyName:Record<string,string>={ALP:'Labor',COA:'Coalition',GRN:'Greens'}
const forecastColours:Record<string,string>={ALP:'#b03445',COA:'#245789',GRN:'#347852',IND:'#887043',Other:'#684e85'}
import {useEffect,useRef,useState} from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import {colours,results,seats} from './data'

const national=L.latLngBounds([[-44,112],[-10,154]])
type Props={smooth?:boolean,picked?:string,spread?:string,sites?:string[],origin?:string,selected?:string,prior?:House,targeting?:boolean,projection?:House,final?:boolean,stops?:string[],seat:string,choose:(seat:string)=>void,focus:number,booth:number,onPin:(i:number)=>void}
// Leaflet drops any camera move asked for during a zoom. Finish the running zoom first so the latest request wins.
const settleZoom=(m:L.Map)=>{
 const inner=m as unknown as {_animatingZoom?:boolean,_onZoomTransitionEnd?:()=>void}
 if(inner._animatingZoom)inner._onZoomTransitionEnd?.()
}
export default function Atlas({smooth=false,picked,spread,sites,origin,selected,prior,targeting,projection,final,seat,choose,focus,booth,onPin,stops}:Props){
 const callback=useRef(choose)
 callback.current=choose
 const current=useRef(projection)
 current.current=projection
 const tint=smooth?softColours:forecastColours
 const palette=projection?tint:colours
 const line=smooth?{color:'#1a1814b0',weight:.5}:{color:'#fff8e5',weight:.9}
 const pin=useRef(onPin)
 pin.current=onPin
 const [layer,setLayer]=useState('Forecast')
 const siteKey=JSON.stringify(sites)
 const stopKey=JSON.stringify(stops)
 const el=useRef<HTMLDivElement>(null)
 const map=useRef<L.Map|null>(null)
 const areas=useRef(new Map<string,L.Polygon>())
 const moved=useRef(false),lastFocus=useRef(focus),refit=useRef<()=>void>(undefined)
 const [status,ready]=useState('Loading boundaries…')
 const [overview,setOverview]=useState(true)
 const [place,setPlace]=useState('')
 const home=()=>{if(map.current)settleZoom(map.current);map.current?.fitBounds(national,{animate:smooth&&moved.current});setOverview(true);setPlace('')}
 useEffect(()=>{
  // SVG avoids a pending canvas redraw after the board unmounts.
  const m=map.current=L.map(el.current!,{preferCanvas:false,zoomSnap:.25,minZoom:2,maxZoom:16,attributionControl:false,zoomAnimation:smooth,markerZoomAnimation:smooth,zoomControl:!smooth})
  const far=()=>el.current?.toggleAttribute('data-far',m.getZoom()<6.5)
  far();m.on('zoomend',far)
  if(smooth)L.control.zoom({position:'bottomright'}).addTo(m)
  home()
  let tall=el.current!.clientHeight
  const observer=new ResizeObserver(()=>{
   m.invalidateSize()
   // A phone switches between a map strip and a full map. Frame the stops again for the new shape.
   const now=el.current?.clientHeight??0
   if(smooth&&Math.abs(now-tall)>60){tall=now;refit.current?.()}
  })
  observer.observe(el.current!)
  const controller=new AbortController()
  fetch('../campaign-geography/seats.geojson',{signal:controller.signal}).then(r=>r.json()).then(data=>{
    if(controller.signal.aborted)return
    L.geoJSON(data,{onEachFeature(f,l){
      const name=f.properties.name
      const s=seats.find(s=>s.n===name)!
      const area=l as L.Polygon
      area.setStyle({fillColor:smooth?'#d9d2be':colours[s.inc],fillOpacity:smooth?1:.79,...line})
      area.bindTooltip(name+' · '+s.inc,{sticky:true})
      area.on('click',()=>{
        const row=current.current?.rows.find(r=>r.name===name)
        if(row)setPlace(name+' · '+row.winner+' +'+row.margin.toFixed(2)+' vs '+row.runner)
        if(!row||targeting)callback.current(name)
      })
      areas.current.set(name,area)
    }}).addTo(m)
    ready('')
  }).catch(()=>{if(!controller.signal.aborted)ready('Map unavailable. Use the electorate list.')})
  return ()=>{controller.abort();observer.disconnect();map.current=null;m.stop();m.remove();areas.current.clear()}
 },[])
 useEffect(()=>{
   if(status)return
   if(!projection)return
   for(const [i,r] of projection.rows.entries()){
    const area=areas.current.get(r.name)
    const faded=layer==='Close races'?r.margin>2:layer==='Changes'?prior?.rows[i].winner===r.winner:false
    area?.setStyle({fillColor:faded?(smooth?'#ddd6c3':'#c5cdd1'):tint[r.winner]??tint.Other})
    area?.setTooltipContent(r.name+' · '+r.winner+' +'+r.margin.toFixed(2)+' vs '+r.runner)
   }
 },[status,projection,layer,prior])
 useEffect(()=>{
  if(status||!sites)return
  const group=L.layerGroup().addTo(map.current!)
  const centre=(name:string)=>areas.current.get(name)!.getCenter()
  const from=origin&&centre(origin)
  if(from&&selected)L.polyline([from,centre(selected)],{weight:3,dashArray:'6 6',color:smooth?'#1a1814':'#142939',interactive:false,className:'route'}).addTo(group)
  const m=map.current!
  if(selected&&spread){
   L.polyline([centre(selected),centre(spread)],{weight:4,color:'#f3a823',interactive:false}).addTo(group)
   L.circleMarker(centre(spread),{radius:17,color:'#ffcf4b',weight:4,fillOpacity:.15,interactive:false,className:'blitzTarget'}).addTo(group)
  }
  const pins=L.layerGroup().addTo(group)
  function drawPins(){
   pins.clearLayers()
   const remaining=new Set(sites)
   for(const first of remaining){
    const nearby=[...remaining].filter(name=>m.latLngToLayerPoint(centre(first)).distanceTo(m.latLngToLayerPoint(centre(name)))<32)
    nearby.forEach(n=>remaining.delete(n))
    const grouped=nearby.length>1
    const bounds=L.latLngBounds(nearby.map(centre))
    const label=grouped?'Zoom to '+nearby.join(', '):'Venue '+(sites!.indexOf(first)+1)+' · '+first
    const picked=selected&&nearby.includes(selected)
    const icon=L.divIcon({className:'tourPin'+(picked?' pickedStop':'')+(grouped?' tourCluster':''),
     html:grouped?String(nearby.length)+'×':String(sites!.indexOf(first)+1),iconSize:grouped?[34,34]:[26,26]})
    function inspect(){
     if(grouped)m.fitBounds(bounds,{padding:[35,35],maxZoom:14,animate:smooth})
     else callback.current(first)
    }
    L.marker(bounds.getCenter(),{icon,title:label,alt:label,zIndexOffset:300}).bindTooltip(label)
     .on('click',inspect).on('keydown',event=>{if(event.originalEvent.key===' '){event.originalEvent.preventDefault();inspect()}}).addTo(pins)
   }
  }
  drawPins()
  m.on('zoomend',drawPins)
  return ()=>{m.off('zoomend',drawPins);group.remove()}
 },[status,siteKey,origin,selected,spread])
 useEffect(()=>{
  if(!spread||!selected||status)return
  const points=[spread,selected].map(n=>areas.current.get(n)!.getCenter())
  map.current?.fitBounds(L.latLngBounds(points),{padding:[35,35],maxZoom:12,animate:smooth})
 },[spread,selected,status])
 useEffect(()=>{
   if(status)return
   const m=map.current!, a=areas.current.get(seat)!
   a.setStyle({color:smooth?'#1a1814':'#172b37',weight:3,fillOpacity:smooth?1:.94}).bringToFront()
   // Sydney includes Lord Howe Island. Fit the dealt stops, even when one is offshore.
   const points=results(seat).b
   const tour=L.latLngBounds([])
   for(const [lat,lon,,,kind,name] of points){
    if(kind===1&&lat!=null&&lon!=null&&stops?.includes(name))tour.extend([lat,lon])
   }
   const frame=(animate:boolean)=>{
    if(smooth&&el.current!.clientHeight<60)return
    // Leaflet keeps its old size until told. An animated fit against that size lands in the wrong place.
    if(smooth&&m.getSize().y!==el.current!.clientHeight){m.invalidateSize({animate:false});animate=false}
    settleZoom(m)
    const room=smooth?Math.min(54,el.current!.clientHeight*.17):30
    m.fitBounds(tour.isValid()?tour:a.getBounds(),{padding:[room,room],maxZoom:13,animate})
   }
   refit.current=targeting?()=>{if(m.getZoom()<5.5&&el.current!.clientHeight>=60)m.fitBounds(national,{animate:false})}:()=>frame(false)
   // On the beta desk only an explicit zoom moves a national map. Picking a card never does.
   if(!targeting||(smooth?focus!==lastFocus.current:focus>0))frame(smooth&&moved.current)
   moved.current=true
   lastFocus.current=focus
   setOverview(m.getZoom()<5)
   setPlace('')
   const layer=L.layerGroup(),markers=L.layerGroup()
   points.forEach(([lat,lon,votes,share,kind,name],index)=>{
     if(lat==null||lon==null||!votes)return
     const number=kind===1?(stops?.indexOf(name)??-1):-1
     if(number>=0){
       const label=(number===0?'Rival · ':'Venue '+(number+1)+' · ')+name
       const icon=L.divIcon({className:'venuePin pin'+number,html:String(number+1),iconSize:[26,26]})
       L.marker([lat,lon],{icon,title:label,alt:label}).bindTooltip(label)
        .on('click',()=>pin.current(index)).on('keydown',event=>{if(['Enter',' '].includes(event.originalEvent.key)){event.originalEvent.preventDefault();pin.current(index)}}).addTo(markers)
       return
     }
     L.circleMarker([lat,lon],smooth?{radius:2.5,stroke:false,fillColor:'#1a1814',fillOpacity:.75}:{radius:stops?3:6,color:'#fff9e8',weight:2,fillColor:'#132e40',fillOpacity:1})
       .bindTooltip(name).on('click',()=>{pin.current(index);m.setView([lat,lon],Math.max(m.getZoom(),13));setPlace('2025 · '+name+' · '+votes.toLocaleString('en-AU')+' votes · '+(share/10).toFixed(1)+'% '+results(seat).f[0][1])}).addTo(layer)
   })
   function zoom(){
    if(m.getZoom()>=8)layer.addTo(m);else layer.remove()
    if(m.getZoom()>=5)markers.addTo(m);else markers.remove()
    setOverview(m.getZoom()<5)
   }
   zoom();m.on('zoomend',zoom)
   return ()=>{m.off('zoomend',zoom);if(map.current!==m)return;layer.remove();markers.remove();a.setStyle({...line,fillOpacity:smooth?1:.79})}
 },[seat,status,focus,stopKey,targeting])
 useEffect(()=>{
   const row=results(seat).b[booth]
   if(!row||status||row[0]==null||row[1]==null||smooth&&el.current!.clientHeight<60)return
   settleZoom(map.current!)
   // Keep the camera still when the chosen stop is already in view.
   if(!smooth||!map.current!.getBounds().pad(-.02).contains([row[0],row[1]]))map.current!.setView([row[0],row[1]],stops?12:14,{animate:smooth})
   setPlace('2025 · '+row[5]+' · '+row[2].toLocaleString('en-AU')+' votes · '+(row[3]/10).toFixed(1)+'% '+results(seat).f[0][1])
 },[booth,seat,status])
 useEffect(()=>{
  // Name seats with room on screen, largest first, so labels never collide.
  if(!smooth||status||!projection||!el.current?.clientHeight)return
  const m=map.current!,names=L.layerGroup().addTo(m)
  function write(){
   names.clearLayers()
   const taken:L.Bounds[]=[],view=m.getPixelBounds()
   const places=[...(sites??[]).map(n=>areas.current.get(n)?.getBounds().getCenter()),...(m.getZoom()>=5?stops??[]:[]).map(n=>{
    const row=results(seat).b.find(b=>b[5]===n)
    return row?.[0]!=null&&row[1]!=null?L.latLng(row[0],row[1]):undefined})]
   const pins=places.flatMap(p=>p?[L.bounds(m.project(p).subtract([22,22]),m.project(p).add([22,22]))]:[])
   const boxes=projection!.rows.flatMap(r=>{
    const area=areas.current.get(r.name)
    if(!area)return []
    const b=area.getBounds(),a=m.project(b.getNorthWest()),z=m.project(b.getSouthEast())
    return z.x-a.x<96||z.y-a.y<54||a.x>view.max!.x||z.x<view.min!.x||a.y>view.max!.y||z.y<view.min!.y?[]:[{r,area,size:(z.x-a.x)*(z.y-a.y)}]
   }).sort((a,b)=>Number(b.r.name===seat)-Number(a.r.name===seat)||b.size-a.size).slice(0,14)
   for(const {r,area} of boxes){
    // A name moves clear of the numbered pins, or is left out when nothing nearby is free.
    const middle=m.project(area.getCenter())
    const spots=[[0,0],[0,42],[0,-42],...(r.name===seat?[[-86,0],[86,0],[-78,42],[78,42],[0,78],[0,-78]]:[])]
    const found=spots.map(([x,y])=>middle.add([x,y])).find(p=>{
     const spot=L.bounds([p.x-62,p.y-19],[p.x+62,p.y+19])
     return p.x>view.min!.x+58&&p.x<view.max!.x-58&&p.y>view.min!.y+20&&p.y<view.max!.y-48&&!taken.some(t=>t.intersects(spot))&&!pins.some(t=>t.intersects(spot))
    })
    if(!found)continue
    const at=found,box=L.bounds([at.x-64,at.y-22],[at.x+64,at.y+22])
    taken.push(box)
    L.marker(m.unproject(at),{interactive:false,keyboard:false,zIndexOffset:-500,icon:L.divIcon({className:'seatName'+(r.name===seat?' main':''),iconSize:[128,40],
     html:'<b>'+r.name.replace(/[<&]/g,'')+'</b><span>'+(partyName[r.winner]??'Crossbench')+' ahead</span>'})}).addTo(names)
   }
  }
  write()
  m.on('moveend',write)
  return ()=>{m.off('moveend',write);if(map.current===m)names.remove()}
 },[status,projection,seat,smooth,siteKey,stopKey])
 // Election night shows the whole country, wherever the player last zoomed.
 useEffect(()=>{if(smooth&&targeting&&final&&!status)home()},[final,status,smooth,targeting])
 useEffect(()=>{
  if(!smooth||status||!selected||final)return
  const at=areas.current.get(selected)!.getCenter(),m=map.current!
  if(!m.getBounds().contains(at))m.panTo(at,{animate:true,duration:.4})
 },[selected,status,smooth])
 useEffect(()=>{
  if(!smooth)return
  // Mark the pin without rebuilding markers, which would restart their entrance.
  const show=()=>el.current?.querySelectorAll<HTMLElement>('.venuePin').forEach(p=>p.classList.toggle('chosen',!!picked&&p.title.endsWith(' · '+picked)))
  show()
  const timer=setTimeout(show,60)
  return ()=>clearTimeout(timer)
 },[picked,stopKey,status,focus,smooth])
 return <div className="atlas">
 <div className="modes"><button aria-pressed={overview} onClick={home}>Australia</button><button onClick={()=>choose(seat)}>Locate {seat}</button>
 {sites&&<select aria-label="Map layer" value={layer} onChange={e=>setLayer(e.target.value)}>
 <option>Forecast</option><option value="Close races">Within 2 pts</option>{prior&&<option value="Changes">Changed hands</option>}</select>}
 </div>
 <div className="geo" ref={el} aria-label="Map of federal electorates"/>
 <div role="status">{status||place||(stops&&!overview?'1 · Rival     /     2 & 3 · Other venues':overview?'Select an electorate':'Zoom in for polling places')}</div>
 {projection&&<small>{final?'House winners':'Projected winners'} · {projection.rows.length} seats</small>}
 <div className="legend">{Object.keys(palette).slice(0,projection?5:4).map(p=><span key={p}><i style={{background:palette[p]}}/>{p}</span>)}</div>
 <p>Simulator seats · 2025 AEC booths · <a href="https://geo.abs.gov.au/arcgis/rest/services/ASGS2025/CED/MapServer/1">Adapted ABS boundaries</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a> · Leaflet</p>
 </div>
}
