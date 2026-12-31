import {boundaries} from './Boundaries'
import type {House} from './house'
import {trial} from './beta'
import {onChip,partyNames,seatParty,solid,tint as softTint} from './partyColours'
const forecastColours:Record<string,string>={ALP:'#b03445',COA:'#245789',GRN:'#347852',IND:'#887043',Other:'#684e85'}
import {useEffect,useMemo,useRef,useState} from 'react'
import {animationPace} from './motion'
import {parties,partyOf} from './service'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import {colours,results,seats} from './data'
import {actSpot,chipRows,fitText,stateTally,type Line} from './states'
import offices from './offices.json'
import {mapStage} from './mapReady'
import {glide,stopGlide,type Glide} from './glide'
import {ArtLayer,SeatLayer,Touch,cities,flat,loadArt,loadEdges,outsideOf,type Art,type Lines} from './mapArt'

type Row={name:string,state:string,winner:string}
const partyRoom=(r:Row)=>seatParty(r.winner,r,seats)
/** Softer tints keep black labels, pins and boundaries readable on the beta desk. */
const soft=(r:Row)=>softTint(partyRoom(r))
/** Safe seats fade back towards warm paper on the national desk so seats in play stand out. */
const wash=(hex:string)=>{
 const m=hex.match(/^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i)
 if(!m)return hex
 const mix=(a:number,b:number)=>Math.round(a*.44+b*.56).toString(16).padStart(2,'0')
 return '#'+mix(parseInt(m[1],16),0xe2)+mix(parseInt(m[2],16),0xda)+mix(parseInt(m[3],16),0xc7)
}
const national=L.latLngBounds([[-44,112],[-10,154]])
type Props={open?:boolean,onStop?:(j:number)=>void,smooth?:boolean,picked?:string,spread?:string,sites?:string[],origin?:string,selected?:string,prior?:House,targeting?:boolean,projection?:House,final?:boolean,stops?:string[],spots?:ReadonlyMap<string,[number,number]>,rival?:number,voting?:readonly string[],shared?:(name:string)=>string|undefined,seat:string,choose:(seat:string)=>void,focus:number,booth:number,onPin:(i:number)=>void,zones?:{name:string,near:boolean,size:string,label:[number,number],shape:[number,number][][],edge?:[number,number][][],standing?:number}[],bus?:{from?:string,next?:string,turn:number},flightTrail?:string[],rivalPlane?:{at:string,from?:string,who:string,mode:string,turn:number},nationalBase?:{city:string,state:string,at:[number,number],free:boolean},stateStanding?:Readonly<Record<string,number>>,signParty?:'ALP'|'COA'}
// Leaflet drops any camera move asked for during a zoom. Finish the running zoom first so the latest request wins.
const settleZoom=(m:L.Map)=>{
 const inner=m as unknown as {_animatingZoom?:boolean,_onZoomTransitionEnd?:()=>void}
 stopGlide(m)
 if(inner._animatingZoom)inner._onZoomTransitionEnd?.()
}
export default function Atlas({open=false,onStop,smooth=false,picked,spread,sites,origin,selected,prior,targeting,projection,final,seat,choose,focus,booth,onPin,stops,spots,rival=0,voting,shared,bus,zones,flightTrail,rivalPlane,nationalBase,stateStanding,signParty}:Props){
 const callback=useRef(choose)
 callback.current=choose
 const stopped=useRef(onStop)
 stopped.current=onStop
 const current=useRef(projection)
 current.current=projection
 const liveFinal=useRef(final),liveLayer=useRef('Forecast')
 liveFinal.current=final
 const tint=forecastColours
 const palette=projection?tint:colours
 // The beta draws the seats on canvas: a vector layer this size froze the page every time the zoom changed.
 const swift=smooth&&trial
 const line=smooth?{color:'#1a1814b0',weight:.5}:{color:'#fff8e5',weight:.9}
 const pin=useRef(onPin)
 pin.current=onPin
 const [layer,setLayer]=useState('Forecast')
 liveLayer.current=layer
 const siteKey=JSON.stringify(sites),trailKey=JSON.stringify(flightTrail),stateStandKey=JSON.stringify(stateStanding)
 const stopKey=JSON.stringify([stops,rival]),voteKey=voting?.join()
 // Beta stops are suburbs and polling places with their own positions. The standard game uses its booths.
 const spot=(name:string):[number,number]|undefined=>{
  const own=spots?.get(name)
  if(own||spots)return own
  const row=results(seat).b.find(b=>b[5]===name)
  return row?.[0]!=null&&row[1]!=null?[row[0],row[1]]:undefined
 }
 const el=useRef<HTMLDivElement>(null)
 const driven=useRef(''),flown=useRef(''),stateSigns=useRef(new Map<string,number>())
 const map=useRef<L.Map|null>(null),land=useRef<SeatLayer>(undefined)
 const seatTips=useRef(new Map<string,string>())
 const areas=useRef(new Map<string,L.Polygon>())
 const moved=useRef(false),lastFocus=useRef(focus),refit=useRef<(animate?:boolean)=>void>(undefined)
 const [status,ready]=useState('Loading boundaries…')
 const [overview,setOverview]=useState(true)
 const [place,setPlace]=useState('')
 const art=useRef<{layer:ArtLayer,data:Art}>(undefined),[drawn,setDrawn]=useState('')
 // Leave space for the capital city boxes.
 const room=()=>{
  if(!smooth)return {}
  const {top,bottom}=cover(),wide=innerWidth>980,hand=bottom>120
  // On a computer the tools sit in the corners and the card titles leave gaps, so the country fills the space between.
  // It stands a little to the right, which keeps Tasmania clear of the middle title.
  if(wide&&hand)return {paddingTopLeft:[innerWidth>1200?260:130,10] as [number,number],paddingBottomRight:[innerWidth>1200||!targeting?150:330,bottom-32] as [number,number]}
  return {paddingTopLeft:[wide&&targeting?150:4,top] as [number,number],paddingBottomRight:[wide&&targeting?150:4,bottom] as [number,number]}
 }
 /** The tools float over the top of the beta map and the cards over the bottom. Frame everything in the space between. */
 const cover=()=>{
  const desk=el.current?.closest('.deskMain'),rows=desk?.querySelector<HTMLElement>('.handRows'),tools=desk?.querySelector<HTMLElement>('.staminaBar')
  if(!desk||!rows)return {top:4,bottom:4}
  const high=el.current!.clientHeight,top=(tools?.querySelector<HTMLElement>('.meter')?.offsetHeight??40)+16+(innerWidth<=980&&desk.parentElement!.dataset.view==='-1'?targeting?106:56:0)
  const away=desk.parentElement!.dataset.view==='-1'
  const bottom=away?12:rows.offsetHeight+(innerWidth>980?42:14)
  return high-top-bottom>90?{top,bottom}:{top:4,bottom:Math.min(bottom,Math.max(4,high-100))}
 }
 const gap=()=>innerWidth>980?{left:150,right:150,y:26}:{left:40,right:92,y:22}
 // Western Australia fills a phone before it reaches zoom 5. Opening a state shows its seats whatever its size.
 const into=useRef<number>(undefined)
 // A seat the size of the Northern Territory fills the map before zoom 5 too, so its own view decides where the country view starts.
 const seatZoom=()=>{
  if(!smooth||targeting||!spots?.size||!map.current)return 99
  const c=cover(),g=gap()
  return map.current.getBoundsZoom(L.latLngBounds([...spots.values()]),false,L.point(g.left+g.right,c.top+c.bottom+2*g.y))
 }
 const brink=useRef(5)
 const wide=()=>{
  const z=map.current?.getZoom()??0
  if(into.current!==undefined&&z<into.current-.2)into.current=undefined
  return z<brink.current&&into.current===undefined
 }
 const zoomState=(state:string)=>{
  const m=map.current,inside=(projection?.rows??[]).flatMap(r=>r.state===state?areas.current.get(r.name)??[]:[])
  if(!m||!inside.length)return
  settleZoom(m)
  const box=inside.reduce((b,a)=>b.extend(a.getBounds()),L.latLngBounds([]))
  into.current=m.getBoundsZoom(box,false,smooth?L.point(20,cover().top+cover().bottom+12):L.point(20,20))
  const {top,bottom}=cover()
  m.fitBounds(box,smooth?{animate:true,paddingTopLeft:[10,top+6],paddingBottomRight:[10,bottom+6]}:{animate:true,padding:[10,10]})
 }
 const stateView=useRef(zoomState)
 stateView.current=zoomState
 /** The whole country, framed. This is as far out as the map goes, so it never becomes a small island in a lot of sea. */
 const whole=()=>{
  const m=map.current!,{paddingTopLeft:a=[4,4],paddingBottomRight:b=[4,4]}=room()
  if(smooth)m.options.minZoom=1
  const view=(m as unknown as {_getBoundsCenterZoom:(b:L.LatLngBounds,o:object)=>{center:L.LatLng,zoom:number}})._getBoundsCenterZoom(national,{paddingTopLeft:a,paddingBottomRight:b})
  if(smooth&&m.getSize().y>=60&&m.getSize().x>=60)m.options.minZoom=view.zoom
  return view
 }
 const home=()=>{into.current=undefined;if(map.current)whole();if(map.current)settleZoom(map.current);map.current?.fitBounds(national,{animate:smooth&&moved.current,...room()});setOverview(true);setPlace('')}
 useEffect(()=>{
  // Ask for the seat's own map at the same time as the national outline.
  if(smooth&&!targeting)loadArt(seat).catch(()=>{})
  // Overscan beyond the viewport so the SVG clip edge stays off screen during zoom.
  const backdrop=swift?new Touch({pane:'geography',padding:.35}):L.svg({pane:'geography',padding:.6})
  const overlay=L.svg({padding:swift?.35:.6})
  // SVG avoids a pending canvas redraw after the board unmounts.
  const m=map.current=L.map(el.current!,{preferCanvas:false,...(smooth?{renderer:overlay}:{}),zoomDelta:swift?.8:smooth&&!targeting?.5:1,wheelPxPerZoomLevel:smooth&&!targeting?120:60,zoomSnap:smooth?.01:.25,bounceAtZoomLimits:!smooth,minZoom:smooth?1:2,maxZoom:16,attributionControl:false,zoomAnimation:smooth,markerZoomAnimation:smooth,zoomControl:!smooth,...(swift?{scrollWheelZoom:false}:{})})
  // Keep the national geography beneath transparent streets and above the sea.
  if(smooth)m.createPane('geography').style.zIndex='320'
  let glider:Glide|undefined
  if(smooth){
   // Leaflet normally clips paths until moveend. Refresh before a long drag
   // or inertial pan exhausts the buffer, never during a zoom transform.
   let anchor=L.point(0,0),zooming=false
   // Leaflet normally stretches the original clipped SVG until touchend.
   // Reproject before the visible window reaches that clip, even for an
   // off-centre pinch. Between refreshes Leaflet keeps its fast transforms.
   let buffered:L.LatLngBounds|undefined
   let baseZoom=0
   const layers=swift?[overlay]:[backdrop,overlay]
   const remember=()=>{buffered=m.getBounds().pad(swift?.3:.52);baseZoom=m.getZoom()}
   m.whenReady(()=>m.on('zoomstart',()=>{zooming=true;remember()}))
   m.on('zoom',event=>{
    if(!('pinch' in event||'glide' in event)||!buffered)return
    if(buffered.contains(m.getBounds().pad(.06))&&Math.abs(m.getZoom()-baseZoom)<('glide' in event?.6:swift?.34:.65))return
    for(const layer of layers){
     if(m.hasLayer(layer))(layer as L.Renderer & {_reset:()=>void})._reset()
    }
    remember()
   })
   m.on('zoomend moveend',()=>{zooming=false;anchor=m.containerPointToLayerPoint([0,0])})
   m.on('move',()=>{
    if(zooming)return
    const at=m.containerPointToLayerPoint([0,0]),delta=at.subtract(anchor),size=m.getSize()
    const spare=swift?.2:.32
    if(Math.abs(delta.x)<size.x*spare&&Math.abs(delta.y)<size.y*spare)return
    anchor=at
    for(const renderer of layers){
     if(m.hasLayer(renderer))(renderer as L.Renderer & {_update:()=>void})._update()
    }
   })
  }
  // Share one delay across all seats. A click or camera move cancels the hover.
  const tip=L.tooltip({offset:[12,0]})
  let timer:number|undefined
  const cancelTip=()=>{window.clearTimeout(timer);tip.remove()}
  const hoverSeat=(name:string,e:L.LeafletMouseEvent)=>{
   cancelTip()
   if(e.originalEvent.buttons||('sourceCapabilities' in e.originalEvent && (e.originalEvent.sourceCapabilities as {firesTouchEvents?:boolean}|null)?.firesTouchEvents))return
   timer=window.setTimeout(()=>{
    const label=seatTips.current.get(name)
    if(label)tip.setContent(label).setLatLng(e.latlng).addTo(m)
   },2000)
  }
  m.on('movestart zoomstart mousedown click mouseout',cancelTip)
  window.addEventListener('blur',cancelTip)
  const far=()=>el.current?.toggleAttribute('data-far',m.getZoom()<6.5)
  far();m.on('zoomend',far)
  if(smooth)L.control.zoom({position:'topright'}).addTo(m)
  if(swift){
   const g=glider=glide(m,{settle:()=>settleZoom(m),aim:view=>{land.current?.aim(view);art.current?.layer.aim(view)},still:()=>!animationPace(),
    whole})
   m.zoomIn=(delta=1)=>{g.by(delta);return m}
   m.zoomOut=(delta=1)=>{g.by(-delta);return m}
  }
  if(smooth){
   m.on('zoomstart',()=>{whole()})
   // A pinch all the way out ends on the country, wherever the fingers were.
   m.on('zoomend',()=>{
    const view=whole()
    if(m.getZoom()>view.zoom+.04||m.project(m.getCenter()).distanceTo(m.project(view.center))<24||el.current?.classList.contains('gliding'))return
    window.setTimeout(()=>{if(map.current===m&&m.getZoom()<=view.zoom+.04)m.panTo(view.center,{animate:true,duration:.35})},0)
   })
  }
  home()
  let tall=el.current!.clientHeight,broad=el.current!.clientWidth,handTall=el.current?.closest('.deskMain')?.querySelector<HTMLElement>('.handRows')?.offsetHeight??0
  const observer=new ResizeObserver(()=>{
   m.invalidateSize()
   // A phone switches between a map strip and a full map, or the card row settles on first load. Frame the stops again.
   const now=el.current?.clientHeight??0,broadNow=el.current?.clientWidth??0,nowHand=el.current?.closest('.deskMain')?.querySelector<HTMLElement>('.handRows')?.offsetHeight??0
   if(smooth&&(Math.abs(now-tall)>12||Math.abs(broadNow-broad)>12||Math.abs(nowHand-handTall)>8)){tall=now;broad=broadNow;handTall=nowHand;refit.current?.()}
  })
  observer.observe(el.current!)
  const rowsEl=el.current?.closest('.deskMain')?.querySelector<HTMLElement>('.handRows')
  if(rowsEl)observer.observe(rowsEl)
  const controller=new AbortController()
  // In a local campaign the seat and its neighbours swap their light outlines for exact ones wherever there are streets.
  const near=smooth&&!targeting?loadEdges(seat).catch(()=>undefined):Promise.resolve(undefined)
  Promise.all([fetch('../campaign-geography/seats'+(trial?'-light':'')+'.geojson',{signal:controller.signal}).then(r=>r.json()),near]).then(([data,edges])=>{
    if(controller.signal.aborted)return
    if(edges)for(const f of data.features){const c=edges.seats[f.properties.name];if(c)f.geometry={type:'MultiPolygon',coordinates:c}}
    L.geoJSON(data,{...(smooth?{pane:'geography',renderer:backdrop,style:{className:'seatArea'}}:{}),onEachFeature(f,l){
      const name=f.properties.name
      const s=seats.find(s=>s.n===name)!
      const area=l as L.Polygon
      area.setStyle({fillColor:smooth?'#d9d2be':colours[s.inc],fillOpacity:smooth?1:.79,...line})
      seatTips.current.set(name,name+' · '+(smooth?parties[partyOf(name)]?.[0]??s.inc:s.inc))
      area.on('mousemove',e=>hoverSeat(name,e)).on('mouseout',cancelTip)
      area.on('click',()=>{
        const row=current.current?.rows.find(r=>r.name===name)
        if(row)setPlace(name+' · '+row.winner+' +'+row.margin.toFixed(2)+' vs '+row.runner)
        if(!row||targeting)callback.current(name)
        // On a phone the whole country is too small to aim at one seat. Go to its state first.
        if(smooth&&row&&innerWidth<=980&&wide())stateView.current(row.state)
      })
      areas.current.set(name,area)
    }}).addTo(m)
    ready('');mapStage('outline')
    if(smooth)fetch('../campaign-geography/national.json',{signal:controller.signal}).then(r=>r.json()).then((data:Lines)=>{
     if(swift){
      // Seats and roads become one picture, painted in the background.
      const line=(l:[number,number][][])=>l.map(p=>flat(p.map(q=>L.latLng(q)))),list=[...areas.current]
      const picture=land.current=new SeatLayer({seats:list.map(([,a])=>rings(a.getLatLngs()).map(flat)),lines:{roads:line(data.roads),highways:line(data.highways),borders:line(edges?outsideOf(data.borders,edges.bounds):data.borders)}},L.latLngBounds(list.map(([,a])=>a.getBounds().getCenter())).extend([[-45,110],[-9,157]]))
      const dress=()=>{
       waiting=0;let chosen=-1;const close:number[]=[]
       const fills=list.map(([name,a],i)=>{
        if((a.options.weight??0)>2)chosen=i
        if(targeting&&!liveFinal.current){
         const row=current.current?.rows.find(r=>r.name===name)
         if(row&&row.margin<=2)close.push(i)
        }
        return a.options.fillColor!
       })
       picture.dress({fills,chosen,close})
      }
      let waiting=0
      picture.first=()=>mapStage('seats');dress();picture.addTo(m)
      backdrop.on('dress',()=>{if(!waiting)waiting=requestAnimationFrame(dress)})
     }else for(const k of ['roads','highways','borders'] as const)L.polyline(data[k],{pane:'geography',renderer:backdrop,interactive:false,className:'nat '+k,smoothFactor:1.5}).addTo(m)
    }).catch(()=>{if(!controller.signal.aborted)mapStage('seats')})
  }).catch(()=>{if(!controller.signal.aborted){ready('Map unavailable. Use the electorate list.');mapStage('outline','seats','data','streets')}})
  return ()=>{cancelTip();glider?.off();window.removeEventListener('blur',cancelTip);seatTips.current.clear();controller.abort();observer.disconnect();map.current=null;land.current=undefined;m.stop();(m as unknown as {_animatingZoom?:boolean})._animatingZoom=false /* or its last timer runs on a closed map */;m.remove();areas.current.clear()}
 },[])
 const inPlay=smooth&&trial&&!!targeting&&!final&&layer==='Forecast'
 useEffect(()=>{
   if(status)return
   if(!projection)return
   for(const [i,r] of projection.rows.entries()){
    const area=areas.current.get(r.name)
    const faded=layer==='Close Races'?r.margin>2:layer==='Changes'?prior?.rows[i].winner===r.winner:false
    const baseFill=smooth?(inPlay&&r.margin>6?wash(soft(r)):soft(r)):tint[r.winner]??tint.Other
    area?.setStyle({fillColor:faded?(smooth?'#ddd6c3':'#c5cdd1'):baseFill})
    seatTips.current.set(r.name,r.name+' · '+r.winner+' +'+r.margin.toFixed(2)+' vs '+r.runner)
   }
 },[status,projection,layer,prior,inPlay])
 useEffect(()=>{
  if(status||!sites)return
  const group=L.layerGroup().addTo(map.current!)
  const centre=(name:string)=>areas.current.get(name)!.getCenter()
  const from=origin&&areas.current.has(origin)?centre(origin):undefined
  const m=map.current!
  if(smooth&&flightTrail&&flightTrail.length>1&&!final){
   const legs:[string,string][]=[]
   for(let k=1;k<flightTrail.length;k++)if(flightTrail[k-1]!==flightTrail[k]&&areas.current.has(flightTrail[k-1])&&areas.current.has(flightTrail[k]))legs.push([flightTrail[k-1],flightTrail[k]])
   const recent=legs.slice(-3)
   recent.forEach(([a,b],idx)=>{
    const age=recent.length-1-idx,alpha=[.56,.34,.18][age]??.18
    trip(centre(a),centre(b),alpha).addTo(group)
   })
  }
  if(smooth&&nationalBase&&!final){
   const baseTip='Campaign base · '+nationalBase.city+', '+nationalBase.state+(nationalBase.free?' · First trip this week free':' · Weekly free trip used')
   L.marker(nationalBase.at,{keyboard:false,title:baseTip,alt:baseTip,zIndexOffset:200,icon:L.divIcon({className:'officePin basePin',iconSize:[28,28],html:'<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 3.200 3 9.200h2V16h3.600v-4h2.800v4H15V9.200h2z"/></svg>'})}).bindTooltip(baseTip).addTo(group)
  }
  if(from&&selected)if(smooth)trip(from,centre(selected)).addTo(group)
  else L.polyline([from,centre(selected)],{weight:3,dashArray:'6 6',color:'#142939',interactive:false,className:'route'}).addTo(group)
  if(smooth&&from&&!final){
   const prev=flightTrail&&flightTrail.length>1&&flightTrail.at(-2)!==origin&&areas.current.has(flightTrail.at(-2)!)?centre(flightTrail.at(-2)!):undefined
   const aim=selected&&selected!==origin&&areas.current.has(selected)?centre(selected):undefined
   const deg=aim?bearingDeg(from,aim):prev?bearingDeg(prev,from):45
   const ownLabel='Your campaign plane · '+origin
   L.marker(from,{keyboard:false,interactive:false,zIndexOffset:240,title:ownLabel,alt:ownLabel,icon:L.divIcon({className:'ownPlanePin',iconSize:[26,26],html:'<span style="--bearing:'+deg.toFixed(0)+'deg">'+PLANE+'</span>'})}).addTo(group)
  }
  if(selected&&spread){
   L.polyline([centre(selected),centre(spread)],{weight:4,color:'#f3a823',interactive:false}).addTo(group)
   L.circleMarker(centre(spread),{radius:17,color:'#ffcf4b',weight:4,fillOpacity:.15,interactive:false,className:'blitzTarget'}).addTo(group)
  }
  const pins=L.layerGroup().addTo(group)
  function drawPins(){
   pins.clearLayers()
   const remaining=new Set(sites)
   for(const first of remaining){
    const nearby=[...remaining].filter(name=>m.latLngToLayerPoint(centre(first)).distanceTo(m.latLngToLayerPoint(centre(name)))<(smooth?38:32))
    nearby.forEach(n=>remaining.delete(n))
    const grouped=nearby.length>1
    const bounds=L.latLngBounds(nearby.map(centre))
    const label=grouped?'Zoom to '+nearby.join(', '):'Venue '+(sites!.indexOf(first)+1)+' · '+first
    const picked=selected&&nearby.includes(selected)
    const icon=L.divIcon({className:'tourPin'+(picked?' pickedStop':'')+(grouped?' tourCluster':''),
     html:grouped?String(nearby.length)+'×':String(sites!.indexOf(first)+1)+(smooth?pinName(first):''),iconSize:smooth?wide()?[28,28]:pinSize():grouped?[34,34]:[26,26]})
    function inspect(){
     if(grouped&&smooth){settleZoom(m);const c=cover();m.fitBounds(bounds,{paddingTopLeft:[50,c.top+30],paddingBottomRight:[50,c.bottom+30],maxZoom:14,animate:true})}
     else if(grouped)m.fitBounds(bounds,{padding:[35,35],maxZoom:14,animate:smooth})
     else if(stopped.current)stopped.current(sites!.indexOf(first))
     else callback.current(first)
    }
    L.marker(bounds.getCenter(),{icon,title:label,alt:label,zIndexOffset:300}).bindTooltip(label)
     .on('click',inspect).on('keydown',event=>{if(event.originalEvent.key===' '){event.originalEvent.preventDefault();inspect()}}).addTo(pins)
   }
  }
  drawPins()
  m.on('zoomend',drawPins)
  return ()=>{m.off('zoomend',drawPins);group.remove()}
 },[status,siteKey,trailKey,origin,selected,spread,final,nationalBase?.city,nationalBase?.free])
 useEffect(()=>{
  if(!spread||!selected||status)return
  const points=[spread,selected].map(n=>areas.current.get(n)!.getCenter())
  const c=cover()
  map.current?.fitBounds(L.latLngBounds(points),smooth?{paddingTopLeft:[60,c.top+30],paddingBottomRight:[60,c.bottom+30],maxZoom:12,animate:true}:{padding:[35,35],maxZoom:12,animate:smooth})
 },[spread,selected,status])
 useEffect(()=>{
   if(status)return
   const m=map.current!, a=areas.current.get(seat)!
   a.setStyle({color:smooth?'#1a1814':'#172b37',weight:3,fillOpacity:smooth?1:.94}).bringToFront()
   // Sydney includes Lord Howe Island. Fit the dealt stops, even when one is offshore.
   const points=results(seat).b,site=(offices as unknown as Record<string,[string,string,number,number]>)[seat]
   const tour=L.latLngBounds([])
   for(const [lat,lon,,,kind,name] of points){
    if(kind===1&&lat!=null&&lon!=null&&stops?.includes(name))tour.extend([lat,lon])
   }
   if(spots){
    for(const n of stops??[]){const at=spot(n);if(at)tour.extend(at)}
    if(tour.isValid()&&site)tour.extend([site[2],site[3]])
   }
   const frame=(animate:boolean)=>{
    if(smooth&&(el.current!.clientHeight<60||el.current!.clientWidth<60))return
    // Leaflet keeps its old size until told. An animated fit against that size lands in the wrong place.
    if(smooth&&(m.getSize().y!==el.current!.clientHeight||m.getSize().x!==el.current!.clientWidth)){m.invalidateSize({animate:false});animate=false}
    brink.current=Math.min(5,seatZoom()-.3)
    settleZoom(m)
    if(!smooth){m.fitBounds(tour.isValid()?tour:a.getBounds(),{padding:[30,30],maxZoom:13,animate});return}
    const c=cover(),g=gap()
    const bounds=tour.isValid()?tour:a.getBounds()
    // Leave room around nearby stops on phones without limiting manual zoom.
    const phone=innerWidth<=980&&!targeting
    const maxZoom=phone?Math.min(12.5,seatZoom()+1):13
    m.fitBounds(phone?bounds.pad(.2):bounds,{paddingTopLeft:[g.left,c.top+g.y],paddingBottomRight:[g.right,c.bottom+g.y],maxZoom,animate})
   }
   refit.current=targeting?(animate=false)=>{if(into.current===undefined&&m.getZoom()<5.5&&el.current!.clientHeight>=60&&el.current!.clientWidth>=60){settleZoom(m);whole();m.fitBounds(national,{animate,...room()})}}:(animate=false)=>frame(animate)
   // On the beta desk only an explicit zoom moves a national map. Picking a card never does.
   const first=!moved.current
   if(!targeting||(smooth?focus!==lastFocus.current:focus>0))frame(smooth&&moved.current)
   if(smooth&&first&&!targeting)requestAnimationFrame(()=>{if(map.current===m)refit.current?.(false)})
   moved.current=true
   lastFocus.current=focus
   setOverview(smooth?wide():m.getZoom()<5)
   setPlace('')
   const layer=L.layerGroup(),markers=L.layerGroup(),base=L.layerGroup()
   const office=smooth?(offices as unknown as Record<string,[string,string,number,number,string]>)[seat]:undefined
   if(office){
    const label='Electorate office · '+office[0]+', '+office[1]
    L.marker([office[2],office[3]],{keyboard:false,title:label,alt:label,zIndexOffset:-100,icon:L.divIcon({className:'officePin',iconSize:[28,28],html:'<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 3.200 3 9.200h2V16h3.600v-4h2.800v4H15V9.200h2z"/></svg>'})}).bindTooltip(label).addTo(base)
   }
   const pinIcon=(n:number)=>L.divIcon({className:'venuePin pin'+n+(spots&&n===rival?' rivalPin':''),html:String(n+1)+(spots&&stops?.[n]?pinName(stops[n]):'')+(smooth&&n===rival?'<span class="pinMark" aria-hidden="true"></span>':''),iconSize:smooth?pinSize():[26,26]})
   if(spots){
    stops?.forEach((name,n)=>{
     const at=spot(name)
     if(!at)return
     const label=(n===rival?'Rival Here · ':'Venue ')+(n+1)+' · '+name
     const note=shared?.(name),tip=label+(note?' · '+note:'')
     L.marker(at,{icon:pinIcon(n),title:label,alt:tip}).bindTooltip(tip)
      .on('click',()=>pin.current(n)).on('keydown',event=>{if(['Enter',' '].includes(event.originalEvent.key)){event.originalEvent.preventDefault();pin.current(n)}}).addTo(markers)
    })
    // Places taking votes today, as small ballot boxes under the numbered stops.
    for(const name of final?[]:voting??[]){
     const at=spot(name)
     const note=shared?.(name),tip=name+(note?' · '+note:'')
     if(at&&!stops?.includes(name))L.marker(at,{keyboard:false,title:tip,alt:tip,zIndexOffset:-200,icon:L.divIcon({className:'ballotPin',iconSize:[18,18],html:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11h16v9H4zM8 11V4h8v7M7 15h10"/></svg>'})}).bindTooltip(tip).addTo(markers)
    }
   }
   points.forEach(([lat,lon,votes,share,kind,name],index)=>{
     if(lat==null||lon==null||!votes)return
     // Polling places stay off the beta map until voting. The count shows them all.
     if(smooth&&!final&&(!!spots||!(kind===1&&stops?.includes(name))))return
     const number=kind===1?(stops?.indexOf(name)??-1):-1
     if(number>=0){
       const label=(number===0?'Rival · ':'Venue '+(number+1)+' · ')+name
        L.marker([lat,lon],{icon:pinIcon(number),title:label,alt:label}).bindTooltip(label)
        .on('click',()=>pin.current(index)).on('keydown',event=>{if(['Enter',' '].includes(event.originalEvent.key)){event.originalEvent.preventDefault();pin.current(index)}}).addTo(markers)
       return
     }
     L.circleMarker([lat,lon],smooth?{radius:2.5,stroke:false,fillColor:'#1a1814',fillOpacity:.75}:{radius:stops?3:6,color:'#fff9e8',weight:2,fillColor:'#132e40',fillOpacity:1})
       .bindTooltip(name).on('click',()=>{pin.current(index);m.setView([lat,lon],Math.max(m.getZoom(),13));setPlace('2025 · '+name+' · '+votes.toLocaleString('en-AU')+' votes · '+(share/10).toFixed(1)+'% '+results(seat).f[0][1])}).addTo(layer)
   })
   function zoom(){
    if(m.getZoom()>=8)layer.addTo(m);else layer.remove()
    if(m.getZoom()>=Math.min(8,seatZoom()-.3))base.addTo(m);else base.remove()
    if(m.getZoom()>=brink.current)markers.addTo(m);else markers.remove()
    setOverview(smooth?wide():m.getZoom()<5)
   }
   zoom();m.on('zoomend',zoom)
   return ()=>{m.off('zoomend',zoom);if(map.current!==m)return;layer.remove();markers.remove();base.remove();a.setStyle({...line,fillOpacity:smooth?1:.79})}
 },[seat,status,focus,stopKey,voteKey,targeting,final])
 const [detail,setDetail]=useState<'SAL'|'POA'|''>('')
 const [notice,setNotice]=useState('')
 useEffect(()=>{
  const m=map.current
  setNotice('')
  if(!m||status||!detail||final)return
  const controller=new AbortController(),overlay=L.layerGroup()
  setNotice('Loading boundaries…')
  const visibility=()=>{
   if(m.getZoom()>=7)overlay.addTo(m)
   else overlay.remove()
  }
  boundaries(seat,detail,controller.signal).then(list=>{
   if(controller.signal.aborted)return
   setNotice('')
   let active:L.GeoJSON|undefined
   for(const item of list){
    item.polygon.setStyle({fillOpacity:.035,className:'absBoundary',color:'#124f58',weight:1.5}).on('click',()=>{
     active?.setStyle({fillOpacity:.035,weight:1.5})
     active=item.polygon
     active.setStyle({fillOpacity:.24,weight:2.5})
     setNotice(item.name+(item.area?' · '+item.area:''))
    }).addTo(overlay)
   }
   visibility();m.on('zoomend',visibility)
  }).catch(()=>{if(!controller.signal.aborted)setNotice('Boundaries unavailable')})
  return ()=>{controller.abort();m.off('zoomend',visibility);overlay.remove()}
 },[seat,detail,status,final,focus,stopKey])
 // M3 areas: soft dashed borders and names. Far areas say they cost travel.
 const zoneKey=zones?.map(a=>a.name+(a.standing??0)).join()
 const signs=useRef(new Map<string,number>())
 useEffect(()=>{
  const m=map.current
  if(!m||!smooth||!zones?.length||final)return
  const group=L.layerGroup()
  // Far out the areas are too small to name, so their labels would only cover the map.
  const names:[L.Marker,number][]=[]
  const near=()=>{
   const z=m.getZoom()
   el.current?.toggleAttribute('data-small',z<Math.min(innerWidth<=980?8.2:8.9,seatZoom()-.4))
   for(const [mark,width] of names)mark.getElement()?.classList.toggle('tight',width*2**z<78)
  }
  // Once the map is still, a name moves clear of the pins and other names, or waits for a closer look.
  let settling=0
  const settle=()=>{
   clearTimeout(settling)
   settling=window.setTimeout(()=>{
    const box=el.current
    if(!box)return
    const used=[...box.querySelectorAll('.venuePin,.pinName:not([data-side=none]),.officePin,.busPin:not(.ghost),.seatName')].map(e=>e.getBoundingClientRect()).filter(r=>r.width)
    for(const [mark] of names){
     const e=mark.getElement()
     if(!e||e.classList.contains('tight'))continue
     const was=parseFloat(e.style.getPropertyValue('--shift'))||0,r=e.getBoundingClientRect(),top=r.top-was
     const by=[0,26,-26,46,-46].find(y=>!used.some(u=>r.left<u.right+3&&r.right>u.left-3&&top+y<u.bottom+2&&top+y+r.height>u.top-2))
     e.classList.toggle('crowd',by===undefined)
     if(by===undefined)continue
     e.style.setProperty('--shift',by+'px')
     used.push(new DOMRect(r.left,top+by,r.width,r.height))
    }
   },260)
  }
  for(const a of zones){
   if(!detail){
    const near=a.near?' near':' far'
    if(!a.near)L.polygon(a.shape,{className:'areaEdge far',interactive:false,stroke:!a.edge,weight:2,color:'#1a1814',opacity:.5,dashArray:'2 6',lineCap:'round',fillColor:'#3a2a10',fillOpacity:.1}).addTo(group)
    L.polyline(a.edge??(a.near?a.shape:[]),{className:'areaEdge'+near,interactive:false,weight:2,color:'#1a1814',opacity:.5,dashArray:'2 6',lineCap:'round',fill:false}).addTo(group)
   }
   const tip=a.name+(a.standing?' · standing '+a.standing+' of 3':'')+(a.near?' · near your office':' · 1 stamina to reach')+(a.size==='large'?' · large, +3 reach':a.size==='small'?' · small, −2 reach':'')
   const lons=a.shape.flat().map(p=>p[1]),mark=L.marker(a.label,{keyboard:false,interactive:false,zIndexOffset:-300,title:tip,icon:L.divIcon({className:'areaName'+(a.near?'':' far'),iconSize:null as unknown as L.PointExpression,html:'<b>'+a.name+'</b>'+(a.near?'':'<small>+1 stamina</small>')+signRow(a.standing??0,signs.current.get(a.name)??a.standing??0)})}).addTo(group)
   names.push([mark,(Math.max(...lons)-Math.min(...lons))*256/360])
  }
  group.addTo(m)
  if(trial){near();settle();m.on('zoom zoomend',near).on('moveend',settle)}
  for(const a of zones)signs.current.set(a.name,a.standing??0)
  // Signs change once the day's report has closed, so the change is seen.
  const box=el.current!
  box.classList.add('signWait')
  let wait=0
  const go=()=>{if(document.querySelector('dialog[open]')||document.documentElement.dataset.flying)wait=window.setTimeout(go,150);else box.classList.remove('signWait')}
  wait=window.setTimeout(go,100)
  return ()=>{clearTimeout(wait);clearTimeout(settling);m.off('zoom zoomend',near).off('moveend',settle);el.current?.removeAttribute('data-small');group.remove()}
 },[status,zoneKey,final,smooth,detail])
 // The rival's bus: it drives in from yesterday's stop as the day starts, and a faint trail points to where it is likely to go next.
 const here=stops&&rival>=0?stops[rival]:undefined
 useEffect(()=>{
  const m=map.current
  if(!m||!smooth||!spots||!bus||!here||final)return
  const to=spot(here)
  if(!to)return
  const group=L.layerGroup().addTo(m)
  const icon=(ghost:boolean)=>L.divIcon({className:'busPin'+(ghost?' ghost':''),iconSize:ghost?null as unknown as L.PointExpression:[30,30],iconAnchor:ghost?[14,14]:[-4,40],html:BUS+(ghost?'<b>Tomorrow?</b>':'')})
  const label='Rival’s bus · '+here
  const marker=L.marker(to,{icon:icon(false),keyboard:false,interactive:false,zIndexOffset:900,title:label,alt:label}).addTo(group)
  let frame=0
  const key=bus.turn+'|'+here,from=bus.from&&bus.from!==here?spot(bus.from):undefined,pace=animationPace()
  let wait=0
  if(from&&driven.current!==key&&pace){
   marker.setLatLng(from)
   // Drive once the day's report has closed, so the move is seen.
   const drive=()=>{
    if(document.querySelector('dialog[open]')||document.documentElement.dataset.flying){wait=window.setTimeout(drive,150);return}
    const start=performance.now(),length=600*pace
    const tick=(now:number)=>{
     const t=Math.min(1,(now-start)/length),e=t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2
     marker.setLatLng([from[0]+(to[0]-from[0])*e,from[1]+(to[1]-from[1])*e])
     if(t<1)frame=requestAnimationFrame(tick)
    }
    frame=requestAnimationFrame(tick)
   }
   wait=window.setTimeout(drive,250)
  }
  driven.current=key
  const next=bus.next&&bus.next!==here?spot(bus.next):undefined
  if(next){
   const tip='Rival’s bus likely here tomorrow · '+bus.next
   L.polyline([to,next],{className:'busTrail',color:'#6b4fa0',weight:2.5,opacity:.6,dashArray:'1 8',lineCap:'round',interactive:false}).addTo(group)
   L.marker(next,{icon:icon(true),keyboard:false,zIndexOffset:850,title:tip,alt:tip}).bindTooltip(tip).addTo(group)
  }
   return ()=>{cancelAnimationFrame(frame);clearTimeout(wait);group.remove()}
 },[status,here,bus?.from,bus?.next,bus?.turn,final,smooth])
 // M5: the opposing leader appears as a plane at their next stop, flying in once the day's bulletin closes.
 useEffect(()=>{
  const m=map.current
  if(!m||!smooth||!targeting||!rivalPlane||final||status)return
  const toArea=areas.current.get(rivalPlane.at)
  if(!toArea)return
  const to=toArea.getCenter()
  const from=rivalPlane.from&&rivalPlane.from!==rivalPlane.at?areas.current.get(rivalPlane.from)?.getCenter():undefined
  const deg=from?bearingDeg(from,to):45
  const group=L.layerGroup().addTo(m)
  const label=rivalPlane.who+' · '+rivalPlane.mode+' in '+rivalPlane.at
  const marker=L.marker(to,{icon:L.divIcon({className:'planePin',iconSize:[30,30],iconAnchor:[-4,40],html:'<span style="--bearing:'+deg.toFixed(0)+'deg">'+PLANE+'</span>'}),keyboard:false,interactive:false,zIndexOffset:900,title:label,alt:label}).addTo(group)
  let frame=0,wait=0
  const key=rivalPlane.turn+'|'+rivalPlane.at,pace=animationPace()
  if(from&&flown.current!==key&&pace){
   marker.setLatLng(from)
   const fly=()=>{
    if(document.querySelector('dialog[open]')||document.documentElement.dataset.flying){wait=window.setTimeout(fly,150);return}
    const start=performance.now(),length=600*pace
    const tick=(now:number)=>{
     const t=Math.min(1,(now-start)/length),e=t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2
     marker.setLatLng([from.lat+(to.lat-from.lat)*e,from.lng+(to.lng-from.lng)*e])
     if(t<1)frame=requestAnimationFrame(tick)
    }
    frame=requestAnimationFrame(tick)
   }
   wait=window.setTimeout(fly,250)
  }
  flown.current=key
  return ()=>{cancelAnimationFrame(frame);clearTimeout(wait);group.remove()}
 },[status,rivalPlane?.at,rivalPlane?.from,rivalPlane?.turn,final,smooth,targeting])
 useEffect(()=>{
   const chosen=spots&&stops?.[booth]?spot(stops[booth]):undefined,row=spots?chosen&&[...chosen,0,0,1,stops![booth]] as const:results(seat).b[booth]
   if(!row||status||row[0]==null||row[1]==null||smooth&&(el.current!.clientHeight<60||el.current!.clientWidth<60))return
   settleZoom(map.current!)
   // Keep the camera still when the chosen stop is already in view.
   if(!smooth)map.current!.setView([row[0],row[1]],stops?12:14,{animate:smooth})
   else{const c=cover();map.current!.panInside([row[0],row[1]],{paddingTopLeft:[30,c.top+24],paddingBottomRight:[30,c.bottom+24],animate:true})}
   setPlace('2025 · '+row[5]+' · '+row[2].toLocaleString('en-AU')+' votes · '+(row[3]/10).toFixed(1)+'% '+results(seat).f[0][1])
 },[booth,seat,status])
 useEffect(()=>{
  if(!smooth||targeting||status)return
  let gone=false
  loadArt(seat).then(data=>{
   if(gone||!map.current)return
   mapStage('data')
   const layer=new ArtLayer(data,on=>el.current?.toggleAttribute('data-art',on)).colour(shade.current)
   art.current={layer,data}
   layer.first=()=>mapStage('streets')
   layer.addTo(map.current)
   setDrawn(seat)
  }).catch(()=>{if(!gone)mapStage('data','streets')})
  return ()=>{gone=true;if(map.current)art.current?.layer.remove();art.current=undefined;setDrawn('')}
 },[seat,status,smooth,targeting])
 const ahead=projection?.rows.find(r=>r.name===seat),shade=useRef('')
 shade.current=ahead?soft(ahead):''
 useEffect(()=>{art.current?.layer.colour(shade.current)},[ahead?.winner,drawn])
 useEffect(()=>{
  // Name seats with room on screen, largest first, so labels never collide.
  if(!smooth||status||!projection||!el.current?.clientHeight)return
  const m=map.current!,names=L.layerGroup().addTo(m)
  let taken:L.Bounds[]=[]
  const site=(offices as unknown as Record<string,[string,string,number,number]>)[seat],homeBase=site&&L.latLng(site[2],site[3])
  // Reuse visible labels across camera moves so their entry animation runs once.
  const active=new Map<string,L.Marker>(),seen=new Set<string>()
  function labelAt(key:string,at:L.LatLng,options:L.MarkerOptions){
   seen.add(key)
   const existing=active.get(key)
   if(existing){
    if(!existing.getLatLng().equals(at))existing.setLatLng(at)
    return
   }
   const marker=L.marker(at,options).addTo(names)
   active.set(key,marker)
   return marker
  }
  function write(){
   seen.clear()
   layout()
   for(const [key,marker] of active)if(!seen.has(key)){
    names.removeLayer(marker)
    active.delete(key)
   }
  }
  function layout(){
   taken=[]
   const view=m.getPixelBounds(),labels=pinNames()
   const places=[...(sites??[]).map(n=>areas.current.get(n)?.getBounds().getCenter()),...(m.getZoom()>=brink.current?stops??[]:[]).map(n=>{
    const at=spot(n)
    return at?L.latLng(at):undefined})]
   const pins=places.flatMap(p=>p?[L.bounds(m.project(p).subtract([22,22]),m.project(p).add([22,22]))]:[])
   taken.push(...labels)
   // Far out, each state's seat count says more than the names of a few huge electorates.
   // The phone's map strip is too short for them.
   if(wide()){taken=[];states();return}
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
     return p.x>view.min!.x+58&&p.x<view.max!.x-58&&p.y>view.min!.y+cover().top+14&&p.y<view.max!.y-cover().bottom-20&&!taken.some(t=>t.intersects(spot))&&!pins.some(t=>t.intersects(spot))
    })
    if(!found)continue
    const at=found,box=L.bounds([at.x-64,at.y-22],[at.x+64,at.y+22])
    taken.push(box)
    labelAt('seat:'+r.name,m.unproject(at),{interactive:false,keyboard:false,zIndexOffset:-500,icon:L.divIcon({className:'seatName'+(r.name===seat?' main':''),iconSize:[128,40],
     html:'<b>'+r.name.replace(/[<&]/g,'')+'</b><span>'+(partyNames[partyRoom(r)]??'Crossbench')+' ahead</span>'})})
   }
   towns()
  }
  /** Put each stop's name on the side of its pin with room. Names give way to pins, the screen edge and each other. */
  function pinNames(){
   const frame=el.current!.getBoundingClientRect(),origin=m.getPixelBounds().min!,far=wide(),safe=cover()
   const pins=[...el.current!.querySelectorAll<HTMLElement>('.venuePin,.tourPin')].map(pin=>{const b=pin.getBoundingClientRect();return {pin,x:b.left+b.width/2-frame.left,y:b.top+b.height/2-frame.top,r:b.width/2}})
   const on=(p:HTMLElement)=>Number(p.matches('.chosen,.pickedStop')),used:[number,number,number,number][]=[]
   // The floating tools cover names too.
   const tools=[...el.current!.closest('.deskMain')?.querySelectorAll('.meter,.mapTools,.modes,.mapSearch,.inspection')??[]].map(t=>t.getBoundingClientRect()).filter(b=>b.width).map(b=>[b.left-frame.left,b.top-frame.top,b.right-frame.left,b.bottom-frame.top])
   for(const {pin,x,y,r} of [...pins].sort((a,b)=>on(b.pin)-on(a.pin))){
    const name=pin.querySelector<HTMLElement>('.pinName')
    if(!name)continue
    const w=name.offsetWidth,sides:[string,number,number][]=[['right',x+r-6,y-13],['left',x-r+6-w,y-13],['below',x-w/2,y+r+1],['above',x-w/2,y-r-27]]
    if(x>frame.width*.6)sides.unshift(...sides.splice(1,1))
    const spot=far&&!on(pin)?undefined:sides.find(([,a,b])=>a>4&&a+w<frame.width-4&&b>safe.top-6&&b+26<frame.height-safe.bottom+12&&
     !tools.some(u=>a<u[2]&&a+w>u[0]&&b<u[3]&&b+26>u[1])&&!used.some(u=>a<u[2]&&a+w>u[0]&&b<u[3]&&b+26>u[1])&&!pins.some(p=>p.pin!==pin&&a<p.x+p.r&&a+w>p.x-p.r&&b<p.y+p.r&&b+26>p.y-p.r))
    name.dataset.side=spot?.[0]??'none'
    if(spot)used.push([spot[1],spot[2],spot[1]+w,spot[2]+26])
   }
   return used.map(([a,b,c,d])=>L.bounds([a+origin.x,b+origin.y],[c+origin.x,d+origin.y]))
  }
  function states(){
   const clear=el.current!.clientHeight-cover().top-cover().bottom,tiny=clear<170,phone=el.current!.clientWidth<520||clear<330,pen=document.createElement('canvas').getContext('2d',{willReadFrequently:true})!
   // Name size, then each chip's width, height and gap.
   const full={head:phone?12:13,w:phone?17:18,h:phone?13:14},less={head:12,w:16,h:13},slim={head:phone?11:12,w:0,h:4},family=getComputedStyle(el.current!).getPropertyValue('--display')||'serif'
   const width=(text:string,font:string)=>{pen.font=font;return pen.measureText(text).width+3}
   type Size=typeof full
   const frame=el.current!.getBoundingClientRect(),view=m.getPixelBounds().min!
   const planes=[...el.current!.querySelectorAll('.basePin,.planePin:not(.ghost),.tourPin')].map(p=>p.getBoundingClientRect()).map(r=>L.bounds([r.left-frame.left+view.x,r.top-frame.top+view.y],[r.right-frame.left+view.x,r.bottom-frame.top+view.y]))
   const plate=(name:string,rows:Line[][],t:Size,signs:number)=>[Math.ceil(Math.max(width(name,`700 ${t.head}px ${family}`),t.w&&rows.length?rows[0].length*(t.w+2)-2:tiny?0:26,signs))+(t.w?10:8),t.head+3+rows.length*(t.h+2)+(signs?22:0)+(tiny?4:t.w?6:4)]
   for(const s of stateTally(projection!,seats).sort((a,b)=>Number(a.state==='TAS')-Number(b.state==='TAS'))){
    const stNow=stateStanding?.[s.state]??0,stWas=stateSigns.current.get(s.state)??stNow,hasSigns=!tiny&&(stNow>0||stWas>0)
    const signW=Math.max(stNow,stWas)*16+12,signH=hasSigns?22:0
    // A very small map has room for the initials only. Tapping a state shows the rest.
    const settings=tiny?[[]]:chipRows(s.lines)
    let rows=settings[0],type=phone&&s.state==='ACT'?less:full,at=L.latLng(phone?actSpot.phone:actSpot.wide)
    if(s.state!=='ACT'){
     // Draw the state, less any numbered stops, then find the fullest wording that lies wholly on it.
     const shapes=projection!.rows.flatMap(r=>r.state===s.state?areas.current.get(r.name)??[]:[])
     const b=shapes.reduce((b,a)=>b.extend(a.getBounds()),L.latLngBounds([])),o=m.project(b.getNorthWest()).floor().subtract([40,40]),e=m.project(b.getSouthEast()).ceil().add([40,40]),w=e.x-o.x+1,h=e.y-o.y+1
     pen.canvas.width=w;pen.canvas.height=h
     for(const a of shapes){
      pen.beginPath()
      for(const ring of rings(a.getLatLngs()))ring.forEach((p,i)=>{const q=m.project(p).subtract(o);if(i)pen.lineTo(q.x,q.y);else pen.moveTo(q.x,q.y)})
      pen.fill('evenodd');pen.stroke()
     }
     pen.globalCompositeOperation='destination-out'
     for(const n of sites??[]){const p=areas.current.get(n)?.getBounds().getCenter();if(!p)continue;const q=m.project(p).subtract(o);pen.beginPath();pen.arc(q.x,q.y,18,0,7);pen.fill()}
     for(const t of planes){pen.fillRect(t.min!.x-o.x,t.min!.y-o.y,t.max!.x-t.min!.x,t.max!.y-t.min!.y)}
     const image=pen.getImageData(0,0,w,h).data,land=new Int8Array(w*h)
     for(let i=0;i<land.length;i++)land[i]=image[i*4+3]>127?1:0
     // Where a summary has to spill, it spills into the sea and not over another state's text.
     for(const t of taken)for(let y=Math.max(0,Math.floor(t.min!.y-o.y));y<Math.min(h,t.max!.y-o.y);y++)for(let x=Math.max(0,Math.floor(t.min!.x-o.x));x<Math.min(w,t.max!.x-o.x);x++)land[y*w+x]=-60
     // A state too small for its numbers shows a bar of its colours. Pointing at it or tapping it gives the numbers.
     const tries=[full,less].flatMap(type=>settings.map(l=>({l,type,fit:fitText(land,w,h,[plate(s.state,l,type,hasSigns?signW:0) as [number,number]])})))
     const bar=()=>({l:[s.lines],type:slim,fit:fitText(land,w,h,[plate(s.state,[s.lines],slim,hasSigns?signW:0) as [number,number]])})
     const won=tries.find(t=>t.fit.cover>.985)??tries.find(t=>t.fit.cover>.93)??(tiny?tries[0]:bar())
     rows=won.l;type=won.type;at=m.unproject(o.add([won.fit.x,won.fit.y]))
    }
    const [wide,tall]=plate(s.state,rows,type,hasSigns?signW:0)
    let middle=m.project(at)
    // Tasmania has open sea below it, so it makes way for Victoria.
    if(s.state==='TAS')for(const t of taken)if(t.intersects(L.bounds(middle.subtract([wide/2,tall/2]),middle.add([wide/2,tall/2]))))middle=L.point(middle.x,t.max!.y+tall/2)
    taken.push(L.bounds(middle.subtract([wide/2+4,tall/2+4]),middle.add([wide/2+4,tall/2+4])))
    const tip=stateText(s)+(stNow?' · standing '+stNow+'/3':'')
    const label=labelAt([s.state,wide,tall,stNow,stWas,...s.lines.map(l=>l.party+l.seats)].join("|"),m.unproject(middle),{alt:tip,zIndexOffset:-400,icon:L.divIcon({className:'seatName stateName'+(tiny?' bare':''),iconSize:[wide,tall],
     html:'<b style="font-size:'+type.head+'px">'+s.state+'</b>'+rows.map(r=>!type.w?'<span class="stBar">'+r.map(l=>'<i style="flex:'+l.seats+';background:'+solid(l.party)+'"></i>').join('')+'</span>':'<span class="stChips">'+r.map(l=>'<i style="width:'+type.w+'px;height:'+type.h+'px;line-height:'+type.h+'px;font-size:'+(type.h-2.5)+'px;background:'+solid(l.party)+';color:'+onChip(l.party)+'">'+l.seats+'</i>').join('')+'</span>').join('')+(hasSigns?signRow(stNow,stWas,signParty):'')})})
    label?.getElement()?.setAttribute('aria-label',tip)
    // Pointing at a state names every party. A tap opens the state instead.
    if(matchMedia('(hover:hover)').matches)label?.bindTooltip('<b>'+s.state+'<em>'+s.total+' seats</em></b>'+s.lines.map(l=>'<span><i style="background:'+solid(l.party)+'"></i>'+(partyNames[l.party]??l.name)+'<em>'+l.seats+'</em></span>').join(''),{className:'stateTip',direction:'top',opacity:1})
    // It opens towards the side with more room, wherever the map is by then.
    label?.getElement()?.addEventListener('pointerenter',e=>{
     const tip=label.getTooltip(),box=el.current?.getBoundingClientRect(),r=(e.currentTarget as HTMLElement).getBoundingClientRect()
     if(!tip||!box)return
     const up=r.top-box.top>(box.height-cover().bottom)*.45
     tip.options.direction=up?'top':'bottom';tip.options.offset=[0,(up?-1:1)*(r.height/2+4)]
    })
    if(!label)continue
    const open=()=>zoomState(s.state)
    label.on('click',open).on('keydown',e=>{if(['Enter',' '].includes(e.originalEvent.key)){e.originalEvent.preventDefault();open()}})
   }
  }
  function towns(){
   const a=art.current
   if(!a||!el.current?.hasAttribute('data-art')||el.current.clientHeight<160)return
   const view=m.getPixelBounds(),zoom=m.getZoom()
   const pins=(stops??[]).flatMap(n=>{const at=spot(n);return at?[m.project(at)]:[]}).concat(homeBase?[m.project(homeBase)]:[]).map(p=>L.bounds(p.subtract([21,21]),p.add([21,21])))
   let left=Math.round(view.getSize().x*view.getSize().y/15000)
   for(const [name,lat,lon,rank,inside] of a.data.places){
    if(!left)break
    if(!inside&&rank>zoom+1.5)continue
    const p=m.project([lat,lon]),w=name.length*3.7+7
    const spot=[0,17,-17].map(y=>L.bounds([p.x-w,p.y+y-9],[p.x+w,p.y+y+9])).find(b=>b.min!.x>view.min!.x+6&&b.max!.x<view.max!.x-6&&b.min!.y>view.min!.y+50&&b.max!.y<view.max!.y-30&&
     !taken.some(t=>t.intersects(b))&&!pins.some(t=>t.intersects(b)))
    if(!spot)continue
    taken.push(spot);left--
    const at=m.unproject(spot.getCenter())
    labelAt('town:'+name+':'+lat+':'+lon,at,{interactive:false,keyboard:false,zIndexOffset:-600,icon:L.divIcon({className:'townName'+(inside?'':' beyond'),iconSize:[w*2,18],html:name.replace(/[<&]/g,'')})})
   }
  }
  let origin=m.containerPointToLayerPoint([0,0])
  function refresh(){
   // Leaflet can emit one final moveend from stop() after React detaches the map.
   if(!el.current||map.current!==m)return
   origin=m.containerPointToLayerPoint([0,0])
   write()
  }
  function pan(){
   if(!wide()&&origin.distanceTo(m.containerPointToLayerPoint([0,0]))>110)refresh()
  }
  refresh()
  let wait=0
  if(stateStanding){
   for(const k of Object.keys(stateStanding))stateSigns.current.set(k,stateStanding[k]??0)
   const box=el.current!
   box.classList.add('signWait')
   const go=()=>{if(document.querySelector('dialog[open]')||document.documentElement.dataset.flying)wait=window.setTimeout(go,150);else box.classList.remove('signWait')}
   wait=window.setTimeout(go,100)
  }
  // Naming everything takes a moment, so it waits until a zoom has really finished.
  let late=0,at=m.getZoom()
  const rest=()=>{
   clearTimeout(late)
   if(swift&&Math.abs(m.getZoom()-at)>.001)late=window.setTimeout(()=>{at=m.getZoom();refresh()},130)
   else refresh()
  }
  const hush=()=>clearTimeout(late)
  m.on('drag',pan).on('moveend',rest).on('zoomstart',hush)
  return ()=>{clearTimeout(wait);hush();m.off('drag',pan).off('moveend',rest).off('zoomstart',hush);if(map.current===m)names.remove()}
 },[status,projection,seat,smooth,siteKey,stopKey,drawn,picked,selected,voteKey,focus,stateStandKey,signParty])
 // Election night shows the whole country, wherever the player last zoomed.
 useEffect(()=>{if(smooth&&targeting&&final&&!status)home()},[final,status,smooth,targeting])
 useEffect(()=>{
  if(!smooth||status||!selected||final)return
  const at=areas.current.get(selected)!.getCenter(),m=map.current!,c=cover()
  m.panInside(at,{paddingTopLeft:[30,c.top+24],paddingBottomRight:[30,c.bottom+24],animate:true,duration:.4})
 },[selected,status,smooth])
 // Tucking the cards away frees the bottom of the map, so frame it again.
 const tucked=useRef(open)
 useEffect(()=>{
  if(!smooth||status||tucked.current===open)return
  tucked.current=open
  refit.current?.(true)
 },[open,smooth,status])
 useEffect(()=>{
  // The trip from the electorate office to the chosen stop.
  const from=(offices as unknown as Record<string,[string,string,number,number]>)[seat],to=picked&&spots?spot(picked):undefined
  if(!smooth||status||!from||!to||final)return
  const line=trip(L.latLng(from[2],from[3]),L.latLng(to)).addTo(map.current!)
  return ()=>{line.remove()}
 },[picked,seat,status,smooth,final])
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
 {sites&&<select aria-label="Map Layer" value={layer} onChange={e=>setLayer(e.target.value)}>
 <option>Forecast</option><option value="Close Races">Within 2 pts</option>{prior&&<option value="Changes">Changed Hands</option>}</select>}
 {smooth&&trial&&!final&&zones&&<select className="absChoice" aria-label="Local Boundaries" value={detail} onChange={e=>setDetail(e.target.value as typeof detail)}>
  <option value="">Areas</option><option value="SAL">Suburbs</option><option value="POA">Postcodes</option>
 </select>}
 </div>
 {detail&&!final&&<div className="absNotice" aria-live="polite">{overview?'Locate '+seat+' to see boundaries':notice||(detail==='SAL'?'Tap a suburb':'Tap a postal area')} · ABS 2021</div>}
 <div className="geo" ref={el} aria-label="Map of federal electorates"/>
 <div className="mapStrip" data-far={overview||undefined}> {smooth&&targeting&&projection&&!status&&<Cities areas={areas.current} projection={projection} inPlay={inPlay} faded={r=>layer==='Close Races'?r.margin>2:layer==='Changes'?prior?.rows.find(x=>x.name===r.name)?.winner===r.winner:false}
  sites={sites} selected={selected} seat={seat} open={b=>{if(!map.current)return;settleZoom(map.current);const c=cover();map.current.fitBounds(b,{animate:true,paddingTopLeft:[8,c.top+4],paddingBottomRight:[8,c.bottom+4]})}}/>}</div>
 <div role="status">{status||place||(stops&&!overview?'1 · Rival     /     2 & 3 · Other venues':overview?'Select an electorate':'Zoom in for polling places')}</div>
 {projection&&<small>{final?'House winners':'Projected winners'} · {projection.rows.length} seats</small>}
 <div className="legend">{Object.keys(palette).slice(0,projection?5:4).map(p=><span key={p}><i style={{background:palette[p]}}/>{p}</span>)}</div>
 {smooth&&drawn?<p>Map data © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a><span className="more"> contributors, via <a href="https://openmaptiles.org/">OpenMapTiles</a> · <a href="https://geo.abs.gov.au/arcgis/rest/services/ASGS2025/CED/MapServer/1">Adapted ABS boundaries</a>, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a> · Leaflet</span></p>:
 <p className={smooth?'full':undefined}>{smooth?'AEC 2025 · ':'Simulator seats · 2025 AEC booths · '}<a href="https://geo.abs.gov.au/arcgis/rest/services/ASGS2025/CED/MapServer/1">{smooth?'ABS boundaries':'Adapted ABS boundaries'}</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a> · Leaflet</p>}
 </div>
}

/** Capital cities at a size you can read and tap. */
function Cities({areas,projection,inPlay,faded,sites,selected,seat,open}:{areas:Map<string,L.Polygon>,projection:House,inPlay:boolean,faded:(r:House['rows'][number])=>boolean,sites?:string[],selected?:string,seat:string,open:(b:L.LatLngBounds)=>void}){
 const boxes=useMemo(()=>cities.map(([name,corners])=>{
  const b=L.latLngBounds(corners),flat=(p:L.LatLng)=>L.CRS.EPSG3857.latLngToPoint(p,8),a=flat(b.getNorthWest()),z=flat(b.getSouthEast())
  const size=Math.max(z.x-a.x,z.y-a.y),dx=a.x-(size-z.x+a.x)/2,dy=a.y-(size-z.y+a.y)/2
  const at=(p:L.LatLng)=>{const q=flat(p);return [(q.x-dx)/size*100,(q.y-dy)/size*100]}
  const view=L.latLngBounds(L.CRS.EPSG3857.pointToLatLng(L.point(dx,dy),8),L.CRS.EPSG3857.pointToLatLng(L.point(dx+size,dy+size),8))
  const shapes=[...areas].filter(([,area])=>area.getBounds().intersects(view)).map(([seat,area])=>({seat,centre:at(area.getCenter()),
   d:rings(area.getLatLngs()).map(r=>'M'+r.map(p=>at(p).map(n=>n.toFixed(1)).join(' ')).join('L')+'Z').join('')}))
  return {name,b,shapes}
 }),[areas.size])
 return <div className="cities" role="group" aria-label="Capital Cities">{boxes.map(({name,b,shapes})=>{
  const here=(sites??[]).flatMap((s,i)=>{const at=shapes.find(x=>x.seat===s);return at&&at.centre.every(n=>n>0&&n<100)?[{s,i,at:at.centre}]:[]})
  return <button type="button" key={name} aria-label={'Zoom to '+name+(here.length?', stop '+here.map(h=>h.i+1).join(' and '):'')} onClick={()=>open(b)}>
   <svg viewBox="0 0 100 100" aria-hidden="true">{shapes.map(x=>{const r=projection.rows.find(r=>r.name===x.seat)!;return <path key={x.seat} d={x.d} fill={faded(r)?'#ddd6c3':inPlay&&r.margin>6?wash(soft(r)):soft(r)} stroke={inPlay&&r.margin<=2?'#1a1814':undefined} strokeWidth={inPlay&&r.margin<=2?'1.2':undefined}/>})}
    {shapes.filter(x=>x.seat===seat).map(x=><path key="seat" d={x.d} className="here"/>)}
    {here.map(h=><g key={h.s} className={h.s===selected?'on':undefined}><circle cx={h.at[0]} cy={h.at[1]} r="13"/><text x={h.at[0]} y={h.at[1]+6.500}>{h.i+1}</text></g>)}</svg><span>{name}</span></button>})}</div>
}
const pinSize=():[number,number]=>innerWidth>980?[36,36]:[34,34]
const pinName=(name:string)=>'<span class="pinName" aria-hidden="true">'+name.replace(/[<&]/g,'').replace(/ \((?!Hon).*\)$/,'')+'</span>'
const bearingDeg=(from:L.LatLng,to:L.LatLng)=>{
 const crs=L.CRS.EPSG3857,a=crs.latLngToPoint(from,8),b=crs.latLngToPoint(to,8)
 return Math.atan2(b.x-a.x,a.y-b.y)*180/Math.PI
}
/** A bowed line from where you are to where you are going, or a faded trail of recent flights. */
function trip(from:L.LatLng,to:L.LatLng,opacity=1){
 const crs=L.CRS.EPSG3857,a=crs.latLngToPoint(from,12),b=crs.latLngToPoint(to,12),bend=L.point((a.x+b.x)/2-(b.y-a.y)*.16,(a.y+b.y)/2+(b.x-a.x)*.16)
 const line=Array.from({length:25},(_,i)=>{const t=i/24,u=1-t;return crs.pointToLatLng(L.point(u*u*a.x+2*u*t*bend.x+t*t*b.x,u*u*a.y+2*u*t*bend.y+t*t*b.y),12)})
 return L.layerGroup([L.polyline(line,{weight:opacity<1?4.5:6,color:'#1a1814',opacity,interactive:false,className:'route',smoothFactor:0}),L.polyline(line,{weight:opacity<1?2.2:3,color:'#f3d58a',opacity,dashArray:'1 8',interactive:false,className:'route',smoothFactor:0})])
}
const stateText=(s:ReturnType<typeof stateTally>[number])=>s.state+', '+s.lines.map(l=>l.seats+' '+l.name).join(', ')+'. Zoom in'
const rings=(x:unknown):L.LatLng[][]=>Array.isArray(x)?Array.isArray(x[0])?x.flatMap(rings):[x as L.LatLng[]]:[]

const BUS='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4.500C5 3.100 6.100 2 7.500 2h9C17.900 2 19 3.100 19 4.500V17a1 1 0 0 1-1 1h-.500v1.500a1 1 0 0 1-2 0V18h-7v1.500a1 1 0 0 1-2 0V18H6a1 1 0 0 1-1-1zM7 5v5h10V5zm1 8.300a1.300 1.300 0 1 0 0 2.600 1.300 1.300 0 0 0 0-2.600zm8 0a1.300 1.300 0 1 0 0 2.600 1.300 1.300 0 0 0 0-2.600z"/></svg>'
const PLANE='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5c.8 0 1.5.7 1.5 1.7v5.1l7 4.2v2l-7-2.2v4.6l2.2 1.6v1.5L12 19.8 8.3 21v-1.5l2.2-1.6v-4.6l-7 2.2v-2l7-4.2V4.2c0-1 .7-1.7 1.5-1.7z"/></svg>'

// M4 & M5: standing shows as campaign signs by the area or state name. A new sign pops up; a lost one falls over.
const signSvg=(party?:'ALP'|'COA')=>'<svg viewBox="0 0 12 16" aria-hidden="true"><path d="M5.300 9h1.400v7H5.300z" fill="#5a4630"/><rect x=".5" y=".5" width="11" height="9" rx="1.200" fill="'+(party==='COA'?'#1C4F9C':'#E13940')+'" stroke="#fbf6e9"/><path d="M2.500 4h7v1.600h-7z" fill="#fbf6e9"/></svg>'
function signRow(now:number,was:number,party?:'ALP'|'COA'){
 if(!now&&!was)return ''
 const svg=signSvg(party)
 let html='<span class="signs" aria-label="Standing '+now+' of 3">'
 for(let k=0;k<Math.max(now,was);k++)html+='<i class="sign'+(k>=was?' pop':k>=now?' fall':'')+'" style="--k:'+(k-Math.min(now,was))+'">'+svg+'</i>'
 return html+'</span>'
}
