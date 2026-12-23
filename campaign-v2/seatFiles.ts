// One file for each playable seat (campaign-geography/play), made by map-tools/build-seat.py. It holds the seat's stops, areas and par.
// The build page fetches a seat when it is chosen, so the game never carries the others.
export type Spot=[name:string,lat:number,lon:number]
/** Votes taken for this seat in 2025, and the seat the centre stands in when it is shared. */
export type Centre=[...Spot,votes:number,home?:string]
export type Places={places:Spot[],centres:Centre[],booths:Spot[]}
export type AreaSize='large'|'medium'|'small'
export type AreaRow={name:string,size:AreaSize,share:number,near:boolean,label:[number,number],shape:[number,number][][],edge?:[number,number][][]}
export type Areas={areas:AreaRow[],home:number,localities:Record<string,number>,of:Record<string,number>,outside:string[]}
/** For each scenario: an average campaign's share, then the mean and spread of every kind of campaign. */
export type Par=Record<string,[par:number,mean:number,sd:number]>
export type SeatFile={places:Places,areas:Areas,par:Par}
const files=new Map<string,SeatFile>(),asked=new Map<string,Promise<SeatFile>>()
export const seatFile=(seat:string|undefined)=>seat===undefined?undefined:files.get(seat)
export const putSeat=(seat:string,file:SeatFile)=>{files.set(seat,file)}
export function loadSeat(seat:string){
 const have=files.get(seat)
 if(have)return Promise.resolve(have)
 if(!asked.has(seat)){
  const stamp=document.querySelector<HTMLMetaElement>('meta[name=campaign-build]')?.content??''
  // A stalled connection gets a second, fresh request after five seconds.
  const ask=(wait:number,again:string)=>fetch('../campaign-geography/play/'+encodeURIComponent(seat)+'.json?v='+stamp+again,{signal:AbortSignal.timeout?.(wait)}).then(r=>{if(!r.ok)throw Error('No seat file');return r.json() as Promise<SeatFile>})
  const job=ask(5000,'').catch(()=>ask(15000,'&again')).then(f=>{files.set(seat,f);return f})
  job.catch(()=>asked.delete(seat))
  asked.set(seat,job)
 }
 return asked.get(seat)!
}
