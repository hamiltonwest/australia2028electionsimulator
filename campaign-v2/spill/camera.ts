// The camera for the spill room: one office, two layers at different depths, and one eye.
// Everything is drawn in room units. Wide screens see 1440 by 900 of them and tall ones 900 by 1950.
export type At='desk'|'board'|'laptop'|'phone'
type Triple=[scale:number,x:number,y:number]
type View={cx:number,cy:number,s:number,on:'wall'|'desk',home:{cx:number,cy:number,s:number},pan?:{x:[number,number],y:[number,number]}}
export const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches
export const wait=(ms:number)=>new Promise<void>(r=>setTimeout(r,calm()?Math.min(ms,40):ms))
const depth={wall:{wall:1,desk:1.5},desk:{wall:.62,desk:1}}
const css=([q,x,y]:Triple)=>`translate(${x}px,${y}px) scale(${q})`
/** Space the status bar and the buttons take from the picture. */
export const insets=()=>innerWidth<760?{top:52,bottom:112}:innerHeight<520?{top:46,bottom:46}:{top:54,bottom:62}
/** A laptop fills a small screen completely, so its text can be read. */
export const small=()=>innerWidth<760||innerHeight<520

export function createCamera(root:HTMLElement){
 const $=<T extends HTMLElement=HTMLElement>(id:string)=>root.querySelector<T>('#sp-'+id)!,layers={wall:$('wall'),desk:$('desk')} as const,names=['wall','desk'] as const
 const tall=()=>root.classList.contains('sp-tall'),kit={laptop:()=>tall()?1.42:1,phone:()=>tall()?1.13:.765}
 let view:View|undefined,moving:Animation[]|undefined
 /** One eye, one vanishing point. Everything lying on the desk is drawn from it, so all the edges agree. */
 function perspective(){
  const e=tall()?{x:450,y:600}:{x:720,y:330},near=1300
  for(const id of ['laptop','phone','book'] as const){
   const n=$(id),k=id==='laptop'||id==='phone'?kit[id]():tall()?1.42:1,ox=(e.x-n.offsetLeft)/k,oy=(e.y-n.offsetTop)/k,put=(a:string,v:string|number)=>n.style.setProperty(a,String(v))
   put('--vx',ox+'px');put('--vy',oy+'px');if(id==='phone')continue
   const d={laptop:308,book:281}[id],q=near/(near+d),w=n.offsetWidth,b=n.offsetHeight-(id==='laptop'?6:0),l=ox*(1-q),r=ox+(w-ox)*q,t=oy+(b-oy)*q
   if(id==='laptop'){const lw=r-l,lh=lw*.655,k2=(lw-16)/1240;put('--ll',l+'px');put('--lw',lw+'px');put('--lh',lh+'px');put('--lt',t-lh+3+'px');put('--os',k2);$('os').style.height=(lh-23)/k2+'px';n.querySelector<HTMLElement>('.sp-hit')!.style.inset=`${t-lh-4}px ${Math.min(0,w-r)}px 0 ${Math.min(0,l)}px`}
   else put('--hit',`${t-6}px ${Math.min(0,w-r)}px 0 ${Math.min(0,l)}px`)
  }
 }
 function shot(at:At):View{
  const i=insets(),w=innerWidth,h=innerHeight-i.top-i.bottom,W=tall()?900:1440,H=tall()?1950:900,s0=Math.min(w/W,h/H),home={cx:W/2,cy:H/2,s:s0};if(at==='desk')return {...home,on:'desk',home}
  const box=(id:string,k:number)=>{const e=$(id);return [e.offsetLeft,e.offsetTop,e.offsetLeft+e.offsetWidth*k,e.offsetTop+e.offsetHeight*k]}
  if(at==='laptop'){
   const k=kit.laptop(),b=box('laptop',k),sc=root.querySelector<HTMLElement>('.sp-screen')!,lid=root.querySelector<HTMLElement>('.sp-lid')!,x=b[0]+(sc.offsetLeft+lid.offsetLeft)*k,y=b[1]+(sc.offsetTop+lid.offsetTop)*k,sw=sc.offsetWidth*k,sh=sc.offsetHeight*k
   return {cx:x+sw/2,cy:y+sh/2,s:small()?Math.max(w/sw,innerHeight/sh)*1.01:Math.min(w*.88/sw,(h+i.bottom-46)/sh),on:'desk',home}
  }
  // The directory stands up beside the phone while you ring.
  const p=box('phone',kit.phone()),held=tall()?[40,1716,440,2170]:[320,650,618,900],r=at==='board'?box('board',1):[Math.min(p[0],held[0]),Math.min(p[1],held[1]),Math.max(p[2],held[2]),Math.max(p[3],held[3])]
  const bw=r[2]-r[0],bh=r[3]-r[1],v:View={cx:(r[0]+r[2])/2,cy:(r[1]+r[3])/2,s:Math.min(w*(w<700?.97:.92)/bw,(h-14)/bh),on:at==='board'?'wall':'desk',home}
  // On a small screen, lean in until the photos can be tapped, and drag to see the rest.
  const need=Number(root.dataset.zoom)||0
  if(at==='board'&&v.s<need){v.s=need;const mx=w/2/need,my=h/2/need,range=(a:number,b:number,m:number):[number,number]=>b-a+20<2*m?[(a+b)/2,(a+b)/2]:[a-10+m,b+10-m];v.pan={x:range(r[0],r[2],mx),y:range(r[1],r[3],my)};v.cx=v.pan.x[0];v.cy=v.pan.y[0]}
  return v
 }
 const matrix=(v:View,k:'wall'|'desk'):Triple=>{const i=insets(),mid=i.top+(innerHeight-i.top-i.bottom)/2,{cx,cy,s,home,on}=v,d=depth[on][k],q=home.s*(s/home.s)**d,f=on===k?1:d,low=on==='desk'&&s>home.s*2&&!small()&&cy<700&&!tall()?i.bottom/2-8:0;return [q,innerWidth/2-q*(home.cx+(cx-home.cx)*f),(root.dataset.at==='laptop'?small()?innerHeight/2:mid+low:mid)-q*(home.cy+(cy-home.cy)*f)]}
 const place=()=>{if(view)for(const k of names)layers[k].style.transform=css(matrix(view,k))}
 /** Once the camera stops, everything is drawn again at full sharpness and the background drops out of focus. */
 const settle=()=>{moving=undefined;root.dataset.settled=''}
 /** Zoom evenly: size changes by the same ratio each frame, and the point you're heading for stays in line. */
 function frame(at:At,snap=false):Promise<void>{
  const from=names.map(k=>{const m=new DOMMatrix(getComputedStyle(layers[k]).transform);return [m.a,m.e,m.f] as Triple}),first=!view
  moving?.forEach(a=>a.cancel());moving=undefined;view=shot(at);place();delete root.dataset.settled
  for(const k of names)layers[k].style.translate=''
  if(snap||first||calm()){settle();return Promise.resolve()}
  const n=40,ease=(t:number)=>t<.5?8*t**4:1-(-2*t+2)**4/2
  const mine=moving=names.map((k,z)=>{const [a0,x0,y0]=from[z],[a1,x1,y1]=matrix(view!,k),frames:Keyframe[]=[];for(let i=0;i<=n;i++){const t=ease(i/n),q=a0*(a1/a0)**t,u=Math.abs(a1-a0)<1e-4*a0?t:(q-a0)/(a1-a0);frames.push({transform:css([q,x0+(x1-x0)*u,y0+(y1-y0)*u])})}return layers[k].animate(frames,{duration:950,easing:'linear'})})
  return Promise.all(mine.map(a=>a.finished)).then(()=>{if(moving===mine)settle()},()=>{})
 }
 // Dragging the board on a small screen, and a slight sway while you sit there.
 let drag:{x:number,y:number,cx:number,cy:number,on:boolean}|undefined
 const down=(e:PointerEvent)=>{if(view?.pan&&(e.target as HTMLElement).closest('#sp-stage'))drag={x:e.clientX,y:e.clientY,cx:view.cx,cy:view.cy,on:false}}
 const move=(e:PointerEvent)=>{
  if(drag&&view?.pan){const x=e.clientX-drag.x,y=e.clientY-drag.y;if(!drag.on&&Math.hypot(x,y)<8)return;drag.on=true;const {pan}=view,fit=(v:number,[a,b]:[number,number])=>Math.max(a,Math.min(b,v));view.cx=fit(drag.cx-x/view.s,pan.x);view.cy=fit(drag.cy-y/view.s,pan.y);place();return}
  if(e.pointerType!=='mouse'||root.dataset.at!=='desk'||calm())return
  const x=e.clientX/innerWidth-.5,y=e.clientY/innerHeight-.5;layers.wall.style.translate=`${-x*7}px ${-y*4}px`;layers.desk.style.translate=`${-x*18}px ${-y*9}px`
 }
 const up=()=>{if(drag?.on){const stop=(e:Event)=>{e.stopPropagation();e.preventDefault()};addEventListener('click',stop,{capture:true,once:true});setTimeout(()=>removeEventListener('click',stop,true),60)}drag=undefined}
 addEventListener('pointerdown',down);addEventListener('pointermove',move);addEventListener('pointerup',up);addEventListener('pointercancel',up)
 return {frame,perspective,panned:()=>!!view?.pan,stop(){removeEventListener('pointerdown',down);removeEventListener('pointermove',move);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);moving?.forEach(a=>a.cancel())}}
}
export type Camera=ReturnType<typeof createCamera>
