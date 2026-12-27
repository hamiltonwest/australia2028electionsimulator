// Who can lead a national campaign, and what each leader changes. The rules read `fx`, so a new leader is one entry here.
type ByCost=Partial<Record<number,number>>
export type Effects={/** Multiplies every successful visit. */gain?:number,/** The same, by the visit's cost: 1 Volunteer Drive, 2 Town Hall, 4 Ad Blitz. */gainAt?:ByCost,
 /** Added to the national pitch on a success. */pitch?:number,pitchAt?:ByCost,/** Risk points on every visit. */risk?:number,riskAt?:ByCost,/** Risk points for going back within three turns. */repeat?:number,
 /** Multiplies the loss when a visit backfires. */loss?:number}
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
export type Challenger='jim_chalmers'|'tanya_plibersek'|'richard_marles'|'tony_burke'|'andrew_hastie'
export const challengers:Record<Challenger,Profile&{side:'ALP'|'COA'}>={
 jim_chalmers:{side:'ALP',party:'Labor',office:'Prime Minister',name:'Jim Chalmers',home:'Rankin',
  strength:'Economic Credentials',good:'Successful town halls gain 35% more support.',
  liability:'Treasury Responsibility',bad:'Ad blitzes carry 10 more risk points.',fx:{gainAt:{2:1.35},riskAt:{4:10}}},
 tanya_plibersek:{side:'ALP',party:'Labor',office:'Prime Minister',name:'Tanya Plibersek',home:'Sydney',
  strength:'Broad Recognition',good:'Every successful visit adds half a point to your national pitch.',
  liability:'Factional Expectations',bad:'Backfires cost 40% more support.',fx:{pitch:.5,loss:1.4}},
 richard_marles:{side:'ALP',party:'Labor',office:'Prime Minister',name:'Richard Marles',home:'Corio',
  strength:'Factional Organiser',good:'Successful volunteer drives gain 60% more support.',
  liability:'Establishment Candidate',bad:'Revisiting a seat within three turns adds 20% backfire risk.',fx:{gainAt:{1:1.6},repeat:20}},
 tony_burke:{side:'ALP',party:'Labor',office:'Prime Minister',name:'Tony Burke',home:'Watson',
  strength:'Parliamentary Operator',good:'Every visit carries 5 fewer risk points.',
  liability:'Political Scrutiny',bad:'Backfires cost 50% more support.',fx:{risk:-5,loss:1.5}},
 andrew_hastie:{side:'COA',party:'Coalition',office:'Opposition Leader',name:'Andrew Hastie',home:'Canning',
  strength:'SAS Captain',good:'Successful ad blitzes gain 30% more support.',
  liability:'Parade-Ground Manner',bad:'Town halls carry 5 more risk points.',fx:{gainAt:{4:1.3},riskAt:{2:5}}}
}
export const isChallenger=(id:unknown):id is Challenger=>typeof id==='string'&&Object.hasOwn(challengers,id)
export const profileOf=({party,leader}:{party:'ALP'|'COA',leader?:Challenger}):Profile=>leader?challengers[leader]:roles[party]
