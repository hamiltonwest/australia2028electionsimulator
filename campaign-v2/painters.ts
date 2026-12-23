// The four kinds of map picture, by what they are painted from.
import {NightStreets,Painter,type Shapes,type Shot,type StreetShot,type brush} from './artPaint'
import {NightLand,SeatPainter,type Land,type NightShot,type SeatShot} from './seatPaint'
export type Source={shapes:Shapes}|{land:Land}|{nightStreets:Shapes}|{nightLand:Float64Array[][]}
export type Any=Shot|SeatShot|StreetShot|NightShot
export type Brush={paint:(x:ReturnType<typeof brush>,q:never)=>void}
export const painter=(from:Source):Brush=>'shapes' in from?new Painter(from.shapes):'land' in from?new SeatPainter(from.land):'nightStreets' in from?new NightStreets(from.nightStreets):new NightLand(from.nightLand)
