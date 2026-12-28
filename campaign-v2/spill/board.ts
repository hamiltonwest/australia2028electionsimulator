// Where every photo goes on the whiteboard. Real wallet prints, 3 by 4, as large as the board allows.
export type Spot={x:number,y:number}
export type Column={x:number,w:number,spots:Spot[]}
export type Layout={pw:number,ph:number,columns:Column[],/** The space kept for the speech until it's signed. */gap?:{x:number}}
export const SPEECH=236
/** `counts` is how many photos each column holds. */
export function layBoard(counts:number[],W:number,H:number,pinned:boolean):Layout{
 const left=20,least=Math.min(168,(W-92-(pinned?SPEECH:0))/3-20),top=148,between=26,space=W-left*2-between*(counts.length-1)-(pinned?SPEECH:0)
 for(let pw=60;pw>=16;pw--){
  const ph=Math.round(pw*4/3),dx=pw+Math.max(4,Math.round(pw*.14)),dy=ph+Math.max(5,Math.round(pw*.2)),rows=Math.floor((H-top-8)/dy)
  if(rows<1)continue
  const per=counts.map(n=>Math.max(Math.ceil(n/rows),Math.ceil(least/dx)));let free=Math.floor((space-per.reduce((a,n)=>a+n*dx,0))/dx)
  if(free<0)continue
  // Spare width goes to whichever column is longest.
  while(free-->0){let k=0;per.forEach((p,i)=>{if(counts[i]/p>counts[k]/per[k])k=i});per[k]++}
  let x=left;const spare=(space-per.reduce((a,n)=>a+n*dx,0))/counts.length,columns=counts.map((n,i)=>{const w=per[i]*dx+spare,c={x,w,spots:Array.from({length:n},(_,k)=>({x:x+k%per[i]*dx,y:top+Math.floor(k/per[i])*dy}))};x+=w+between+(pinned&&i===0?SPEECH:0);return c})
  return {pw,ph,columns,...(pinned?{gap:{x:columns[0].x+columns[0].w+between/2+6}}:{})}
 }
 throw Error('The board is too small')
}
/** Photos catch the light from the lamp below them, so their shadows fall up and away. */
export function shade(x:number,y:number,tall:boolean,far=6){const l=tall?{x:182,y:766}:{x:-92,y:429},a=Math.atan2(y-l.y,x-l.x);return {'--sx':(Math.cos(a)*far).toFixed(1)+'px','--sy':(Math.sin(a)*far).toFixed(1)+'px'}}
