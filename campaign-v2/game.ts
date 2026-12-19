// Dickson v1. All shifts are hundredths of a primary percentage point.
export const dates=['27 Mar','30 Mar','3 Apr','6 Apr','10 Apr','13 Apr','17 Apr','20 Apr','24 Apr','27 Apr']
export const diary=['Hold a forum','Take the interview','Fundraise']
export const crew=['Knock on doors','Prepare briefing','Recruit volunteers']
export const news=[
 ['A hospital group wants a hearing','Strathpine',0],
 ['Drive-time radio offers a slot','Samford',1],
 ['Local shops fear a road closure','Bray Park',0],
 ['A rival questions your budget','Petrie',1],
 ['The rail petition reaches Canberra','Lawnton',0],
 ['Costings dominate the headlines','Dayboro',1],
 ['A new school needs a site','Warner',0],
 ['The candidates face a televised debate','Eatons Hill',1],
 ['Early voting is under way','Arana Hills',0],
 ['The final news bulletin','Kurwongbah',1]
] as const
export const start=()=>({power:4,volunteers:0,shift:0,log:[] as string[],visits:[] as string[]})
export type Game=ReturnType<typeof start>
export type Plan={action:number,team:number,venue:string}
export function resolve(g:Game,{action,team,venue}:Plan){
 const i=g.log.length
 if(i>=dates.length||!diary.includes(diary[action])||!crew.includes(crew[team])||!venue)throw Error('Invalid turn')
 const [,target,issue]=news[i]
 const cost=Number(action===0)+Number(team===0)
 if(cost>g.power)throw Error('Insufficient power')
 const fresh=!g.visits.includes(venue)
 const personal=action===0?(fresh?26:8):action===1?(team===1?32:5):0
 const field=team===0?16+5*g.volunteers:0
 const bonus=action===issue?12:0
 const covered=venue===target&&(team===0||action===0)
 const rival=covered?12:34
 const gain=Math.round((personal+field+bonus-rival)*(i>=8?.6:1))
 const message=dates[i]+' · '+venue+' · '+(gain>=0?'+':'')+(gain/100).toFixed(2)+' pts. '+diary[action]+' / '+crew[team]+'. '+(covered?'Rival visit countered.':'Rival visit uncontested.')+(bonus?' Issue bonus.':'')
 return {power:g.power-cost+(action===2?3:0)+(i%2===1?1:0),volunteers:Math.min(3,g.volunteers+Number(team===2)),shift:g.shift+gain,log:[...g.log,message],visits:action===0?[...g.visits,venue]:g.visits}
}
export function primary(g:Game){return [32.6+g.shift/100,33.4-g.shift/100,0,11,17,0,0,0,6]}
