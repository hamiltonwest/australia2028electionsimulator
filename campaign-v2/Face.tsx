import type {ComponentProps} from 'react'
import {officialPortrait} from './guests'
/** Someone's photo. Former members show the portrait from their own time, and the stored one when it can't load. */
export function Face({name,src,alt='',...rest}:ComponentProps<'img'>&{name:string,src:string}){
 return <img {...rest} key={name} src={officialPortrait(name)||src} alt={alt} onError={e=>{if(e.currentTarget.getAttribute('src')!==src)e.currentTarget.src=src}}/>
}
