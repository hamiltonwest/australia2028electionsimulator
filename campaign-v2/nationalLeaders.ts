// Who can lead a national campaign, and what each leader changes. The rules read `fx`, so a new leader is one entry here.
type ByCost=Partial<Record<number,number>>
export type Effects={/** Multiplies every successful visit. */gain?:number,/** The same, by the visit's cost: 1 Volunteer Drive, 2 Town Hall, 4 Ad Blitz. */gainAt?:ByCost,
 /** Added to the national pitch on a success. */pitch?:number,pitchAt?:ByCost,/** Risk points on every visit. */risk?:number,riskAt?:ByCost,/** Risk points for going back within three turns. */repeat?:number,
 /** Multiplies the loss when a visit backfires. */loss?:number,
 /** Beta national levers on a visit. */pp?:number,sup?:number,uni?:number,stand?:number,shield?:number}
export type Profile={party:string,office:string,name:string,home:string,strength:string,good:string,liability:string,bad:string,fx:Effects}

export const roles:Record<'ALP'|'COA',Profile>={
 ALP:{party:'Labor',office:'Prime Minister',name:'Anthony Albanese',home:'Grayndler',
  strength:'Incumbency Machine',good:'Successful visits gain 20% more support.',
  liability:'Third-Term Fatigue',bad:'Revisiting a seat within three turns adds 15% backfire risk.',fx:{gain:1.2,repeat:15}},
 COA:{party:'Coalition',office:'Opposition Leader',name:'Angus Taylor',home:'Hume',
  strength:'Inflation Hawk',good:'A successful ad blitz adds 1 to your national pitch.',
  liability:'Two-Front Squeeze',bad:'Backfires cost 25% more support.',fx:{pitchAt:{4:1},loss:1.25}}
}

// Sitting members who can win the job in the party room.
/** What this challenger is like to follow, inside the party room only. */
export type InRoom={good:string,bad:string,likes:string[],dislikes:string[],/** One free call each round. */free?:true,/** Networks start better known. */network?:true}
export type Challenger='jim_chalmers'|'tanya_plibersek'|'richard_marles'|'tony_burke'|'chris_bowen'|'mark_butler'|'jason_clare'|'clare_oneil'|'anika_wells'|'andrew_hastie'|'tim_wilson'|'ted_obrien'|'dan_tehan'|'julian_leeser'
export const challengers:Record<Challenger,Profile&{side:'ALP'|'COA',room:InRoom}>={
 jim_chalmers:{side:'ALP',party:'Labor',office:'Prime Minister',name:'Jim Chalmers',home:'Rankin',
  strength:'Economic Credentials',good:'Successful town halls gain 35% more support and any win earns 3 PP.',
  liability:'Treasury Responsibility',bad:'Ad blitzes carry 10 more risk points.',fx:{gainAt:{2:1.35},riskAt:{4:10},pp:3},
  room:{good:'Pragmatists trust him on the economy.',bad:'Ideologues want more than good management.',likes:['Pragmatist'],dislikes:['Ideologue']}},
 tanya_plibersek:{side:'ALP',party:'Labor',office:'Prime Minister',name:'Tanya Plibersek',home:'Sydney',
  strength:'Broad Recognition',good:'Successful visits add half a point to your pitch and 4 Public Confidence.',
  liability:'Factional Expectations',bad:'Backfires cost 40% more support.',fx:{pitch:.5,loss:1.4,sup:4},
  room:{good:'Elders warm to her, and voters already know her.',bad:'Operators expect a higher price.',likes:['Elder'],dislikes:['Operator']}},
 richard_marles:{side:'ALP',party:'Labor',office:'Prime Minister',name:'Richard Marles',home:'Corio',
  strength:'Defence & Factional Anchor',good:'Successful volunteer drives gain 60% more support and backfires lose 30% less.',
  liability:'Establishment Candidate',bad:'Revisiting a seat within three turns adds 20% backfire risk.',fx:{gainAt:{1:1.6},repeat:20,shield:.3},
  room:{good:'He knows the networks. You start with a better idea of where everyone stands.',bad:'Young guns see more of the same.',likes:[],dislikes:['Young Gun'],network:true}},
 tony_burke:{side:'ALP',party:'Labor',office:'Prime Minister',name:'Tony Burke',home:'Watson',
  strength:'Parliamentary Operator',good:'Every visit carries 5 fewer risk points and wins add 4 Party Unity.',
  liability:'Political Scrutiny',bad:'Backfires cost 50% more support.',fx:{risk:-5,loss:1.5,uni:4},
  room:{good:'One call each turn takes no time.',bad:'Mavericks don’t like being managed.',likes:[],dislikes:['Maverick'],free:true}},
 andrew_hastie:{side:'COA',party:'Coalition',office:'Opposition Leader',name:'Andrew Hastie',home:'Canning',
  strength:'SAS Captain',good:'Successful ad blitzes gain 30% more support and wins earn 3 PP.',
  liability:'Parade-Ground Manner',bad:'Town halls carry 5 more risk points.',fx:{gainAt:{4:1.3},riskAt:{2:5},pp:3},
  room:{good:'Young guns and mavericks want a fresh start.',bad:'Cautious members see a risk.',likes:['Young Gun', 'Maverick'],dislikes:['Cautious']}},
 chris_bowen:{side:'ALP',party:'Labor',office:'Prime Minister',name:'Chris Bowen',home:'McMahon',
  strength:'Policy Detail',good:'Town halls carry 6 fewer risk points and any win earns 3 PP.',
  liability:'Remember 2019',bad:'Ad blitzes gain 25% less support.',fx:{riskAt:{2:-6},gainAt:{4:.75},pp:3},
  room:{good:'Specialists respect the detail.',bad:'Opportunists doubt he can win.',likes:['Specialist'],dislikes:['Opportunist']}},
 mark_butler:{side:'ALP',party:'Labor',office:'Prime Minister',name:'Mark Butler',home:'Hindmarsh',
  strength:'Medicare Defender',good:'Successful visits gain 12% more support and add 4 Public Confidence.',
  liability:'Little-Known Nationally',bad:'Every successful visit takes a quarter point off your national pitch.',fx:{gain:1.12,pitch:-.25,sup:4},
  room:{good:'Mediators see someone who can hold the room together.',bad:'Ambitious members want more spark.',likes:['Mediator'],dislikes:['Ambitious']}},
 jason_clare:{side:'ALP',party:'Labor',office:'Prime Minister',name:'Jason Clare',home:'Blaxland',
  strength:'Natural Communicator',good:'Successful ad blitzes add 1 to your pitch and any win adds 3 Confidence.',
  liability:'Light on Detail',bad:'Town halls carry 4 more risk points.',fx:{pitchAt:{4:1},riskAt:{2:4},sup:3},
  room:{good:'Survivors think he can sell the message.',bad:'Specialists want more substance.',likes:['Survivor'],dislikes:['Specialist']}},
 clare_oneil:{side:'ALP',party:'Labor',office:'Prime Minister',name:"Clare O'Neil",home:'Hotham',
  strength:'Next Generation',good:'Successful town halls add half a point to your pitch and wins add 3 Confidence.',
  liability:'Housing Shortfall',bad:'Backfires cost 30% more support.',fx:{pitchAt:{2:.5},loss:1.3,sup:3},
  room:{good:'Young guns and ambitious members want renewal.',bad:'Elders think it’s too soon.',likes:['Young Gun','Ambitious'],dislikes:['Elder']}},
 anika_wells:{side:'ALP',party:'Labor',office:'Prime Minister',name:'Anika Wells',home:'Lilley',
  strength:'Olympic Momentum',good:'Successful volunteer drives gain 55% more support and wins earn 2 PP.',
  liability:'New to the Front Row',bad:'Ad blitzes carry 8 more risk points.',fx:{gainAt:{1:1.55},riskAt:{4:8},pp:2},
  room:{good:'Young guns back one of their own.',bad:'Cautious members want experience.',likes:['Young Gun'],dislikes:['Cautious']}},
 tim_wilson:{side:'COA',party:'Coalition',office:'Opposition Leader',name:'Tim Wilson',home:'Goldstein',
  strength:'Won It Back',good:'Successful town halls gain 25% more support and add 1 state Standing.',
  liability:'City Liberal',bad:'Volunteer drives gain 25% less support.',fx:{gainAt:{2:1.25,1:.75},stand:1},
  room:{good:'Survivors want to know how he won his seat back.',bad:'Ideologues call him too liberal.',likes:['Survivor'],dislikes:['Ideologue']}},
 ted_obrien:{side:'COA',party:'Coalition',office:'Opposition Leader',name:"Ted O'Brien",home:'Fairfax',
  strength:'On Message',good:'Every visit carries 4 fewer risk points and wins earn 3 PP.',
  liability:'Nuclear Questions',bad:'Backfires cost 45% more support.',fx:{risk:-4,loss:1.45,pp:3},
  room:{good:'Pragmatists like a steady hand.',bad:'Survivors remember the 2025 campaign.',likes:['Pragmatist'],dislikes:['Survivor']}},
 dan_tehan:{side:'COA',party:'Coalition',office:'Opposition Leader',name:'Dan Tehan',home:'Wannon',
  strength:'Country Hours',good:'Successful volunteer drives gain 60% more support and add 1 state Standing.',
  liability:'Low Profile',bad:'Every successful visit takes a quarter point off your national pitch.',fx:{gainAt:{1:1.6},pitch:-.25,stand:1},
  room:{good:'Elders and mediators trust him.',bad:'Young guns want a bigger change.',likes:['Elder','Mediator'],dislikes:['Young Gun']}},
 julian_leeser:{side:'COA',party:'Coalition',office:'Opposition Leader',name:'Julian Leeser',home:'Berowra',
  strength:'Matter of Principle',good:'Backfires cost 40% less support and wins add 3 Public Confidence.',
  liability:'Quiet Campaigner',bad:'Ad blitzes gain 20% less support.',fx:{loss:.6,gainAt:{4:.8},sup:3},
  room:{good:'Mavericks remember that he once quit the front bench on principle.',bad:'Operators want someone they can deal with.',likes:['Maverick'],dislikes:['Operator']}}
}
export const isChallenger=(id:unknown):id is Challenger=>typeof id==='string'&&Object.hasOwn(challengers,id)
export const profileOf=({party,leader}:{party:'ALP'|'COA',leader?:Challenger}):Profile=>leader?challengers[leader]:roles[party]
