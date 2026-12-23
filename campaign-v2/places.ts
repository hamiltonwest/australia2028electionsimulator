// The stops of a beta campaign, read from the seat's own file.
import {seatFile,type Centre,type Spot} from './seatFiles.ts'
/** Ordinary days use suburbs, early voting uses centres and election day uses booths. */
export type Sites=readonly string[]&{seat?:string,centres?:readonly string[],booths?:readonly string[],votes?:ReadonlyMap<string,number>}
export const localSites=(seat:string):Sites=>{
 const file=seatFile(seat)
 if(!file)throw Error('The file for '+seat+' is not loaded')
 const {places:p,centres,booths}=file.places,names=(x:(Spot|Centre)[])=>x.map(s=>s[0])
 return Object.assign(names(p),{seat,centres:names(centres),booths:names(booths),votes:new Map(centres.map(c=>[c[0],c[3]]))})
}
export const sharedWith=(seat:string,name:string)=>seatFile(seat)?.places.centres.find(c=>c[0]===name)?.[4]
export const spotsOf=(seat:string)=>new Map(Object.values(seatFile(seat)?.places??{}).flat().map(([n,lat,lon]:Spot|Centre)=>[n,[lat,lon] as [number,number]]))
