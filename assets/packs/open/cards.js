// The cards: real thickness, gloss, a rainbow on the special ones, and each player's own print number.
import * as T from 'three'
export const CW=1.72,CH=2.408
const round=(w,h,r)=>{const s=new T.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.absarc(x+w-r,y+r,r,-Math.PI/2,0);s.lineTo(x+w,y+h-r);s.absarc(x+w-r,y+h-r,r,0,Math.PI/2);s.lineTo(x+r,y+h);s.absarc(x+r,y+h-r,r,Math.PI/2,Math.PI);s.lineTo(x,y+r);s.absarc(x+r,y+r,r,Math.PI,Math.PI*1.5);return s}
const TH=.014,outline=round(CW,CH,.075),face=new T.ShapeGeometry(outline,6)
{const p=face.attributes.position,u=face.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/CW+.5,p.getY(i)/CH+.5)}
const edge=(()=>{const P=outline.getPoints(6),v=[],n=[],ix=[];P.forEach((p,i)=>{const a=P[(i-1+P.length)%P.length],b=P[(i+1)%P.length],d=new T.Vector2(b.y-a.y,a.x-b.x).normalize();v.push(p.x,p.y,TH/2,p.x,p.y,-TH/2);n.push(d.x,d.y,0,d.x,d.y,0);const j=i*2,k=(i+1)%P.length*2;ix.push(j,j+1,k,k,j+1,k+1)});const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setIndex(ix);return g})()
const plate=new T.PlaneGeometry(CW,CH)
const paper=new T.MeshStandardMaterial({color:0xe9e2d2,roughness:.8,side:T.DoubleSide})
const spots={cc:[371.5,537.6,23],uh:[386,540,25,1],lh:[386,540,25,1],sh:[382,541,25],gw:[384,537,25,1],pe:[384,537,25,1],cb:[384,537,25,1],cn:[384,534,25],ap:[200,527,20,0,1]}
/** Draws one side at full size and prints the number on it. */
export function print(img,{code,no:number,run,stamp,stars,piece}){
 const c=document.createElement('canvas');c.width=1020;c.height=1428;const x=c.getContext('2d'),k=2.55
 x.drawImage(img,0,0,1020,1428)
 const own=code&&spots[code.slice(0,2)],s=stamp??(own&&{x:own[0],y:own[1],size:own[2],dark:own[3],align:own[4]?'center':'right'})
 if(s&&number){const t=String(number).padStart(stamp?2:String(run).length,'0')+'/'+run;x.font=s.size*k+'px Stamp';x.letterSpacing='3.6px';x.textBaseline='middle';x.textAlign=s.align
  const w=x.measureText(t).width,l=s.align==='center'?s.x*k-w/2:s.x*k-w,g=x.createLinearGradient(l,0,l+w,14);(s.dark?['#c98f2e','#ffe9a6','#d9a441','#fff3c4','#c48a2a','#f5d27c']:['#6f490a','#b98a30','#7a500d','#c99c43','#6b4508','#8a5f16']).forEach((q,i)=>g.addColorStop(i/5,q))
  if(s.colour)x.fillStyle=s.colour;else{x.fillStyle=s.dark?'#0009':'#fff9';x.fillText(t,s.x*k,s.y*k+(s.dark?-2:2));x.fillStyle=g}
  x.fillText(t,s.x*k,s.y*k)}
 // A letter relic names its piece on the plaque and marks where it was cut from.
 if(piece){const [name,b]=piece;x.strokeStyle='#c4122a';x.lineWidth=2*k;x.strokeRect((b[0]+1)*k,(b[1]+1)*k,(b[2]-2)*k,(b[3]-2)*k);x.font=15*k+'px Plaque,serif';x.letterSpacing='0px';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff3cb';x.fillText(name,200*k,422*k+2.5);x.fillStyle='#2a1804';x.fillText(name,200*k,422*k)}
 // A candidate's back is photographed with no stars yet. Fill in the ones that have been earned.
 if(stars){const p=x.getImageData(484,1361,1,1).data;x.fillStyle=`rgb(${p[0]},${p[1]},${p[2]})`;x.fillRect(278,1340,206,44);x.fillStyle='#1d1b17';x.font='600 34px Body,sans-serif';x.letterSpacing='5px';x.textAlign='left';x.textBaseline='middle';x.fillText('★'.repeat(stars)+'☆'.repeat(5-stars),282,1363)}
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;return tex
}
export class Card{
 constructor(info,tex,back){
  this.turned=0
  this.info=info;this.cut=info.code?.startsWith('ap')
  const U=this.U={uHolo:{value:info.holo??0},uSweep:{value:-1}}
  const f=this.f=new T.MeshPhysicalMaterial({map:tex,roughness:.55,clearcoat:.38,clearcoatRoughness:.24,envMapIntensity:.5,transparent:false,alphaTest:this.cut?.5:0})
  f.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uHolo,uSweep;')
   .replace('#include <map_fragment>','diffuseColor*=texture2D(map,vMapUv,-.7);')
   .replace('#include <emissivemap_fragment>',`float lm=dot(diffuseColor.rgb,vec3(.3,.6,.1)),ph=(vMapUv.x*1.1+vMapUv.y*.8)*1.7+normal.x*3.2+normal.y*2.4;
    vec3 rb=.5+.5*cos(6.2832*(ph+vec3(0.,.33,.67)));float bd=pow(.5+.5*sin(ph*4.1),4.);
    totalEmissiveRadiance+=rb*bd*uHolo*(.12+lm)*.34;
    totalEmissiveRadiance+=vec3(1.,.95,.84)*smoothstep(.2,0.,abs(vMapUv.x*.8+vMapUv.y*.6-uSweep))*.42;`)}
  f.customProgramCacheKey=()=>'card'
  this.g=new T.Group();this.g.visible=false
  this.front=new T.Mesh(this.cut?plate:face,f);this.front.position.z=TH/2;this.back=new T.Mesh(face,back);this.back.rotation.y=Math.PI;this.back.position.z=-TH/2;this.rim=new T.Mesh(edge,paper)
  this.g.add(this.front,this.back,this.rim)
  this.p={x:0,y:0,z:0,rx:0,ry:Math.PI,rz:0,s:1};this.v={x:0,y:0,z:0,rx:0,ry:0,rz:0,s:0};this.t={...this.p};this.k=120;this.c=17
 }
 step(dt){
  const {p,v,t}=this;for(const a in p){v[a]+=((t[a]-p[a])*this.k-v[a]*this.c)*dt;p[a]+=v[a]*dt}
 }
 place(){
  const {p,g}=this;g.position.set(p.x,p.y,p.z+Math.abs(Math.sin(p.ry))*CW*.52*p.s);g.rotation.set(p.rx,p.ry,p.rz);g.scale.setScalar(p.s)
  const up=Math.cos(p.ry)>0;this.rim.visible=!(this.cut&&up);if(this.cut){this.front.visible=up;if(this.real){this.rim.visible=false;this.back.visible=!up}}
 }
 /** Swaps the plain back everyone sees in the pack for this card's own. */
 own(tex){if(this.real)return tex.dispose();this.real=new T.MeshPhysicalMaterial({map:tex,roughness:.6,clearcoat:.3,clearcoatRoughness:.28,envMapIntensity:.45,alphaTest:this.cut?.5:0});this.back.material=this.real;if(this.cut)this.back.geometry=plate}
 get up(){return Math.cos(this.t.ry)>0}
 free(){this.spare?.dispose();this.real?.map?.dispose();this.real?.dispose();this.f.map?.dispose();this.f.dispose();this.g.removeFromParent()}
}
