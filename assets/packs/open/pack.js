// One foil pack: two sheets sealed at the edges, plus the strip that tears off. Everything bends in the shader.
import * as T from 'three'
export const CUT=1.242
const shape=/* glsl */`
uniform float uSide,uPart,uF,uDir,uOpen,uPuff,uT,uPr,uCurl,uAmp;uniform vec2 uPp;varying vec2 vP;
vec3 surf(vec2 p){
 float ax=min(abs(p.x),1.),t=clamp((1.297-abs(p.y))/.62,0.,1.);
 float fv=sqrt(max(0.,1.-(1.-t)*(1.-t))),fx=sqrt(max(0.,1.-pow(ax,3.4))),b=fv*fx;
 float z=.004*(1.-pow(ax,8.))+uPuff*.15*b+uPuff*.007*b*(sin(p.x*5.+p.y*3.1)+sin(p.y*4.3-p.x*2.));
 float keep=.046*(1.-smoothstep(.88,1.,ax))*smoothstep(-1.292,-1.235,p.y);
 z-=uPr*exp(-dot(p-uPp,p-uPp)*4.)*.11*b;
 z=max(z,keep*smoothstep(.3,.8,uPuff));
 vec3 q=vec3(p.x*(1.-.035*fv*uPuff),p.y,z*uSide);
 float s=uF-p.x*uDir;
 if(uPart<.5){float o=smoothstep(0.,.75,s)*(1.-pow(ax,5.)),n=exp(-max(0.,${CUT}-p.y)*3.4);q.z+=uSide*o*n*(.05+.17*uOpen);q.y-=o*n*.03*uOpen;q.x+=.006*sin(p.y*40.+uT*30.)*uAmp*n*smoothstep(.3,0.,abs(s));}
 else if(s>0.){float R=.2,th=min(s/R,uCurl),X=uF-R*sin(th),Z=R*(1.-cos(th)),r=max(0.,s-R*th);X-=r*cos(th);Z+=r*sin(th);q.x=X*uDir;q.z+=Z;q.y+=Z*.42+.045*sin(s*5.-uT*11.)*(.25+uAmp)*smoothstep(0.,.5,s);}
 return q;}
`
const cutLine=`float cutY(float x){return ${CUT}+.010*sin(x*23.)+.006*sin(x*57.+1.3)+.004*sin(x*131.);}`
function sheet(shared,side,part){
 const m=new T.MeshStandardMaterial({metalness:1,roughness:1,side:T.DoubleSide,envMapIntensity:1.2})
 m.normalScale.set(.82,.82)
 const own={uSide:{value:side},uPart:{value:part}}
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,shared,own)
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+shape)
   .replace('#include <beginnormal_vertex>',`vec2 pp=vec2(position.x*uSide,position.y);vP=pp;vec3 q0=surf(pp),qx=surf(pp+vec2(.012,0.)),qy=surf(pp+vec2(0.,.012));vec3 objectNormal=normalize(cross(qx-q0,qy-q0))*uSide;`)
   .replace('#include <begin_vertex>','vec3 transformed=q0;')
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uPart,uF,uDir;varying vec2 vP;\n'+cutLine)
   .replace('#include <clipping_planes_fragment>',`float cy=cutY(vP.x),torn=uF-vP.x*uDir;
    if(uPart<.5?vP.y>cy+(torn>0.?0.:.008):vP.y<cy)discard;
    if(abs(vP.y)>1.5-abs(fract(vP.x*21.)-.5)*.042)discard;`)
   .replace('#include <normal_fragment_maps>',`// The crinkles are stored as square roots, which keeps gentle curves smooth.
    vec3 mapN=texture2D(normalMap,vNormalMapUv).xyz*2.-1.;mapN.xy*=abs(mapN.xy);mapN.z=sqrt(max(.05,1.-dot(mapN.xy,mapN.xy)));mapN.xy*=normalScale;normal=normalize(tbn*mapN);`)
   .replace('#include <map_fragment>','diffuseColor*=texture2D(map,vMapUv,-.6);')
   .replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
    roughnessFactor=mix(.46,.34,metalnessFactor);diffuseColor.rgb*=mix(1.,1.18,metalnessFactor);
    // The torn edge shows the bare white film between the print and the foil.
    float ed=smoothstep(.024+.012*sin(vP.x*170.),.0,abs(vP.y-cy))*smoothstep(0.,.05,torn);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93),ed);metalnessFactor=mix(metalnessFactor,.15,ed);roughnessFactor=mix(roughnessFactor,.7,ed);
    if(!gl_FrontFacing){diffuseColor.rgb=vec3(.80,.82,.86);metalnessFactor=1.;roughnessFactor=.36;}`)
 }
 m.customProgramCacheKey=()=>'pack'
 return m
}
const bodyGeo=new T.PlaneGeometry(2,3,44,72),stripGeo=new T.PlaneGeometry(2,.3,90,8)
{ // The strip only covers the top of the sheet, with matching texture places.
 const p=stripGeo.attributes.position,u=stripGeo.attributes.uv
 for(let i=0;i<p.count;i++){p.setY(i,p.getY(i)+1.35);u.setY(i,(p.getY(i)+1.5)/3)}
}
export class Pack{
 constructor(key){
  this.key=key
  const U=this.U={uF:{value:-1.3},uDir:{value:1},uOpen:{value:0},uPuff:{value:1},uT:{value:0},uPr:{value:0},uPp:{value:new T.Vector2()},uCurl:{value:2.5},uAmp:{value:0}}
  this.mats=[sheet(U,1,0),sheet(U,-1,0),sheet(U,1,1),sheet(U,-1,1)]
  this.g=new T.Group();this.strip=new T.Group();this.inner=new T.Group();this.strip.add(this.inner);this.g.add(this.strip)
  this.mats.forEach((m,i)=>{const h=new T.Mesh(i<2?bodyGeo:stripGeo,m);h.frustumCulled=false;(i<2?this.g:this.inner).add(h)})
 }
 skin({front,frontMask,frontBump,back,backMask,backBump}){
  this.mats.forEach((m,i)=>{const f=i%2===0;m.map=f?front:back??front;m.metalnessMap=f?frontMask:backMask??null;m.metalness=m.metalnessMap?1:.55;m.normalMap=f?frontBump:backBump??frontBump;m.needsUpdate=true})
 }
 reset(){const U=this.U;U.uF.value=-1.3;U.uOpen.value=0;U.uPuff.value=1;U.uPr.value=0;U.uAmp.value=0;U.uCurl.value=2.5;this.strip.position.set(0,0,0);this.strip.rotation.set(0,0,0);this.inner.position.set(0,0,0);this.strip.visible=true;this.g.visible=true}
}
