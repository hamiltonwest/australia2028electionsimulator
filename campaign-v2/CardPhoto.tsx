import type {ImgHTMLAttributes} from 'react'
import {artSrc,cardArt} from './cardArt'

/** Keep a local image available if the publisher declines the request. */
export function CardPhoto({id,...props}:ImgHTMLAttributes<HTMLImageElement> & {id:string}){
 const remote=cardArt[id]?.remote
 const local=artSrc(id)
 if(!remote)return <img {...props} src={local}/>
 return <img {...props} key={id} src={remote} referrerPolicy="no-referrer"
  onError={({currentTarget:img})=>{if(img.getAttribute('src')===remote)img.src=local}}/>
}
