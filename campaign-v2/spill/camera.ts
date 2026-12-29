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
/** On a small screen the laptop comes up to full width, then its picture opens out so the text can be read. */
export const small=()=>innerWidth<760||innerHeight<520

export function createCamera(root:HTMLElement){
 const $=<T extends HTMLElement=HTMLElement>(id:string)=>root.querySelector<T>('#sp-'+id)!,layers={wall:$('wall'),desk:$('desk')} as const,names=['wall','desk'] as const
 const tall=()=>root.classList.contains('sp-tall'),kit={laptop:()=>tall()?1.42:1,phone:()=>tall()?1.13:.765}
 /** How strong the perspective is, the same for the desk picture and everything standing on it. tools/spill-art/desk.py uses these numbers too. */
 const focal=()=>tall()?1788:1040
 let view:View|undefined,column:number|undefined,swipe:((d:1|-1)=>void)|undefined,moving:Animation[]|undefined,here:At|undefined
 /** One eye, one vanishing point. Everything lying on the desk is drawn from it, so all the edges agree. */
 function perspective(){
  /** Which way the lamp throws a shadow across the desk, from where its foot and the thing itself stand on it. */
  const cast=(n:HTMLElement,k:number)=>{const eye=tall()?{x:450,y:480}:{x:720,y:330},lamp=tall()?{x:208,y:1066}:{x:208,y:706},floor=(x:number,y:number)=>{const d=1/(y-eye.y);return [(x-eye.x)*d,focal()*d]},a=floor(lamp.x,lamp.y),b=floor(n.offsetLeft+n.offsetWidth*k/2,n.offsetTop+n.offsetHeight*k*.94),x=b[0]-a[0],y=a[1]-b[1],m=Math.hypot(x,y);n.style.setProperty('--lx',(x/m).toFixed(3));n.style.setProperty('--ly',(y/m).toFixed(3));n.style.setProperty('--hx',Math.max(0,Math.min(100,50-x/Math.max(y,.01*m)*50)).toFixed()+'%')}
  const e=tall()?{x:450,y:480}:{x:720,y:330}
  for(const id of ['laptop','phone','book'] as const){
   const n=$(id),k=id==='laptop'||id==='phone'?kit[id]():tall()?1.42:1,ox=(e.x-n.offsetLeft)/k,oy=(e.y-n.offsetTop)/k,put=(a:string,v:string|number)=>n.style.setProperty(a,String(v))
   const near=focal()/k;put('--near',near+'px');put('--vx',ox+'px');put('--vy',oy+'px');cast(n,k);if(id==='phone')continue
   const d={laptop:284,book:281}[id],q=near/(near+d),w=n.offsetWidth,b=n.offsetHeight-(id==='laptop'?6:0),l=ox*(1-q),r=ox+(w-ox)*q,t=oy+(b-oy)*q
   if(id==='laptop'){const lw=r-l,lh=lw*.655,k2=(lw-16)/1240;put('--ll',l+'px');put('--lw',lw+'px');put('--lh',lh+'px');put('--lt',t-lh+3+'px');put('--os',k2);$('os').style.height=(lh-23)/k2+'px';n.querySelector<HTMLElement>('.sp-hit')!.style.inset=`${t-lh-4}px ${Math.min(0,w-r)}px 0 ${Math.min(0,l)}px`}
   else put('--hit',`${t-6}px ${Math.min(0,w-r)}px 0 ${Math.min(0,l)}px`)
  }
 }
 /** Tall screens come in as close as the board and the desk allow. The clock is above them, and is left out when it would push everything back. */
 function snug(home:{cx:number,cy:number,s:number},w:number,room:number){
  const low=innerWidth<760?88:62,fit=(top:number)=>Math.min(w/884,(room-low)/(1645-top)),all=fit(22),near=fit(158),clock=all>near*.95,top=clock?22:158;root.classList.toggle('sp-snug',!clock)
  home.s=clock?all:near;home.cy=(top+1645)/2-(insets().bottom-low)/2/home.s
 }
 function shot(at:At):View{
  const i=insets(),w=innerWidth,h=innerHeight-i.top-i.bottom,W=tall()?900:1440,H=tall()?1950:900,s0=Math.min(w/W,h/H),home={cx:W/2,cy:H/2,s:s0};if(tall())snug(home,w,h+i.bottom);if(at==='desk')return {...home,on:'desk',home}
  const box=(id:string,k:number)=>{const e=$(id);return [e.offsetLeft,e.offsetTop,e.offsetLeft+e.offsetWidth*k,e.offsetTop+e.offsetHeight*k]}
  if(at==='laptop'){
   const k=kit.laptop(),b=box('laptop',k),sc=root.querySelector<HTMLElement>('.sp-screen')!,lid=root.querySelector<HTMLElement>('.sp-lid')!,x=b[0]+(sc.offsetLeft+lid.offsetLeft)*k,y=b[1]+(sc.offsetTop+lid.offsetTop)*k,sw=sc.offsetWidth*k,sh=sc.offsetHeight*k
   return {cx:x+sw/2,cy:y+sh/2,s:small()?Math.min(w/sw,innerHeight/sh):Math.min(w*.88/sw,(h+i.bottom-46)/sh),on:'desk',home}
  }
  // The directory stands up beside the phone while you ring.
  const p=box('phone',kit.phone()),held=tall()?[40,1596,440,2050]:[320,650,618,900],r=at==='board'?box('board',1):[Math.min(p[0],held[0]),Math.min(p[1],held[1]),Math.max(p[2],held[2]),Math.max(p[3],held[3])]
  const bw=r[2]-r[0],bh=r[3]-r[1],v:View={cx:(r[0]+r[2])/2,cy:(r[1]+r[3])/2,s:Math.min(w*(w<700||at==='phone'?.97:.92)/bw,(h-14)/bh),on:at==='board'?'wall':'desk',home}
  // One column of the board, wide enough to tap the photos. If it runs off the bottom, drag it.
  const c=at==='board'&&column!==undefined?root.querySelector<HTMLElement>(`h3[data-col="${column}"]`):undefined
  if(c){const x0=r[0]+11+c.offsetLeft-(w<440?6:14),cw=c.offsetWidth+(w<440?8:26),y0=r[1]+11+c.offsetTop-12,y1=r[1]+11+Number(c.dataset.end)+22,pw=Number(c.dataset.pw),s=Math.max(33.5/pw,Math.min(w/cw,Math.max((h-16)/(y1-y0),50/pw))),half=w/2/s,m=(h-16)/2/s;v.s=s;v.cx=x0+cw/2;v.pan={x:cw<=2*half+1?[v.cx,v.cx]:[x0+half,x0+cw-half],y:y1-y0<=2*m?[y0+m,y0+m]:[y0+m,y1-m]};v.cx=v.pan.x[0];v.cy=v.pan.y[0]}
  return v
 }
 const matrix=(v:View,k:'wall'|'desk'):Triple=>{const i=insets(),mid=i.top+(innerHeight-i.top-i.bottom)/2,{cx,cy,s,home,on}=v,d=depth[on][k],q=home.s*(s/home.s)**d,f=on===k?1:d,low=on==='desk'&&s>home.s*2&&!small()&&cy<700&&!tall()?i.bottom/2-8:0;return [q,innerWidth/2-q*(home.cx+(cx-home.cx)*f),(root.dataset.at==='laptop'?small()?innerHeight/2:mid+low:mid)-q*(home.cy+(cy-home.cy)*f)]}
 const place=()=>{if(view)for(const k of names)layers[k].style.transform=css(matrix(view,k))}
 /** Once the camera stops, everything is drawn again at full sharpness and the background drops out of focus. */
 const settle=()=>{moving=undefined;root.dataset.settled=''}
 /** Zoom evenly: size changes by the same ratio each frame, and the point you're heading for stays in line. */
 function frame(at:At,snap=false,cy?:number,cx?:number,ms?:number):Promise<void>{
  const from=names.map(k=>{const m=new DOMMatrix(getComputedStyle(layers[k]).transform);return [m.a,m.e,m.f] as Triple}),first=!view
  moving?.forEach(a=>a.cancel());moving=undefined;const same=column!==undefined&&here===at;here=at;view=shot(at);if(cy!==undefined)view.cy=cy;if(cx!==undefined)view.cx=cx;place();delete root.dataset.settled
  for(const k of names)layers[k].style.translate=''
  if(snap||first||calm()){settle();return Promise.resolve()}
  const n=ms?70:40,ease=ms?(t:number)=>t*t*t*(t*(t*6-15)+10):(t:number)=>t<.5?8*t**4:1-(-2*t+2)**4/2
  const mine=moving=names.map((k,z)=>{const [a0,x0,y0]=from[z],[a1,x1,y1]=matrix(view!,k),frames:Keyframe[]=[];for(let i=0;i<=n;i++){const t=ease(i/n),q=a0*(a1/a0)**t,u=Math.abs(a1-a0)<1e-4*a0?t:(q-a0)/(a1-a0);frames.push({transform:css([q,x0+(x1-x0)*u,y0+(y1-y0)*u])})}return layers[k].animate(frames,{duration:ms??(same?620:at==='laptop'&&small()?780:950),easing:'linear'})})
  return Promise.all(mine.map(a=>a.finished)).then(()=>{if(moving===mine)settle()},()=>{})
 }
 /** Right up against the board, so close that nothing on the desk is in the way. This is where you come in from the loading screen. */
 function close(){const b=$('board'),v=shot('desk'),w=b.offsetWidth,h=b.offsetHeight;view={...v,cx:b.offsetLeft+w/2,cy:b.offsetTop+h/2,s:Math.max(innerWidth/w,innerHeight/h)*1.06,on:'wall'};here=undefined;place();settle()}
 // Dragging the board on a small screen, and a slight sway while you sit there.
 let drag:{x:number,y:number,cx:number,cy:number,on:boolean,dx?:number,dy?:number}|undefined
 const down=(e:PointerEvent)=>{if(view?.pan&&(e.target as HTMLElement).closest('#sp-stage'))drag={x:e.clientX,y:e.clientY,cx:view.cx,cy:view.cy,on:false}}
 const move=(e:PointerEvent)=>{
  if(drag&&view?.pan){const x=e.clientX-drag.x,y=e.clientY-drag.y;if(!drag.on&&Math.hypot(x,y)<8)return;drag.on=true;const {pan}=view,fit=(v:number,[a,b]:[number,number])=>Math.max(a,Math.min(b,v));view.cx=drag.cx-x/view.s;drag.dx=x;drag.dy=y;view.cy=fit(drag.cy-y/view.s,pan.y);place();return}
  if(e.pointerType!=='mouse'||root.dataset.at!=='desk'||calm())return
  const x=e.clientX/innerWidth-.5,y=e.clientY/innerHeight-.5;layers.wall.style.translate=`${-x*7}px ${-y*4}px`;layers.desk.style.translate=`${-x*18}px ${-y*9}px`
 }
 const up=()=>{if(drag?.on){const {dx=0,dy=0}=drag;if(view?.pan){const [a,b]=view.pan.x,x=Math.max(a,Math.min(b,view.cx)),past=(view.cx-x)*view.s;/* Past the edge of this column is the next one. */if(Math.abs(past)>56&&Math.abs(dx)>Math.abs(dy)*1.3)swipe?.(past>0?1:-1);else if(Math.abs(past)>2)void frame('board',false,view.cy,x)}const stop=(e:Event)=>{e.stopPropagation();e.preventDefault()};addEventListener('click',stop,{capture:true,once:true});setTimeout(()=>removeEventListener('click',stop,true),60)}drag=undefined}
 addEventListener('pointerdown',down);addEventListener('pointermove',move);addEventListener('pointerup',up);addEventListener('pointercancel',up)
 return {frame,close,perspective,/** The whole board is in view, but its photos are too small to tap. */far:()=>!!view&&column===undefined&&view.s*Number(root.querySelector<HTMLElement>('h3[data-pw]')?.dataset.pw??99)<34,set column(c:number|undefined){column=c},set swipe(f:((d:1|-1)=>void)|undefined){swipe=f},stop(){removeEventListener('pointerdown',down);removeEventListener('pointermove',move);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);moving?.forEach(a=>a.cancel())}}
}
export type Camera=ReturnType<typeof createCamera>
