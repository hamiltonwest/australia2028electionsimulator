import {portraitOf} from './data'
import {ballotParty} from './sides'
import {backdropFor,type Front} from './htvCards'
import {htvCuts} from './htvCuts'

export function htvFront(name:string,seat:string):Front{
 const src=portraitOf(name).src,slug=src.split('/').at(-1)!.replace(/\.jpg$/,'')
 return {name,seat,party:ballotParty(seat),photo:'../'+src,pos:'50% 32%',...(htvCuts.has(slug)?{cut:'../assets/img/htv-cut/'+slug+'.webp',backdrop:backdropFor(seat)}:{})}
}
