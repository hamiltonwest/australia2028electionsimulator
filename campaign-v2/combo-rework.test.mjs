import './beta-env.mjs'
import {test} from 'node:test'
import assert from 'node:assert/strict'

const {printed}=await import('./hand.ts')
const {betaPlays,comboEffects,pay,tagOf,terms,venueDiaryExcluded}=await import('./newRules.ts')
const {previewEffects}=await import('./campaignEffects.ts')
const {attributes}=await import('./attributes.ts')

const byId=(row,id)=>printed[row].find(c=>c.id===id)

test('x2 and x3 combo tiers, strict realism exclusions, and new signature plays',()=>{
 assert.equal(betaPlays.length,10)
 // prepollshop is treated as local under newRules
 const shop=byId(0,'prepollshop'),walk=byId(1,'walk'),vol=byId(2,'volunteers')
 assert.equal(tagOf(shop),'local')
 const local3=pay([shop,walk,vol])
 assert.equal(local3.tier,3)
 assert.equal(local3.boost,6)
 assert.equal(local3.discount,1)
 assert.deepEqual(comboEffects([shop,walk,vol],local3),{unity:4,support:2,pp:0,calm:4,cushion:true})

 // Strict realism exclusions: Office + Rally does not link
 const office=byId(0,'office'),rally=byId(1,'rally'),home=byId(0,'home'),hall=byId(0,'hall'),doors=byId(1,'doors'),platform=byId(0,'platform')
 assert.ok(venueDiaryExcluded(office,rally))
 assert.ok(venueDiaryExcluded(office,doors))
 assert.ok(venueDiaryExcluded(office,walk))
 assert.ok(venueDiaryExcluded(home,rally))
 assert.ok(venueDiaryExcluded(hall,doors))
 assert.ok(venueDiaryExcluded(hall,walk))
 assert.ok(venueDiaryExcluded(platform,doors))
 assert.ok(venueDiaryExcluded(platform,rally))
 assert.equal(pay([office,rally,vol]).links[0],false)

 // Photo Opportunity links with any non-rest Venue
 const market=byId(0,'market'),photo=byId(1,'photo'),camera=byId(2,'camera')
 const frontPage=pay([market,photo,camera])
 assert.equal(frontPage.name,'Front Page')
 assert.equal(frontPage.tier,3)
 assert.equal(frontPage.links[0],true)
 assert.equal(frontPage.links[1],true)

 // Media x3 gives +3 Support, +2 Unity, +5 PP
 const studio=byId(0,'studio'),radio=byId(1,'radio'),press=byId(2,'press')
 const media3=pay([studio,radio,press])
 assert.equal(media3.tier,3)
 assert.deepEqual(comboEffects([studio,radio,press],media3),{unity:2,support:3,pp:5,calm:0,cushion:true})

 // 4 new signature combos
 const road=byId(0,'road'),drivers=byId(2,'drivers')
 const highway=pay([road,walk,drivers])
 assert.equal(highway.name,'Highway Blitz')
 assert.equal(highway.tier,3)
 const ht=terms({seed:1,orders:[],teams:[],planted:[],lostIn:[],story:0,kept:0,intents:[]},[road,byId(1,'prep'),drivers],{covered:false,issue:'local',turn:1,intent:{kind:'attack',target:'x',area:0}})
 assert.equal(ht.travels,false)
 assert.equal(ht.next,1)
 assert.equal(ht.paid.tier,2)

 const policy=byId(1,'policy'),research=byId(2,'research')
 const briefing=pay([studio,policy,research])
 assert.equal(briefing.name,'Briefing Room')
 assert.equal(briefing.tier,3)

 const callin=byId(1,'callin'),phones=byId(2,'phones')
 const airwaves=pay([studio,callin,phones])
 assert.equal(airwaves.name,'Airwaves Blitz')
 assert.equal(comboEffects([studio,callin,phones],airwaves).support,4)

 const sausage=byId(0,'sausage')
 const booth=pay([sausage,walk,vol])
 assert.equal(booth.name,'Booth Captain')
 assert.equal(comboEffects([sausage,walk,vol],booth).unity,7)

 // x3 backfire cushion halves Unity loss
 const res=previewEffects(attributes('local',50,50),[market,rally,vol],[],undefined,undefined,false,false,0,undefined,undefined,{cushion:'Retail Politics'}).backfire
 assert.equal(res.after.unity,45)
})
