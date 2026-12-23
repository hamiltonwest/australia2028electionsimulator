import {seatFile,type AreaSize} from './seatFiles.ts'
/** Campaign areas (M3): named parts of a local seat, their size and whether they are near the electorate office. */
export const sizeReach:Record<AreaSize,number>={large:3,medium:0,small:-2}
export type Area={index:number,name:string,size:AreaSize,near:boolean,outside:boolean}
export function areaOf(seat:string|undefined,place:string):Area|undefined{
 const data=seatFile(seat)?.areas
 const index=data?.of[place]
 if(!data||index===undefined)return
 const row=data.areas[index],outside=data.outside.includes(place)
 return {index,name:row.name,size:row.size,near:row.near&&!outside,outside}
}
export const areasOf=(seat:string)=>seatFile(seat)?.areas
