import {animationPace} from './motion'

/** New Campaign: forgets the finished campaign, so its seat or leader starts fresh, then fades to the main menu. Rewards and past elections are kept elsewhere and stay. */
export async function playAgain(saveKey:string){
 const page=document.getElementById('root')!,ms=260*animationPace()
 const out=page.animate([{opacity:1},{opacity:0}],{duration:ms,easing:'ease-in',fill:'forwards'})
 await out.finished
 try{localStorage.removeItem(saveKey)}catch{/* Private windows have nothing to forget. */}
 window.addEventListener('hashchange',()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{
  window.scrollTo(0,0);out.cancel()
  page.animate([{opacity:0},{opacity:1}],{duration:ms*1.4,easing:'ease-out'})
 })),{once:true})
 location.hash=''
}
