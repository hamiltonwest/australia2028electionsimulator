// Node only: loads every seat file at once, for the tests and balance scripts.
import fs from 'node:fs'
import {putSeat} from './seatFiles.ts'
const dir=new URL('../campaign-geography/play/',import.meta.url)
export const files=Object.fromEntries(fs.readdirSync(dir).filter(f=>f.endsWith('.json')).map(f=>[f.slice(0,-5),JSON.parse(fs.readFileSync(new URL(encodeURIComponent(f),dir),'utf8'))]))
for(const [seat,file] of Object.entries(files))putSeat(seat,file)
export const places=Object.fromEntries(Object.entries(files).map(([k,f])=>[k,f.places]))
export const areaData=Object.fromEntries(Object.entries(files).map(([k,f])=>[k,f.areas]))
