// Draws a sandbox how-to-vote card inside a shadow root, so it looks exactly as on the site and the campaign's styles can't touch it.
import {useEffect,useRef} from 'react'
import sheet from './htv.css?inline'

export type HtvAction={kind:'move',k:number,d:number}|{kind:'reset'}|{kind:'random'}|{kind:'tab',e:number}

export function HtvCard({html,act,className}:{html:string,act?:(a:HtvAction)=>void,className?:string}){
 const host=useRef<HTMLDivElement>(null)
 const actRef=useRef(act)
 actRef.current=act
 useEffect(()=>{
  const el=host.current
  if(!el||el.shadowRoot)return
  const root=el.attachShadow({mode:'open'})
  root.innerHTML=`<style>${sheet}</style><div class="htvRoot"></div>`
  root.addEventListener('click',ev=>{
   const t=ev.target as Element,a=actRef.current
   if(!a)return
   const tab=t.closest<HTMLElement>('.htvtab');if(tab){a({kind:'tab',e:+tab.dataset.e!});return}
   const m=t.closest<HTMLButtonElement>('[data-mv]');if(m&&!m.disabled){a({kind:'move',k:+m.dataset.k!,d:+m.dataset.mv!});return}
   if(t.closest('.htvrn')){a({kind:'random'});return}
   const r=t.closest<HTMLButtonElement>('.htvrs');if(r&&!r.disabled)a({kind:'reset'})
  })
 },[])
 useEffect(()=>{
  const box=host.current?.shadowRoot?.querySelector('.htvRoot')
  if(box)morph(box,html)
 },[html])
 return <div ref={host} className={className}/>
}

// The sandbox's htvMorph: patch the card in place so photos, logos and the slider don't reload or flicker when a number changes.
function morph(box:Element,html:string){const t=document.createElement('div');t.innerHTML=html
 const same=(a:Node,b:Node)=>a.nodeType===b.nodeType&&(a.nodeType!==1||(a as Element).tagName===(b as Element).tagName)
 ;(function walk(a:Node,b:Node){const A=[...a.childNodes],B=[...b.childNodes]
  B.forEach((nb,i)=>{const na=A[i]
   if(!na){a.appendChild(nb.cloneNode(true));return}
   if(!same(na,nb)){a.replaceChild(nb.cloneNode(true),na);return}
   if(nb.nodeType!==1){if(na.nodeValue!==nb.nodeValue)na.nodeValue=nb.nodeValue;return}
   const ea=na as Element,eb=nb as Element
   ;[...ea.attributes].forEach(x=>{if(!eb.hasAttribute(x.name))ea.removeAttribute(x.name)})
   ;[...eb.attributes].forEach(x=>{if(ea.getAttribute(x.name)!==x.value)ea.setAttribute(x.name,x.value)})
   if(ea.tagName==='INPUT'){(ea as HTMLInputElement).value=eb.getAttribute('value')??'';return}
   walk(na,nb)})
  for(let i=A.length-1;i>=B.length;i--)a.removeChild(A[i])})(box,t)}
