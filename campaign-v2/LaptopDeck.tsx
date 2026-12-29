// The top of a laptop, shared by the main menu and the leadership challenge.
import {memo,useId} from 'react'
/** The keys, as [legend, width]. Every row adds up to 15. */
const keys:[string,number][][]=[
 [['esc',1.5],...Array.from({length:12},(_,i)=>['F'+(i+1),1] as [string,number]),['',1.5]],
 [...[...'`1234567890-='].map(k=>[k,1] as [string,number]),['delete',2]],
 [['tab',1.5],...[...'QWERTYUIOP[]'].map(k=>[k,1] as [string,number]),['\\',1.5]],
 [['caps',1.8],...[...'ASDFGHJKL;\u2019'].map(k=>[k,1] as [string,number]),['return',2.2]],
 [['shift',2.35],...[...'ZXCVBNM,./'].map(k=>[k,1] as [string,number]),['shift',2.65]],
 [['fn',1],['ctrl',1],['alt',1],['cmd',1.25],[' ',5.5],['cmd',1.25],['alt',1]]]
/** The laptop's deck, 1500 across: keyboard in its well, speakers either side, trackpad in front. */
export const Deck=memo(({tall}:{tall:number})=>{
 const id=useId().replace(/[^a-zA-Z0-9]/g,'')
 const U=76,X=180,Y=58,row=[40,66,66,66,66,66],gap=8,pad=Y+row.reduce((a,b)=>a+b)+44,ph=tall-pad-34
 const key=(x:number,y:number,w:number,h:number,k:string,id:string)=><g key={id}><rect x={x} y={y} width={w} height={h} rx="8" fill="#0c0e0d"/><rect x={x} y={y} width={w} height={h-3} rx="8" fill={`url(#${id}dkKey)`}/>{k.trim()&&<text x={k.length>1&&!/^F/.test(k)?x+(x>900?w-9:9):x+w/2} y={k.length>1&&!/^F/.test(k)?y+h-14:y+h/2+(k.length>1?6:9)} textAnchor={k.length>1&&!/^F/.test(k)?x>900?'end':'start':'middle'} fontSize={k.length>1?16:26}>{k}</text>}</g>
 let y=Y
 return <svg className="lapDeck" aria-hidden="true" viewBox={'0 0 1500 '+tall} preserveAspectRatio="none">
  <defs><linearGradient id={id+'dkKey'} x2="0" y2="1"><stop stopColor="#2f3331"/><stop offset="1" stopColor="#212423"/></linearGradient><linearGradient id={id+'dkPad'} x2="1" y2="1"><stop stopColor="#a4aba6"/><stop offset="1" stopColor="#7e8580"/></linearGradient><pattern id={id+'dkHoles'} width="11" height="11" patternUnits="userSpaceOnUse"><circle cx="5.5" cy="5.5" r="2.5" fill="#3c413e"/></pattern></defs>
  <rect x="150" width="1200" height="15" rx="4" fill="#1b1e1c"/>
  <rect x={X-13} y={Y-11} width={U*15+18} height={row.reduce((a,b)=>a+b)+17} rx="14" fill="#171a18" stroke="#c9cec9" strokeOpacity=".35" strokeWidth="2"/>
  <rect x="56" y={Y} width="77" height={352} fill={`url(#${id}dkHoles)`}/><rect x="1367" y={Y} width="77" height={352} fill={`url(#${id}dkHoles)`}/>
  <g fill="#e3e8e4" fontFamily="Inter Variable,Arial,sans-serif" fontWeight="500">{keys.map((line,j)=>{let x=X;const top=y,h=row[j]-gap;y+=row[j];const out=line.map(([k,w],i)=>{const at=x;x+=w*U;return key(at,top,w*U-gap,h,k,j+'-'+i)})
   // The arrows: three along the bottom, one above the middle, all half height.
   if(j===5)out.push(...([[0,1],[1,0],[1,1],[2,1]] as const).map(([a,b],i)=><g key={'a'+i}>{key(x+a*U,top+b*(h/2+1),U-gap,h/2-1,'','k'+i)}<path d={['M-5 0l8-6v12z','M0-5l7 9h-14z','M0 5l7-9h-14z','M5 0l-8-6v12z'][i]} transform={`translate(${x+a*U+(U-gap)/2} ${top+b*(h/2+1)+h/4-2})`}/></g>))
   return out})}</g>
  <rect x="490" y={pad} width="520" height={ph} rx="16" fill={`url(#${id}dkPad)`} stroke="#4e5551" strokeOpacity=".75" strokeWidth="3"/><path d={`M506 ${pad+3}H994`} stroke="#4e5551" strokeOpacity=".5" strokeWidth="3"/>
  <path d={`M650 ${tall}q6-13 22-13h156q16 0 22 13z`} fill="#59605b"/>
 </svg>
})
