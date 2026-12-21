import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {areaData} from './areaData.ts'
import {places} from './places.ts'
import {areaOf} from './areas.ts'

const read=name=>JSON.parse(readFileSync('../campaign-geography/'+name+'.geojson','utf8')).features
test('All 150 electorate profiles have matching SAL and POA files with usable codes',()=>{
 const seats=read('seats')
 assert.equal(seats.length,150)
 for(const {properties:{name}} of seats)for(const layer of ['SAL','POA']){
  const features=read(layer+'/'+name)
  assert(features.some(f=>!f.properties.review),name)
  assert.equal(new Set(features.map(f=>f.properties.code)).size,features.length)
  for(const {geometry,properties:p} of features){
   assert.equal(p.seat,name)
   assert.match(p.code,layer==='SAL'?/^\d{5}$/:/^\d{4}$/)
   assert(['Polygon','MultiPolygon'].includes(geometry.type))
   assert(geometry.coordinates.length)
   if(areaData[name]&&layer==='SAL')assert(areaData[name].areas[areaData[name].localities[p.code]])
  }
 }
})
test('Every local stop and booth has a campaign area and vote shares sum to one',()=>{
 for(const [seat,d] of Object.entries(areaData)){
  assert(d.areas[d.home].near)
  assert(d.areas.some(a=>!a.near))
  assert(d.areas.every(a=>a.shape.length&&a.share>0))
  assert(Math.abs(d.areas.reduce((n,a)=>n+a.share,0)-1)<.004)
  for(const [name] of Object.values(places[seat]).flat())assert(areaOf(seat,name),seat+' '+name)
  for(const name of d.outside)assert(!areaOf(seat,name).near)
 }
})
